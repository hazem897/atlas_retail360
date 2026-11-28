'use client'

import * as React from 'react'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import * as z from 'zod'

import { CheckCheckIcon } from 'lucide-react'

import { Alert, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldError, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useLocale } from '@/contexts/LocaleContext'

// Define the form schema
const createFormSchema = (t: (message: string) => string) => z.object({
  name: z.string().min(2, t('Name must be at least 2 characters.')),
  phone: z
    .string()
    .min(1, t('Phone is required'))
    .regex(/^\+?[0-9()\-\s]{8,20}$/, t('Please enter a valid phone number.')),
  company: z.string().min(2, t('Company name must be at least 2 characters.')),
  email: z.string().min(1, t('Email is required')).email({ message: t('Please enter a valid email address.') }),
  orderId: z.string().min(3, t('Order ID is required.')),
  issue: z.string().min(1, {
    message: t('Kindly select an issue.')
  }),
  department: z.string().min(1, {
    message: t('Kindly select a department.')
  }),
  priority: z.string().min(1, {
    message: t('Kindly select a priority.')
  }),
  selectedOption: z.enum(['replace', 'refund', 'support'], {
    required_error: t('Selection of an option is required.')
  }),
  message: z.string().min(50, t('Describe your issue using at least 50 characters.'))
})

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

const ContactUSFormDemo = () => {
  const { t } = useLocale()
  const formSchema = React.useMemo(() => createFormSchema(t), [t])

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      phone: '',
      company: '',
      email: '',
      orderId: '',
      issue: '',
      department: '',
      priority: '',
      selectedOption: undefined,
      message: ''
    }
  })

  function onSubmit() {
    toast.custom(() => (
      <Alert className='border-green-600 text-green-600 sm:w-122 dark:border-green-400 dark:text-green-400 *:[svg]:row-span-1'>
        <CheckCheckIcon />
        <AlertTitle>{t('Issue submitted successfully! Our team will reach out to you shortly.')}</AlertTitle>
      </Alert>
    ))
  }

  return (
    <Card className='w-full shadow-none'>
      <CardHeader>
        <CardTitle>{t('Report Issue')}</CardTitle>
        <CardDescription>{t("Describe the issue you're facing; our team will help you.")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className='grid w-full grid-cols-1 gap-6 md:grid-cols-2'>
          <Controller
            name='name'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t('Name')}</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t('Your full name')}
                  autoComplete='name'
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name='phone'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t('Phone')}</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type='tel'
                  aria-invalid={fieldState.invalid}
                  placeholder={t('Phone number')}
                  autoComplete='tel'
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name='company'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t('Company')}</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t('Company name')}
                  autoComplete='organization'
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          {/* Email Field */}
          <Controller
            name='email'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t('Email')}</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type='email'
                  aria-invalid={fieldState.invalid}
                  placeholder={t('Email address')}
                  autoComplete='email'
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name='orderId'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>{t('Order ID')}</FieldLabel>
                <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder={t('Order ID')} />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          {/* Issue Select Field */}
          <Controller
            name='issue'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor='issue'>{t('Issue')}</FieldLabel>
                <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id='issue' className='w-full' aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder={t('Issue you are facing')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='damaged'>{t('Product is Damaged')}</SelectItem>
                    <SelectItem value='got-different'>{t('Received wrong product')}</SelectItem>
                    <SelectItem value='not-like'>{t('Not as expectation')}</SelectItem>
                    <SelectItem value='other'>{t('Other')}</SelectItem>
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name='department'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor='department'>{t('Department')}</FieldLabel>
                <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id='department' className='w-full' aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder={t('Select department')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='sales'>{t('Sales')}</SelectItem>
                    <SelectItem value='billing'>{t('Billing')}</SelectItem>
                    <SelectItem value='returns'>{t('Returns')}</SelectItem>
                    <SelectItem value='technical'>{t('Technical Support')}</SelectItem>
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name='priority'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor='priority'>{t('Priority')}</FieldLabel>
                <Select name={field.name} value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id='priority' className='w-full' aria-invalid={fieldState.invalid}>
                    <SelectValue placeholder={t('Select priority')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='low'>{t('Low')}</SelectItem>
                    <SelectItem value='medium'>{t('Medium')}</SelectItem>
                    <SelectItem value='high'>{t('High')}</SelectItem>
                    <SelectItem value='urgent'>{t('Urgent')}</SelectItem>
                  </SelectContent>
                </Select>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          {/* Radio Group Field */}
          <Controller
            name='selectedOption'
            control={form.control}
            render={({ field, fieldState }) => (
              <FieldSet className='md:col-span-2'>
                <FieldLegend variant='label'>{t('How can we help you?')}</FieldLegend>
                <RadioGroup name={field.name} value={field.value ?? ''} onValueChange={field.onChange}>
                  <Field orientation='horizontal' data-invalid={fieldState.invalid}>
                    <RadioGroupItem value='replace' id='want-replace' aria-invalid={fieldState.invalid} />
                    <FieldLabel htmlFor='want-replace' className='font-normal'>
                      {t('Need a product replacement')}
                    </FieldLabel>
                  </Field>
                  <Field orientation='horizontal' data-invalid={fieldState.invalid}>
                    <RadioGroupItem value='refund' id='want-refund' aria-invalid={fieldState.invalid} />
                    <FieldLabel htmlFor='want-refund' className='font-normal'>
                      {t('Need a refund')}
                    </FieldLabel>
                  </Field>
                  <Field orientation='horizontal' data-invalid={fieldState.invalid}>
                    <RadioGroupItem value='support' id='want-support' aria-invalid={fieldState.invalid} />
                    <FieldLabel htmlFor='want-support' className='font-normal'>
                      {t('Need guidance or support')}
                    </FieldLabel>
                  </Field>
                </RadioGroup>
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </FieldSet>
            )}
          />

          {/* Message Textarea Field */}
          <Controller
            name='message'
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid} className='md:col-span-2'>
                <FieldLabel htmlFor={field.name}>{t('Please describe your issue')}</FieldLabel>
                <Textarea
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t('Provide detailed information about your issue')}
                  className='min-h-30 resize-none'
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Button type='submit' className='md:col-span-2 md:w-fit'>
            {t('Submit')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export default ContactUSFormDemo
