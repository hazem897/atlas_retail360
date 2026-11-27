import type { ReactNode } from 'react'

export default function PagesTemplate({ children }: Readonly<{ children: ReactNode }>) {
  return <div className='app-route-enter min-w-0'>{children}</div>
}
