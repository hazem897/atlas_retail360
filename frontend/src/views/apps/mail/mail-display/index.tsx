'use client'

// Type Imports
import type { Email } from '@/types/apps/mail-types'

// Component Imports
import { MailDisplayContent } from './mail-display-content'
import { useLocale } from '@/contexts/LocaleContext'

export interface MailDisplayProps {
  email: Email | null
}

export const MailDisplay = ({ email }: MailDisplayProps) => {
  const { t } = useLocale()

  if (!email) {
    return (
      <div className='text-muted-foreground flex h-full flex-col items-center justify-center gap-2 p-10 text-center'>
        <p className='text-foreground text-sm font-medium'>{t('No message selected')}</p>
        <p className='text-xs'>{t('Choose an email from the list to read it here.')}</p>
      </div>
    )
  }

  return <MailDisplayContent key={email.id} email={email} />
}

export default MailDisplay
