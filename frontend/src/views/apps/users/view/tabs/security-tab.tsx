'use client'

// React Imports
import { useState } from 'react'

// Type Imports
import type { AppUser } from '@/types/apps/user-types'

// Component Imports
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useLocale } from '@/contexts/LocaleContext'

export interface SecurityTabProps {
  user: AppUser
}

export function SecurityTab({ user }: SecurityTabProps) {
  const { t } = useLocale()
  const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(user.twoFactorEnabled ?? false)
  const recentDevices = user.recentDevices ?? []

  return (
    <div className='space-y-6'>
      <Card>
        <CardHeader>
          <CardTitle className='text-base'>{t('Change Password')}</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid gap-4 md:grid-cols-2'>
            <div className='space-y-2'>
              <Label htmlFor='current-password'>{t('Current Password')}</Label>
              <Input id='current-password' type='password' placeholder={t('············')} />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='new-password'>{t('New Password')}</Label>
              <Input id='new-password' type='password' placeholder={t('············')} />
            </div>
          </div>
          <div className='space-y-2 md:max-w-md'>
            <Label htmlFor='confirm-password'>{t('Confirm New Password')}</Label>
            <Input id='confirm-password' type='password' placeholder={t('············')} />
          </div>
          <ul className='text-muted-foreground list-inside list-disc space-y-1 text-sm'>
            <li>{t('Minimum 8 characters long — the more, the better')}</li>
            <li>{t('At least one lowercase & one uppercase character')}</li>
            <li>{t('At least one number, symbol, or whitespace character')}</li>
          </ul>
          <Button>{t('Save Changes')}</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className='flex flex-row items-center justify-between gap-4'>
          <div>
            <CardTitle className='text-base'>{t('Two-steps verification')}</CardTitle>
            <p className='text-muted-foreground mt-1 text-sm'>{t('Keep your account secure with authentication step.')}</p>
          </div>
          <Switch
            checked={isTwoFactorEnabled}
            onCheckedChange={setIsTwoFactorEnabled}
            aria-label={t('Two-step verification')}
          />
        </CardHeader>
        <CardContent>
          <p className='text-muted-foreground text-sm'>
            {isTwoFactorEnabled
              ? t('Two-factor authentication is enabled for this account.')
              : t('Two-factor authentication is not enabled yet.')}
          </p>
        </CardContent>
      </Card>

      <Card className='gap-0 py-0'>
        <CardHeader className='border-b px-6 py-4'>
          <CardTitle className='text-base'>{t('Recent Devices')}</CardTitle>
        </CardHeader>
        <Table>
          <TableHeader>
            <TableRow className='hover:bg-transparent'>
              <TableHead className='text-muted-foreground pl-6'>{t('Browser')}</TableHead>
              <TableHead className='text-muted-foreground'>{t('Device')}</TableHead>
              <TableHead className='text-muted-foreground'>{t('Location')}</TableHead>
              <TableHead className='text-muted-foreground pr-6 text-right'>{t('Recent Activity')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentDevices.length === 0 ? (
              <TableRow className='hover:bg-transparent'>
                <TableCell colSpan={4} className='text-muted-foreground py-8 text-center text-sm'>
                  {t('No recent devices found.')}
                </TableCell>
              </TableRow>
            ) : (
              recentDevices.map(device => (
                <TableRow key={device.id}>
                  <TableCell className='pl-6 font-medium'>{device.browser}</TableCell>
                  <TableCell className='text-muted-foreground'>{device.device}</TableCell>
                  <TableCell className='text-muted-foreground'>{device.location}</TableCell>
                  <TableCell className='pr-6 text-right'>
                    {device.isCurrentDevice ? (
                      <span className='text-primary text-sm font-medium'>{device.lastActive}</span>
                    ) : (
                      <span className='text-muted-foreground text-sm'>{device.lastActive}</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
