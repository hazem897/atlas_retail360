import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { open, readFile, stat } from 'node:fs/promises'
import path from 'node:path'

export const allowedExtensions = new Set(['.csv', '.xlsx', '.xls'])
export const maxFileSize = 50 * 1024 * 1024
export const allowedActions = new Set([
  'trim_whitespace',
  'normalize_missing',
  'drop_duplicate_rows',
  'deduplicate_keys',
  'fill_numeric_missing',
  'fill_categorical_missing',
  'cap_iqr_outliers',
  'neutralize_formulas',
  'export_unchanged',
])

const backendRoot = path.resolve(__dirname, '../..')
const workerPath = path.join(backendRoot, 'python', 'data_quality_worker.py')
const maxWorkerOutput = 16 * 1024 * 1024
const workerTimeoutMs = 180_000

export type UploadMetadata = {
  ownerId: number
  originalName: string
  extension: string
  size: number
  createdAt: string
}

export class DataQualityError extends Error {}

export function getStorageDirectory(): string {
  return path.resolve(
    process.env.DATA_QUALITY_STORAGE_DIR || path.join(backendRoot, 'private_uploads', 'data_quality')
  )
}

export function sanitizeOriginalName(value: string): string {
  const fileName = path.basename(value.replace(/\\/g, '/')).replace(/[\u0000-\u001f]/g, '').trim()
  return (fileName || 'fichier-importé').slice(0, 180)
}

export async function validateFileSignature(filePath: string, extension: string): Promise<void> {
  const file = await open(filePath, 'r')
  try {
    const header = Buffer.alloc(8)
    const { bytesRead } = await file.read(header, 0, header.length, 0)
    const signature = header.subarray(0, bytesRead)

    if (extension === '.xlsx' && !(signature[0] === 0x50 && signature[1] === 0x4b)) {
      throw new DataQualityError('Le contenu du fichier ne correspond pas à un classeur XLSX.')
    }
    if (extension === '.xls' && signature.toString('hex') !== 'd0cf11e0a1b11ae1') {
      throw new DataQualityError('Le contenu du fichier ne correspond pas à un classeur XLS.')
    }
    if (extension === '.csv' && ((signature[0] === 0x50 && signature[1] === 0x4b) || signature.includes(0))) {
      throw new DataQualityError('Le fichier CSV semble contenir des données binaires.')
    }
    if (bytesRead === 0) {
      throw new DataQualityError('Le fichier est vide.')
    }
  } finally {
    await file.close()
  }
}

function safeFileId(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
}

export async function getOwnedUpload(
  fileId: string,
  ownerId: number
): Promise<{ path: string; metadata: UploadMetadata }> {
  if (!safeFileId(fileId)) {
    throw new DataQualityError('Identifiant de fichier invalide.')
  }
  const directory = getStorageDirectory()
  const metadataPath = path.join(directory, `${fileId}.json`)
  let metadata: UploadMetadata
  try {
    metadata = JSON.parse(await readFile(metadataPath, 'utf8')) as UploadMetadata
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new DataQualityError('Les informations du fichier sont invalides.')
    }
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') {
      throw new DataQualityError('Fichier introuvable ou expiré.')
    }
    throw error
  }
  if (metadata.ownerId !== ownerId || !allowedExtensions.has(metadata.extension)) {
    throw new DataQualityError('Fichier introuvable ou accès refusé.')
  }

  const filePath = path.join(directory, `${fileId}${metadata.extension}`)
  try {
    await stat(filePath)
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT') {
      throw new DataQualityError('Le fichier original est introuvable.')
    }
    throw error
  }
  return { path: filePath, metadata }
}

export function parseStringList(value: unknown, label: string, maximum: number): string[] {
  if (value === undefined) return []
  if (
    !Array.isArray(value) ||
    value.length > maximum ||
    !value.every((item) => typeof item === 'string' && item.trim().length > 0 && item.length <= 120)
  ) {
    throw new DataQualityError(`La liste ${label} est invalide.`)
  }
  return [...new Set(value.map((item: string) => item.trim()))]
}

export function runWorker<T>(argumentsList: string[]): Promise<T> {
  const configuredExecutable = process.env.DATA_QUALITY_PYTHON?.trim()
  const executableCandidates = configuredExecutable
    ? [configuredExecutable]
    : process.platform === 'win32'
      ? [
          path.resolve(backendRoot, '.venv', 'Scripts', 'python.exe'),
          path.resolve(backendRoot, 'venv', 'Scripts', 'python.exe'),
          'python',
          'python3',
        ]
      : [
          path.resolve(backendRoot, '.venv', 'bin', 'python'),
          path.resolve(backendRoot, 'venv', 'bin', 'python'),
          'python3',
          'python',
        ]
  const candidates = [...new Set(executableCandidates)].filter(
    (candidate) => !candidate.includes(path.sep) || existsSync(candidate)
  )
  if (candidates.length === 0) {
    return Promise.reject(new Error('Le service Python est indisponible: aucun exécutable Python trouvé.'))
  }
  return new Promise<T>((resolve, reject) => {
    let output = ''
    let errorOutput = ''
    let settled = false
    let candidateIndex = 0
    let child: ReturnType<typeof spawn>
    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true
        child?.kill()
        reject(new Error('Le traitement du fichier a dépassé le délai autorisé.'))
      }
    }, workerTimeoutMs)

    const spawnCandidate = () => {
      const executable = candidates[candidateIndex]
      child = spawn(executable, [workerPath, ...argumentsList], {
        cwd: backendRoot,
        windowsHide: true,
        shell: false,
        stdio: ['ignore', 'pipe', 'pipe'],
      })
      const stdout = child.stdout
      const stderr = child.stderr
      if (!stdout || !stderr) {
        clearTimeout(timeout)
        child.kill()
        settled = true
        reject(new Error('Le worker Python n’a pas pu ouvrir ses flux de communication.'))
        return
      }
      stdout.setEncoding('utf8')
      stderr.setEncoding('utf8')
      stdout.on('data', (chunk: string) => {
        output += chunk
        if (output.length > maxWorkerOutput) {
          child.kill()
          if (!settled) {
            settled = true
            reject(new Error('Le résultat dépasse la limite autorisée.'))
          }
        }
      })
      stderr.on('data', (chunk: string) => {
        if (errorOutput.length < 8_000) errorOutput += chunk.slice(0, 8_000 - errorOutput.length)
      })
      child.on('error', (error) => {
        candidateIndex += 1
        if (!settled && candidateIndex < candidates.length) {
          output = ''
          errorOutput = ''
          spawnCandidate()
          return
        }
        clearTimeout(timeout)
        if (!settled) {
          settled = true
          reject(new Error(`Le service Python est indisponible: ${error.message}`))
        }
      })
      child.on('close', (code) => {
        clearTimeout(timeout)
        if (settled) return
        settled = true

        let result: unknown
        try {
          result = JSON.parse(output)
        } catch {
          reject(new Error(`Le worker Python a renvoyé une réponse invalide. ${errorOutput.slice(0, 300)}`))
          return
        }

        if (code !== 0) {
          const message =
            typeof result === 'object' &&
            result !== null &&
            'error' in result &&
            typeof result.error === 'string'
              ? result.error
              : 'Le traitement Pandas a échoué.'
          reject(code === 2 ? new DataQualityError(message) : new Error(message))
          return
        }
        resolve(result as T)
      })
    }

    spawnCandidate()
  })
}
