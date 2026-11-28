'use client'

// React Imports
import { useEffect, useRef, useState } from 'react'

// Third-party Imports
import { ImageIcon, Trash2Icon, UploadCloudIcon } from 'lucide-react'

// Component Imports
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useLocale } from '@/contexts/LocaleContext'

const countries = [
  {
    value: 'india',
    label: 'India',
    flag: '/images/flags/india.webp'
  },
  {
    value: 'china',
    label: 'China',
    flag: '/images/flags/china.webp'
  },
  {
    value: 'monaco',
    label: 'Monaco',
    flag: '/images/flags/monaco.webp'
  },
  {
    value: 'serbia',
    label: 'Serbia',
    flag: '/images/flags/serbia.webp'
  },
  {
    value: 'romania',
    label: 'Romania',
    flag: '/images/flags/romania.webp'
  },
  {
    value: 'mayotte',
    label: 'Mayotte',
    flag: '/images/flags/mayotte.webp'
  },
  {
    value: 'iraq',
    label: 'Iraq',
    flag: '/images/flags/iraq.webp'
  },
  {
    value: 'syria',
    label: 'Syria',
    flag: '/images/flags/syria.webp'
  },
  {
    value: 'korea',
    label: 'Korea',
    flag: '/images/flags/korea.webp'
  },
  {
    value: 'zimbabwe',
    label: 'Zimbabwe',
    flag: '/images/flags/zimbabwe.webp'
  }
]

const PersonalInfo = () => {
  const { t } = useLocale()
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  useEffect(() => {
    if (!file) {
      const t = window.setTimeout(() => setPreview(null), 0)

      return () => clearTimeout(t)
    }

    const url = URL.createObjectURL(file)

    const t = window.setTimeout(() => setPreview(url), 0)

    return () => {
      clearTimeout(t)
      URL.revokeObjectURL(url)
    }
  }, [file])

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]

    if (!f) return

    if (!f.type.startsWith('image/')) {
      window.alert(t('Please select an image file'))
      e.currentTarget.value = ''

      return
    }

    if (f.size > 1024 * 1024) {
      window.alert(t('File must be smaller than 1MB'))
      e.currentTarget.value = ''

      return
    }

    setFile(f)
  }

  const openPicker = () => inputRef.current?.click()

  const remove = () => {
    setFile(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className='grid grid-cols-1 gap-10 lg:grid-cols-3'>
      {/* Vertical Tabs List */}
      <div className='flex flex-col space-y-1'>
        <h3 className='text-base font-semibold'>{t('Personal Information')}</h3>
        <p className='text-muted-foreground text-sm'>{t('Manage your personal information and role.')}</p>
      </div>

      {/* Content */}
      <div className='space-y-6 lg:col-span-2'>
        <form className='mx-auto'>
          <div className='mb-6 w-full space-y-2'>
            <Label>{t('Your Avatar')}</Label>
            <div className='flex items-center gap-4'>
              <div
                role='button'
                tabIndex={0}
                aria-label={t('Upload your avatar')}
                onClick={openPicker}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    openPicker()
                  }
                }}
                className='flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed hover:opacity-95'
              >
                {preview ? (
                  <img src={preview} alt={t('avatar preview')} className='h-full w-full object-cover' />
                ) : (
                  <ImageIcon />
                )}
              </div>

              <div className='flex items-center gap-2'>
                <input ref={inputRef} type='file' accept='image/*' className='hidden' onChange={onSelect} />
                <Button type='button' variant='outline' onClick={openPicker} className='flex items-center gap-2'>
                  <UploadCloudIcon />
                  {t('Upload avatar')}
                </Button>
                <Button type='button' variant='ghost' onClick={remove} disabled={!file} className='text-destructive!'>
                  <Trash2Icon />
                </Button>
              </div>
            </div>
            <p className='text-muted-foreground text-sm'>{t('Pick a photo up to 1MB.')}</p>
          </div>
          <div className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
            <div className='flex flex-col items-start gap-2'>
              <Label htmlFor='multi-step-personal-info-first-name'>{t('First Name')}</Label>
              <Input id='multi-step-personal-info-first-name' placeholder={t('John')} />
            </div>
            <div className='flex flex-col items-start gap-2'>
              <Label htmlFor='multi-step-personal-info-last-name'>{t('Last Name')}</Label>
              <Input id='multi-step-personal-info-last-name' placeholder={t('Doe')} />
            </div>
            <div className='flex flex-col items-start gap-2'>
              <Label htmlFor='multi-step-personal-info-mobile'>{t('Mobile')}</Label>
              <Input id='multi-step-personal-info-mobile' type='tel' placeholder='+1 (555) 123-4567' />
            </div>
            <div className='flex flex-col items-start gap-2'>
              <Label htmlFor='country'>{t('Country')}</Label>
              <Select defaultValue='1' required items={countries}>
                <SelectTrigger id='country' className='w-full'>
                  <SelectValue placeholder={t('Select Country')}>
                    {(value: string) => {
                      const country = countries.find(c => c.value === value)

                      return country ? (
                        <span className='flex items-center gap-2'>
                          <img src={country.flag} alt={`${t(country.label)} flag`} className='h-4 w-5 shrink-0' />
                          <span className='truncate'>{t(country.label)}</span>
                        </span>
                      ) : (
                        <span>{t('Select Country')}</span>
                      )
                    }}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className='max-h-100'>
                  <SelectGroup>
                    {countries.map(country => (
                      <SelectItem key={country.value} value={country.value}>
                        <img src={country.flag} alt={`${t(country.label)} flag`} className='h-4 w-5' />{' '}
                        <span className='truncate'>{t(country.label)}</span>
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='gender'>{t('Gender')}</Label>
              <Select>
                <SelectTrigger id='gender' className='w-full'>
                  <SelectValue placeholder={t('Select a gender')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value='male'>{t('Male')}</SelectItem>
                    <SelectItem value='female'>{t('Female')}</SelectItem>
                    <SelectItem value='other'>{t('Other')}</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className='space-y-2'>
              <Label htmlFor='role'>{t('Role')}</Label>
              <Select>
                <SelectTrigger id='role' className='w-full'>
                  <SelectValue placeholder={t('Select a role')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value='admin'>{t('Admin')}</SelectItem>
                    <SelectItem value='user'>{t('User')}</SelectItem>
                    <SelectItem value='other'>{t('Other')}</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>
        </form>
        <div className='flex justify-end'>
          <Button type='submit' className='max-sm:w-full'>
            {t('Save Changes')}
          </Button>
        </div>
      </div>
    </div>
  )
}

export default PersonalInfo
