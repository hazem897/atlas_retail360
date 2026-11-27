import Image from 'next/image'

import themeConfig from '@/configs/themeConfig'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  showSlogan?: boolean
  light?: boolean
}

const Logo = ({ className, showSlogan = false, light = false }: LogoProps) => {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div className='relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#12304A]/20 bg-white shadow-md'>
        <Image
          src='/images/atlas-logo.png'
          alt='Atlas Retail 360 Logo'
          width={48}
          height={48}
          className='size-full object-contain'
          priority
        />
      </div>
      <div className='flex flex-col'>
        <span
          className={cn(
            'text-xl font-extrabold tracking-tight',
            light ? 'text-white' : 'text-[#12304A]'
          )}
        >
          Atlas Retail <span className='text-[#0D9488]'>360</span>
        </span>
        {showSlogan && (
          <span className='text-xs font-semibold uppercase tracking-wider text-[#F59E0B]'>
            {themeConfig.slogan}
          </span>
        )}
      </div>
    </div>
  )
}

export default Logo
