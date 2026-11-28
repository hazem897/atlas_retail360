'use client'

// Type Imports
import type { UserFilters, UserPlan, UserRole, UserStatus } from '@/types/apps/user-types'

// Component Imports
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useLocale } from '@/contexts/LocaleContext'

const ROLES: UserRole[] = ['Admin', 'Editor', 'Subscriber', 'Maintainer', 'Guest']
const PLANS: UserPlan[] = ['Basic', 'Team', 'Enterprise']
const STATUSES: UserStatus[] = ['Active', 'Pending', 'Suspended', 'Inactive']

export interface UserTableFiltersProps {
  filters: UserFilters
  onFilterChange: (filters: Partial<UserFilters>) => void
}

export function UserTableFilters({ filters, onFilterChange }: UserTableFiltersProps) {
  const { t } = useLocale()
  const roleItems = [{ label: t('All'), value: 'all' }, ...ROLES.map(role => ({ label: t(role), value: role }))]
  const planItems = [{ label: t('All'), value: 'all' }, ...PLANS.map(plan => ({ label: t(plan), value: plan }))]
  const statusItems = [{ label: t('All'), value: 'all' }, ...STATUSES.map(status => ({ label: t(status), value: status }))]

  return (
    <div className='flex flex-col gap-4 border-b p-6'>
      <div className='grid grid-cols-1 gap-6 max-md:*:last:col-span-full sm:grid-cols-2 md:grid-cols-3'>
        <div className='flex w-full flex-col gap-2'>
          <Label htmlFor='filter-role'>{t('Select Role')}</Label>
          <Select
            items={roleItems}
            value={filters.role}
            onValueChange={(value: string | null) => {
              if (value) {
                onFilterChange({ role: value as UserFilters['role'] })
              }
            }}
          >
            <SelectTrigger id='filter-role' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='all'>{t('All')}</SelectItem>
                {ROLES.map(role => (
                  <SelectItem key={role} value={role}>
                    {t(role)}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className='flex w-full flex-col gap-2'>
          <Label htmlFor='filter-plan'>{t('Select Plan')}</Label>
          <Select
            items={planItems}
            value={filters.plan}
            onValueChange={(value: string | null) => {
              if (value) {
                onFilterChange({ plan: value as UserFilters['plan'] })
              }
            }}
          >
            <SelectTrigger id='filter-plan' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='all'>{t('All')}</SelectItem>
                {PLANS.map(plan => (
                  <SelectItem key={plan} value={plan}>
                    {t(plan)}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className='flex w-full flex-col gap-2'>
          <Label htmlFor='filter-status'>{t('Select Status')}</Label>
          <Select
            items={statusItems}
            value={filters.status}
            onValueChange={(value: string | null) => {
              if (value) {
                onFilterChange({ status: value as UserFilters['status'] })
              }
            }}
          >
            <SelectTrigger id='filter-status' className='w-full'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value='all'>{t('All')}</SelectItem>
                {STATUSES.map(status => (
                  <SelectItem key={status} value={status}>
                    {t(status)}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  )
}
