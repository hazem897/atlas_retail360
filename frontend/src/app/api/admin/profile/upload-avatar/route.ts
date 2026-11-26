import { NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import path from 'path'
import { getCurrentAdmin } from '@/lib/auth'
import { query } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const currentAdmin = await getCurrentAdmin()
    if (!currentAdmin) {
      return NextResponse.json({ success: false, message: 'Non authentifié' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ success: false, message: 'Aucun fichier fourni' }, { status: 400 })
    }

    // Validation du type MIME
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, message: 'Format d image non supporté. Veuillez choisir un fichier JPG, PNG ou WebP.' },
        { status: 400 }
      )
    }

    // Validation de la taille (max 5 Mo)
    const MAX_SIZE = 5 * 1024 * 1024
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { success: false, message: 'L image est trop volumineuse. La taille maximale autorisée est de 5 Mo.' },
        { status: 400 }
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Nom de fichier unique
    const ext = path.extname(file.name) || '.jpg'
    const fileName = `avatar_admin_${currentAdmin.id}_${Date.now()}${ext}`
    const uploadsDir = path.join(process.cwd(), 'public', 'images', 'avatars')
    const filePath = path.join(uploadsDir, fileName)

    // Sauvegarde physique dans public/images/avatars/
    await writeFile(filePath, buffer)

    const avatarUrl = `/images/avatars/${fileName}`

    // Mettre à jour l'administrateur dans PostgreSQL
    await query('UPDATE admins SET avatar_url = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2', [
      avatarUrl,
      currentAdmin.id,
    ])

    return NextResponse.json({
      success: true,
      message: 'Photo de profil mise à jour avec succès.',
      avatarUrl,
    })
  } catch (error) {
    console.error('Erreur upload avatar API:', error)
    return NextResponse.json({ success: false, message: 'Erreur lors de l upload.' }, { status: 500 })
  }
}
