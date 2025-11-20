'use client'

import { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { AdminSidebar } from '@/components/admin-sidebar'

export function AdminLayoutShell({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const hideSidebar = pathname === '/admin/login'

  if (hideSidebar) {
    return <>{children}</>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-white text-slate-900">
      <AdminSidebar />
      <main className="min-h-screen w-full px-4 py-16 md:pl-72 md:pr-8 md:py-12">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  )
}

