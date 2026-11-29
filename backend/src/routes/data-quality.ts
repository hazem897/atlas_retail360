import { randomUUID } from 'node:crypto'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'

import multer from 'multer'
import { Router } from 'express'
import type { Request, RequestHandler } from 'express'

import { requireAuth } from '../middleware/auth.js'
import {
  allowedActions,
  allowedExtensions,
  DataQualityError,
  getOwnedUpload,
  getStorageDirectory,
  maxFileSize,
  parseStringList,
  runWorker,
  sanitizeOriginalName,
  validateFileSignature,
  type UploadMetadata,
} from '../services/data-quality.js'

const router = Router()

const storage = multer.diskStorage({
  destination: (_request, _file, callback) => {
    const directory = getStorageDirectory()
    mkdir(directory, { recursive: true, mode: 0o700 })
      .then(() => callback(null, directory))
      .catch((error: unknown) => callback(error instanceof Error ? error : new Error('Dossier indisponible.'), directory))
  },
  filename: (_request, file, callback) => {
    callback(null, `${randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: maxFileSize, files: 1, fields: 0 },
  fileFilter: (_request, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase()
    if (!allowedExtensions.has(extension)) {
      callback(new DataQualityError('Format non pris en charge. Importez un fichier CSV, XLSX ou XLS.'))
      return
    }
    callback(null, true)
  },
})

const parseUpload: RequestHandler = (request, response, next) => {
  upload.single('file')(request, response, (error: unknown) => {
    if (!error) {
      next()
      return
    }

    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      response.status(413).json({ success: false, message: 'Le fichier dépasse la limite autorisée de 50 Mo.' })
      return
    }

    const message = error instanceof Error ? error.message : 'Échec de réception du fichier.'
    response.status(400).json({ success: false, message })
  })
}

router.use(requireAuth)
router.use((_request, response, next) => {
  if (response.locals.admin.role !== 'SUPER_ADMIN') {
    return response.status(403).json({ success: false, message: 'Ce module est réservé aux super administrateurs.' })
  }
  return next()
})

function sendDataQualityError(response: import('express').Response, error: unknown, message: string) {
  if (error instanceof DataQualityError) {
    return response.status(422).json({ success: false, message: error.message })
  }
  console.error(message, error)
  const workerMessage = error instanceof Error ? error.message : ''
  if (
    workerMessage.startsWith('Le service Python') ||
    workerMessage.startsWith('Le worker Python') ||
    workerMessage.startsWith('Le traitement du fichier') ||
    workerMessage.startsWith('Le résultat dépasse')
  ) {
    return response.status(503).json({
      success: false,
      message: `${workerMessage} Installez les dépendances avec requirements.txt ou configurez DATA_QUALITY_PYTHON.`,
    })
  }
  return response.status(500).json({
    success: false,
    message: 'Le traitement du fichier a échoué. Réessayez ou choisissez un autre fichier CSV, XLSX ou XLS.',
  })
}

router.post('/files', parseUpload, async (request: Request, response) => {
  const file = request.file
  if (!file) {
    return response.status(400).json({ success: false, message: 'Sélectionnez un fichier à analyser.' })
  }

  const extension = path.extname(file.filename).toLowerCase()
  const fileId = path.basename(file.filename, extension)
  try {
    await validateFileSignature(file.path, extension)
    const metadata: UploadMetadata = {
      ownerId: response.locals.admin.id,
      originalName: sanitizeOriginalName(file.originalname),
      extension,
      size: file.size,
      createdAt: new Date().toISOString(),
    }
    await writeFile(path.join(getStorageDirectory(), `${fileId}.json`), JSON.stringify(metadata), {
      encoding: 'utf8',
      flag: 'wx',
      mode: 0o600,
    })
    return response.status(201).json({
      success: true,
      file: {
        id: fileId,
        name: metadata.originalName,
        size: metadata.size,
        createdAt: metadata.createdAt,
      },
    })
  } catch (error) {
    await rm(file.path, { force: true }).catch((cleanupError: unknown) => {
      console.error('Échec du nettoyage du fichier importé invalide.', cleanupError)
    })
    if (error instanceof DataQualityError) {
      return response.status(400).json({ success: false, message: error.message })
    }
    console.error('Impossible de conserver le fichier importé.', error)
    return response.status(500).json({ success: false, message: 'Impossible de conserver le fichier original.' })
  }
})

router.post('/analyze/:fileId', async (request, response) => {
  try {
    const { path: filePath, metadata } = await getOwnedUpload(request.params.fileId, response.locals.admin.id)
    const keys = parseStringList(request.body?.keyColumns, 'des colonnes clés', 20)
    const method = request.body?.outlierMethod ?? 'both'
    if (!['iqr', 'z_score', 'both'].includes(method)) {
      throw new DataQualityError('Choisissez IQR, Z-score ou les deux méthodes.')
    }

    const analysis = await runWorker<Record<string, unknown>>([
      'analyze',
      '--file',
      filePath,
      '--keys',
      JSON.stringify(keys),
      '--method',
      method,
    ])
    analysis.fileName = metadata.originalName
    return response.json({ success: true, analysis })
  } catch (error) {
    return sendDataQualityError(response, error, 'Échec de l’analyse de qualité.')
  }
})

router.post('/report/:fileId', async (request, response) => {
  try {
    const { path: filePath, metadata } = await getOwnedUpload(request.params.fileId, response.locals.admin.id)
    const keys = parseStringList(request.body?.keyColumns, 'des colonnes clés', 20)
    const method = request.body?.outlierMethod ?? 'both'
    if (!['iqr', 'z_score', 'both'].includes(method)) {
      throw new DataQualityError('Choisissez IQR, Z-score ou les deux méthodes.')
    }
    const analysis = await runWorker<Record<string, unknown>>([
      'analyze',
      '--file',
      filePath,
      '--keys',
      JSON.stringify(keys),
      '--method',
      method,
    ])
    analysis.fileName = metadata.originalName
    response
      .status(200)
      .type('application/json')
      .attachment(`${path.parse(metadata.originalName).name}-rapport-qualite.json`)
    return response.send(JSON.stringify({ generatedAt: new Date().toISOString(), analysis }, null, 2))
  } catch (error) {
    return sendDataQualityError(response, error, 'Échec de génération du rapport.')
  }
})

router.post('/export/:fileId', async (request, response) => {
  let temporaryDirectory: string | null = null
  try {
    const { path: filePath, metadata } = await getOwnedUpload(request.params.fileId, response.locals.admin.id)
    const actions = parseStringList(request.body?.actions, 'des actions', 8)
    if (actions.length === 0 || actions.some((action) => !allowedActions.has(action))) {
      throw new DataQualityError('Approuvez au moins une suggestion de nettoyage valide.')
    }
    const keys = parseStringList(request.body?.keyColumns, 'des colonnes clés', 20)
    const format = request.body?.format
    if (format !== 'csv' && format !== 'xlsx') {
      throw new DataQualityError('Choisissez un format d’export CSV ou XLSX.')
    }

    temporaryDirectory = await mkdtemp(path.join(getStorageDirectory(), 'export-'))
    const outputPath = path.join(temporaryDirectory, `cleaned.${format}`)
    await runWorker([
      'clean',
      '--file',
      filePath,
      '--output',
      outputPath,
      '--keys',
      JSON.stringify(keys),
      '--actions',
      JSON.stringify(actions),
    ])

    const downloadName = `${path.parse(metadata.originalName).name}-nettoye.${format}`
    return response.download(outputPath, downloadName, async (error) => {
      if (temporaryDirectory) {
        await rm(temporaryDirectory, { recursive: true, force: true })
      }
      if (error) {
        console.error('Échec du téléchargement du fichier nettoyé.', error)
        if (!response.headersSent) {
          response.status(500).json({ success: false, message: 'Impossible de télécharger le fichier nettoyé.' })
        }
      }
    })
  } catch (error) {
    if (temporaryDirectory) {
      await rm(temporaryDirectory, { recursive: true, force: true }).catch((cleanupError: unknown) => {
        console.error('Échec du nettoyage du fichier temporaire.', cleanupError)
      })
    }
    return sendDataQualityError(response, error, 'Échec de nettoyage ou d’export.')
  }
})

export default router
