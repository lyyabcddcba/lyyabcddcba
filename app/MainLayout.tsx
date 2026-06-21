'use client'

import { useState } from 'react'
import { usePathname } from 'next/navigation'
import Sidebar from '@/components/Sidebar'

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(true)
  const pathname = usePathname()

  // Full-screen landing page — no sidebar
  if (pathname === '/') {
    return <>{children}</>
  }

  return (
    <div className="h-screen flex overflow-hidden relative">
      {/* Ambient background effect */}
      <div className="ambient-bg" />
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
      <main className="flex-1 overflow-y-auto bg-zinc-50 md:pl-0">
        {/* Mobile hamburger trigger (visible only when sidebar collapsed) */}
        <button
          onClick={() => setCollapsed(false)}
          className="md:hidden fixed top-3 left-3 z-30 p-2 rounded-lg bg-white/90 backdrop-blur-sm border border-zinc-200 text-zinc-500 hover:text-zinc-700 shadow-sm transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
        {children}
      </main>
    </div>
  )
}
