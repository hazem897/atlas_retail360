'use client'

// Third-party Imports
import { Building2Icon, MapIcon, MapPinIcon, PhoneIcon, SignpostIcon, UserIcon } from 'lucide-react'

// Component Imports
import { Button } from '@/components/ui/button'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { useLocale } from '@/contexts/LocaleContext'

const BasicFormWithIcon = () => {
  const { t } = useLocale()

  return (
    <form>
      <FieldGroup className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
        <Field className='gap-2'>
          <FieldLabel htmlFor='basic-with-icons-first-name'>{t('First Name')}</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <UserIcon className='size-4' />
              <span className='sr-only'>{t('First Name')}</span>
            </InputGroupAddon>
            <InputGroupInput id='basic-with-icons-first-name' placeholder={t('John')} />
          </InputGroup>
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='basic-with-icons-last-name'>{t('Last Name')}</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <UserIcon className='size-4' />
              <span className='sr-only'>{t('Last Name')}</span>
            </InputGroupAddon>
            <InputGroupInput id='basic-with-icons-last-name' placeholder={t('Doe')} />
          </InputGroup>
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='basic-with-icons-mobile'>{t('Mobile')}</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <PhoneIcon className='size-4' />
              <span className='sr-only'>{t('Mobile')}</span>
            </InputGroupAddon>
            <InputGroupInput id='basic-with-icons-mobile' type='tel' placeholder={t('+1 (555) 123-4567')} />
          </InputGroup>
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='basic-with-icons-pincode'>{t('Pincode')}</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <MapPinIcon className='size-4' />
              <span className='sr-only'>{t('Pincode')}</span>
            </InputGroupAddon>
            <InputGroupInput id='basic-with-icons-pincode' placeholder={t('Postal Code')} />
          </InputGroup>
        </Field>

        <Field className='gap-2 sm:col-span-2'>
          <FieldLabel htmlFor='basic-with-icons-address'>{t('Address')}</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <MapPinIcon className='size-4' />
              <span className='sr-only'>{t('Address')}</span>
            </InputGroupAddon>
            <InputGroupInput id='basic-with-icons-address' placeholder={t('123 Main St')} />
          </InputGroup>
        </Field>

        <Field className='gap-2 sm:col-span-2'>
          <FieldLabel htmlFor='basic-with-icons-landmark'>{t('Landmark')}</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <SignpostIcon className='size-4' />
              <span className='sr-only'>{t('Landmark')}</span>
            </InputGroupAddon>
            <InputGroupInput id='basic-with-icons-landmark' placeholder={t('Near Central Park, New York')} />
          </InputGroup>
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='basic-with-icons-city'>{t('City')}</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <Building2Icon className='size-4' />
              <span className='sr-only'>{t('City')}</span>
            </InputGroupAddon>
            <InputGroupInput id='basic-with-icons-city' placeholder={t('New York')} />
          </InputGroup>
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='basic-with-icons-state'>{t('State')}</FieldLabel>
          <InputGroup>
            <InputGroupAddon>
              <MapIcon className='size-4' />
              <span className='sr-only'>{t('State')}</span>
            </InputGroupAddon>
            <InputGroupInput id='basic-with-icons-state' placeholder={t('NY')} />
          </InputGroup>
        </Field>
      </FieldGroup>

      <div className='mt-8'>
        <Button type='submit'>{t('Save Information')}</Button>
      </div>
    </form>
  )
}

export default BasicFormWithIcon
