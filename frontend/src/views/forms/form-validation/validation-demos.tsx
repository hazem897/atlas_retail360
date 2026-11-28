'use client'

// React Imports
import * as React from 'react'

// Third-party Imports
import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'

// Component Imports
import { Input } from '@/components/ui/input'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useLocale } from '@/contexts/LocaleContext'

// Schema for validation mode demo
const createModeSchema = (t: (message: string) => string) =>
  z.object({
    onChange: z.string().min(5, t('Must be at least 5 characters')).max(20, t('Must be at most 20 characters')),
    onBlur: z.string().min(5, t('Must be at least 5 characters')).max(20, t('Must be at most 20 characters')),
    onSubmit: z.string().min(5, t('Must be at least 5 characters')).max(20, t('Must be at most 20 characters')),
    onTouched: z.string().min(5, t('Must be at least 5 characters')).max(20, t('Must be at most 20 characters'))
  })

type ModeFormValues = z.infer<ReturnType<typeof createModeSchema>>

const ValidationModesDemo = () => {
  const { t } = useLocale()
  const modeSchema = React.useMemo(() => createModeSchema(t), [t])


  // Form with onChange mode
  const onChangeForm = useForm<Pick<ModeFormValues, 'onChange'>>({
    resolver: zodResolver(z.object({ onChange: modeSchema.shape.onChange })),
    mode: 'onChange',
    defaultValues: {
      onChange: ''
    }
  })

  // Form with onBlur mode
  const onBlurForm = useForm<Pick<ModeFormValues, 'onBlur'>>({
    resolver: zodResolver(z.object({ onBlur: modeSchema.shape.onBlur })),
    mode: 'onBlur',
    defaultValues: {
      onBlur: ''
    }
  })

  // Form with onSubmit mode
  const onSubmitForm = useForm<Pick<ModeFormValues, 'onSubmit'>>({
    resolver: zodResolver(z.object({ onSubmit: modeSchema.shape.onSubmit })),
    mode: 'onSubmit',
    defaultValues: {
      onSubmit: ''
    }
  })

  // Form with onTouched mode
  const onTouchedForm = useForm<Pick<ModeFormValues, 'onTouched'>>({
    resolver: zodResolver(z.object({ onTouched: modeSchema.shape.onTouched })),
    mode: 'onTouched',
    defaultValues: {
      onTouched: ''
    }
  })

  return (
    <div className='space-y-4'>
      <div className='space-y-1'>
        <h2 className='text-lg font-semibold'>{t('Validation Modes Demo')}</h2>
        <p className='text-muted-foreground'>
          {t('Experience how different validation modes affect user experience. Try typing in each field to see when validation occurs.')}
        </p>
      </div>

      <div className='grid gap-6 md:grid-cols-2 xl:grid-cols-4'>
        {/* onChange Mode */}
        <Card>
          <CardHeader>
            <CardTitle className='text-lg font-semibold'>{t('onChange Mode')}</CardTitle>
            <CardDescription>{t('Validates on every keystroke')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={onChangeForm.handleSubmit(() => {
                alert(t('onChange form submitted successfully!'))
                onChangeForm.reset()
              })}
              className='space-y-4'
            >
              <Controller
                name='onChange'
                control={onChangeForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>{t('Demo Input')}</FieldLabel>
                    <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder={t('Type here...')} />
                    <FieldDescription>
                      {t('Error appears')} <strong>{t('instantly')}</strong> {t('as you type')}
                    </FieldDescription>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <div className='flex gap-2'>
                <Button type='submit' size='sm'>
                  {t('Submit')}
                </Button>
                <Button type='button' variant='outline' size='sm' onClick={() => onChangeForm.reset()}>
                  {t('Reset')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* onBlur Mode */}
        <Card>
          <CardHeader>
            <CardTitle className='text-lg font-semibold'>{t('onBlur Mode')}</CardTitle>
            <CardDescription>{t('Validates when you leave the field')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={onBlurForm.handleSubmit(() => {
                alert(t('onBlur form submitted successfully!'))
                onBlurForm.reset()
              })}
              className='space-y-4'
            >
              <Controller
                name='onBlur'
                control={onBlurForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>{t('Demo Input')}</FieldLabel>
                    <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder={t('Type here...')} />
                    <FieldDescription>
                      {t('Error appears')} <strong>{t('after')}</strong> {t('you leave the field')}
                    </FieldDescription>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <div className='flex gap-2'>
                <Button type='submit' size='sm'>
                  {t('Submit')}
                </Button>
                <Button type='button' variant='outline' size='sm' onClick={() => onBlurForm.reset()}>
                  {t('Reset')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* onSubmit Mode */}
        <Card>
          <CardHeader>
            <CardTitle className='text-lg font-semibold'>{t('onSubmit Mode (Default)')}</CardTitle>
            <CardDescription>{t('Validates only when you click submit')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={onSubmitForm.handleSubmit(() => {
                alert(t('onSubmit form submitted successfully!'))
                onSubmitForm.reset()
              })}
              className='space-y-4'
            >
              <Controller
                name='onSubmit'
                control={onSubmitForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>{t('Demo Input')}</FieldLabel>
                    <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder={t('Type here...')} />
                    <FieldDescription>
                      {t('Error appears')} <strong>{t('only')}</strong> {t('after clicking submit')}
                    </FieldDescription>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <div className='flex gap-2'>
                <Button type='submit' size='sm'>
                  {t('Submit')}
                </Button>
                <Button type='button' variant='outline' size='sm' onClick={() => onSubmitForm.reset()}>
                  {t('Reset')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* onTouched Mode */}
        <Card>
          <CardHeader>
            <CardTitle className='text-lg font-semibold'>{t('onTouched Mode')}</CardTitle>
            <CardDescription>{t('Validates on blur, then on every change')}</CardDescription>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={onTouchedForm.handleSubmit(() => {
                alert(t('onTouched form submitted successfully!'))
                onTouchedForm.reset()
              })}
              className='space-y-4'
            >
              <Controller
                name='onTouched'
                control={onTouchedForm.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>{t('Demo Input')}</FieldLabel>
                    <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder={t('Type here...')} />
                    <FieldDescription>
                      {t('First validation on blur, then')} <strong>{t('real-time')}</strong>
                    </FieldDescription>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <div className='flex gap-2'>
                <Button type='submit' size='sm'>
                  {t('Submit')}
                </Button>
                <Button type='button' variant='outline' size='sm' onClick={() => onTouchedForm.reset()}>
                  {t('Reset')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Comparison Table */}
      <div className='overflow-hidden rounded-lg border'>
        <table className='w-full text-sm'>
          <thead className='bg-muted'>
            <tr>
              <th className='p-4 text-left font-semibold'>{t('Mode')}</th>
              <th className='p-4 text-left font-semibold'>{t('When Validation Occurs')}</th>
              <th className='p-4 text-left font-semibold'>{t('Best For')}</th>
            </tr>
          </thead>
          <tbody className='divide-y'>
            <tr className='hover:bg-muted/20 transition-colors'>
              <td className='p-4 font-medium'>{t('onChange')}</td>
              <td className='p-4'>{t('Every keystroke')}</td>
              <td className='p-4'>{t('Real-time feedback (e.g., password strength)')}</td>
            </tr>
            <tr className='hover:bg-muted/20 transition-colors'>
              <td className='p-4 font-medium'>{t('onBlur')}</td>
              <td className='p-4'>{t('When leaving the field')}</td>
              <td className='p-4'>{t('Less intrusive validation (recommended for most cases)')}</td>
            </tr>
            <tr className='hover:bg-muted/20 transition-colors'>
              <td className='p-4 font-medium'>{t('onSubmit')}</td>
              <td className='p-4'>{t('When form is submitted')}</td>
              <td className='p-4'>{t('Simple forms, minimal interruption')}</td>
            </tr>
            <tr className='hover:bg-muted/20 transition-colors'>
              <td className='p-4 font-medium'>{t('onTouched')}</td>
              <td className='p-4'>{t('First blur, then every change')}</td>
              <td className='p-4'>{t('Balance between UX and feedback')}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default ValidationModesDemo
