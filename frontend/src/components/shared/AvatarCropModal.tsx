'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'

import {
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  RefreshCw,
  Check,
  X,
  Upload,
  Move,
  AlertCircle,
  Sparkles
} from 'lucide-react'

interface AvatarCropModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (croppedBlob: Blob) => Promise<void>
  initialImageUrl?: string
}

export default function AvatarCropModal({
  isOpen,
  onClose,
  onSave,
  initialImageUrl
}: AvatarCropModalProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(initialImageUrl || null)
  const [scale, setScale] = useState(1)
  const [rotation, setRotation] = useState(0)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const imageRef = useRef<HTMLImageElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // Dimensions constantes de la boîte et du cercle
  const CROP_CONTAINER_SIZE = 340
  const CROP_CIRCLE_SIZE = 240

  // Réinitialisation ou centrage intelligent sur le visage (haut de l'image)
  const handleAutoCenterFace = () => {
    setScale(0.85)
    setRotation(0)

    // Décalage vers le haut pour placer naturellement la tête au centre du cercle
    setPosition({ x: 0, y: 80 })
    setError(null)
  }

  const handleReset = () => {
    setScale(1)
    setRotation(0)
    setPosition({ x: 0, y: 0 })
    setError(null)
  }

  useEffect(() => {
    if (initialImageUrl) {
      setImageSrc(initialImageUrl)
    }
  }, [initialImageUrl])

  // Quand une nouvelle image est chargée dans le modal
  const onImageLoad = () => {
    // Si l'image est plus haute que large (portrait comme sur la photo), décaler vers le haut pour centrer le visage
    if (imageRef.current) {
      const { naturalWidth, naturalHeight } = imageRef.current

      if (naturalHeight > naturalWidth) {
        setScale(0.85)
        setPosition({ x: 0, y: 80 })
      } else {
        handleReset()
      }
    }
  }

  // Chargement d'un fichier local depuis l'ordinateur
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Veuillez sélectionner un fichier image valide (JPG, PNG, WebP).')

      return
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('La taille de l image ne doit pas dépasser 5 Mo.')

      return
    }

    setError(null)
    const reader = new FileReader()

    reader.onload = () => {
      setImageSrc(reader.result as string)
      setScale(0.85)
      setPosition({ x: 0, y: 80 })
      setRotation(0)
    }

    reader.readAsDataURL(file)
  }

  // Gestion du Drag & Drop / Pan
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsDragging(true)
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y })
  }

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      })
    },
    [isDragging, dragStart]
  )

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove)
      window.addEventListener('mouseup', handleMouseUp)
    } else {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('mouseup', handleMouseUp)
    }
  }, [isDragging, handleMouseMove, handleMouseUp])

  // Zoom à la molette étendu (de 0.15 à 3.5)
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault()
    const delta = e.deltaY < 0 ? 0.08 : -0.08

    setScale((prev) => Math.min(Math.max(0.15, prev + delta), 3.5))
  }

  // Génération du recadrage circulaire exact sur un canvas HTML5
  const generateCroppedImage = async () => {
    if (!imageRef.current) return

    setSaving(true)
    setError(null)

    try {
      const cropSize = 360 // Résolution HD pour l'avatar
      const canvas = document.createElement('canvas')

      canvas.width = cropSize
      canvas.height = cropSize
      const ctx = canvas.getContext('2d')

      if (!ctx) {
        throw new Error('Canvas context non disponible')
      }

      // Masque circulaire
      ctx.beginPath()
      ctx.arc(cropSize / 2, cropSize / 2, cropSize / 2, 0, Math.PI * 2, true)
      ctx.closePath()
      ctx.clip()

      // Fond blanc
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, cropSize, cropSize)

      // Translations & Rotations basées sur le ratio d'affichage
      const displayToCanvasRatio = cropSize / CROP_CIRCLE_SIZE

      ctx.translate(cropSize / 2, cropSize / 2)
      ctx.translate(position.x * displayToCanvasRatio, position.y * displayToCanvasRatio)
      ctx.rotate((rotation * Math.PI) / 180)
      ctx.scale(scale * displayToCanvasRatio, scale * displayToCanvasRatio)

      const img = imageRef.current
      const baseWidth = CROP_CIRCLE_SIZE
      const baseHeight = (img.naturalHeight / img.naturalWidth) * baseWidth

      ctx.drawImage(img, -baseWidth / 2, -baseHeight / 2, baseWidth, baseHeight)

      canvas.toBlob(
        async (blob) => {
          if (!blob) {
            setError('Erreur lors du traitement de l image.')
            setSaving(false)

            return
          }

          await onSave(blob)
          setSaving(false)
          onClose()
        },
        'image/jpeg',
        0.95
      )
    } catch (err: any) {
      console.error('Erreur crop:', err)
      setError(err?.message || 'Erreur lors du recadrage.')
      setSaving(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm animate-in fade-in duration-200'>
      <div className='relative w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl'>
        {/* Header Modal */}
        <div className='flex items-center justify-between border-b border-slate-100 bg-[#F4F6F8] px-6 py-4'>
          <div>
            <h3 className='text-base font-extrabold text-[#12304A]'>Modifier la photo de profil</h3>
            <p className='text-xs text-slate-500'>
              Glissez la photo et réduisez le zoom pour centrer parfaitement votre visage.
            </p>
          </div>
          <button
            onClick={onClose}
            className='rounded-xl p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer'
          >
            <X className='size-5' />
          </button>
        </div>

        {/* Zone de prévisualisation & Crop interactif */}
        <div className='p-6 space-y-4'>
          {error && (
            <div className='flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700'>
              <AlertCircle className='size-4 shrink-0' />
              <span>{error}</span>
            </div>
          )}

          {/* Cadre de travail */}
          <div
            ref={containerRef}
            onWheel={handleWheel}
            style={{ width: `${CROP_CONTAINER_SIZE}px`, height: `${CROP_CONTAINER_SIZE}px` }}
            className='relative mx-auto flex items-center justify-center overflow-hidden rounded-2xl bg-[#0A1624] shadow-inner select-none cursor-grab active:cursor-grabbing border border-slate-800'
          >
            {/* Guide circulaire de découpe bien visible */}
            <div
              style={{ width: `${CROP_CIRCLE_SIZE}px`, height: `${CROP_CIRCLE_SIZE}px` }}
              className='pointer-events-none absolute z-20 rounded-full border-2 border-[#0D9488] shadow-[0_0_0_9999px_rgba(10,22,36,0.65)] ring-2 ring-white/50'
            />

            {imageSrc ? (
              <img
                ref={imageRef}
                src={imageSrc}
                crossOrigin='anonymous'
                alt='Aperçu'
                onLoad={onImageLoad}
                onMouseDown={handleMouseDown}
                draggable={false}
                style={{
                  width: `${CROP_CIRCLE_SIZE}px`,
                  height: 'auto',
                  transform: `translate(${position.x}px, ${position.y}px) scale(${scale}) rotate(${rotation}deg)`,
                  transition: isDragging ? 'none' : 'transform 0.08s ease-out'
                }}
                className='max-w-none origin-center cursor-move'
              />
            ) : (
              <div className='flex flex-col items-center gap-2 text-slate-400 text-xs'>
                <Upload className='size-8 text-[#0D9488]' />
                <span>Aucune image sélectionnée</span>
              </div>
            )}

            {/* Aide visuelle */}
            <div className='pointer-events-none absolute bottom-2 left-2 z-30 flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[10px] text-white backdrop-blur-xs'>
              <Move className='size-3 text-[#0D9488]' />
              <span>Glisser pour déplacer le visage dans le cercle</span>
            </div>
          </div>

          {/* Contrôles de Zoom étendu & Outils */}
          <div className='space-y-3.5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4'>
            {/* Curseur de Zoom étendu (0.15x à 3.0x pour dézoomer au maximum) */}
            <div className='space-y-1.5'>
              <div className='flex items-center justify-between text-xs font-bold text-slate-600'>
                <span className='flex items-center gap-1'>
                  <ZoomOut className='size-3.5 text-slate-500' />
                  <span>Dézoomer / Zoomer</span>
                </span>
                <span className='font-mono text-[#0D9488]'>{Math.round(scale * 100)}%</span>
              </div>
              <div className='flex items-center gap-3'>
                <button
                  type='button'
                  onClick={() => setScale((prev) => Math.max(0.15, Number((prev - 0.1).toFixed(2))))}
                  className='rounded-lg bg-white border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer shadow-2xs'
                  title='Dézoomer (Réduire la photo)'
                >
                  <ZoomOut className='size-4' />
                </button>
                <input
                  type='range'
                  min='0.15'
                  max='3.0'
                  step='0.02'
                  value={scale}
                  onChange={(e) => setScale(parseFloat(e.target.value))}
                  className='h-2 w-full cursor-pointer appearance-none rounded-lg bg-slate-200 accent-[#0D9488]'
                />
                <button
                  type='button'
                  onClick={() => setScale((prev) => Math.min(3.0, Number((prev + 0.1).toFixed(2))))}
                  className='rounded-lg bg-white border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer shadow-2xs'
                  title='Zoomer (Agrandir la photo)'
                >
                  <ZoomIn className='size-4' />
                </button>
              </div>
            </div>

            {/* Boutons d'action : Centrage Visage, Rotation, Réinitialisation */}
            <div className='flex flex-wrap items-center justify-between pt-2 border-t border-slate-200/80 gap-2 text-xs font-semibold'>
              <div className='flex items-center gap-1.5'>
                <button
                  type='button'
                  onClick={handleAutoCenterFace}
                  className='inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-[#0D9488] hover:bg-slate-100 transition-colors cursor-pointer shadow-2xs'
                  title='Placer automatiquement le visage dans le cercle'
                >
                  <Sparkles className='size-3.5 text-[#F59E0B]' />
                  <span>Centrer visage</span>
                </button>
                <button
                  type='button'
                  onClick={() => setRotation((prev) => (prev - 90) % 360)}
                  className='inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2 py-1 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer shadow-2xs'
                  title='Pivoter -90°'
                >
                  <RotateCcw className='size-3 text-[#12304A]' />
                  <span>-90°</span>
                </button>
                <button
                  type='button'
                  onClick={() => setRotation((prev) => (prev + 90) % 360)}
                  className='inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2 py-1 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer shadow-2xs'
                  title='Pivoter +90°'
                >
                  <RotateCw className='size-3 text-[#12304A]' />
                  <span>+90°</span>
                </button>
              </div>

              <div className='flex items-center gap-3'>
                <input
                  ref={fileInputRef}
                  type='file'
                  accept='image/*'
                  onChange={handleFileSelect}
                  className='hidden'
                />
                <button
                  type='button'
                  onClick={() => fileInputRef.current?.click()}
                  className='inline-flex items-center gap-1 text-[#0D9488] hover:underline cursor-pointer'
                >
                  <Upload className='size-3.5' />
                  <span>Autre photo</span>
                </button>
                <button
                  type='button'
                  onClick={handleReset}
                  className='inline-flex items-center gap-1 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer'
                >
                  <RefreshCw className='size-3' />
                  <span>Réinitialiser</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className='flex items-center justify-end gap-3 border-t border-slate-100 bg-[#F4F6F8] px-6 py-4'>
          <button
            type='button'
            onClick={onClose}
            disabled={saving}
            className='rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-50 cursor-pointer'
          >
            Annuler
          </button>
          <button
            type='button'
            onClick={generateCroppedImage}
            disabled={saving || !imageSrc}
            className='inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2 text-xs font-bold text-white shadow-md shadow-[#0D9488]/20 hover:bg-[#0B7A70] transition-all disabled:opacity-50 cursor-pointer active:scale-95'
          >
            <Check className='size-4' />
            <span>{saving ? 'Enregistrement...' : 'Enregistrer la photo'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
