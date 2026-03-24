import type { ReactNode } from 'react'
import { Topnav } from '@/components/layout/Topnav'
import { Sidebar } from '@/components/layout/Sidebar'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Topnav />
      <Sidebar />
      <main className="ml-56 pt-16 min-h-screen bg-[var(--color-bg)]">
        <div className="px-8 py-8">{children}</div>
      </main>
    </>
  )
}
