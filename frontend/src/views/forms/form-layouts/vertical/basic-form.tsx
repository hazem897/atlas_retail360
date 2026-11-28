'use client'

// Component Imports
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { useLocale } from '@/contexts/LocaleContext'

const BasicForm = () => {
  const { t } = useLocale()

  return (
    <form>
      <FieldGroup className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
        <Field className='gap-2'>
          <FieldLabel htmlFor='multi-step-personal-info-first-name'>{t('First Name')}</FieldLabel>
          <Input id='multi-step-personal-info-first-name' placeholder={t('John')} />
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='multi-step-personal-info-last-name'>{t('Last Name')}</FieldLabel>
          <Input id='multi-step-personal-info-last-name' placeholder={t('Doe')} />
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='multi-step-personal-info-mobile'>{t('Mobile')}</FieldLabel>
          <Input id='multi-step-personal-info-mobile' placeholder={t('+1 (555) 123-4567')} />
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='multi-step-personal-info-pincode'>{t('Pincode')}</FieldLabel>
          <Input id='multi-step-personal-info-pincode' placeholder={t('Postal Code')} />
        </Field>

        <Field className='gap-2 sm:col-span-2'>
          <FieldLabel htmlFor='multi-step-personal-info-address'>{t('Address')}</FieldLabel>
          <Input id='multi-step-personal-info-address' placeholder={t('123 Main St')} />
        </Field>

        <Field className='gap-2 sm:col-span-2'>
          <FieldLabel htmlFor='multi-step-personal-info-landmark'>{t('Landmark')}</FieldLabel>
          <Input id='multi-step-personal-info-landmark' placeholder={t('Near Central Park, New York')} />
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='multi-step-personal-info-city'>{t('City')}</FieldLabel>
          <Input id='multi-step-personal-info-city' placeholder={t('New York')} />
        </Field>

        <Field className='gap-2'>
          <FieldLabel htmlFor='multi-step-personal-info-state'>{t('State')}</FieldLabel>
          <Input id='multi-step-personal-info-state' placeholder={t('NY')} />
        </Field>
      </FieldGroup>

      <div className='mt-8'>
        <Button type='submit'>{t('Save Information')}</Button>
      </div>
    </form>
  )
}

export default BasicForm
