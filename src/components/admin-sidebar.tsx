'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  LayoutDashboard,
  Layers,
  Users2,
  ShieldCheck,
  CalendarClock,
  Repeat2,
  UploadCloud,
  ClipboardCheck,
  Settings,
  Menu,
  FileDown,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp
} from 'lucide-react'

type MenuItem = {
  label: string
  href?: string
  icon: any
  children?: { label: string; href: string }[]
}

const menuItems: MenuItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Program Management', href: '/admin/program-management', icon: Layers },
  { label: 'Student Management', href: '/admin/student-management', icon: Users2 },
  {
    label: 'Team Portal',
    icon: ShieldCheck,
    children: [
      { label: 'Control Center', href: '/admin/team-portal-control' },
      { label: 'Program Registration Schedule', href: '/admin/program-registration-schedule' },
      { label: 'Replacement Requests', href: '/admin/replacement-requests' },
      { label: 'Team Registrations Export', href: '/admin/team-registrations-export' }
    ]
  },
  { label: 'Program Import', href: '/admin/import-programs', icon: UploadCloud },
  { label: 'Result Approvals', href: '/admin/result-approvals', icon: ClipboardCheck },
  { label: 'Settings', href: '/admin/settings', icon: Settings }
]

export function AdminSidebar() {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [openDropdowns, setOpenDropdowns] = useState<Record<string, boolean>>({
    'Team Portal': true
  })

  const toggleDropdown = (label: string) => {
    setOpenDropdowns(prev => ({ ...prev, [label]: !prev[label] }))
  }

  const renderMenu = (hideLabels = false) => (
    <nav className="mt-6 space-y-1">
      {menuItems.map(item => {
        const Icon = item.icon
        const active = item.href ? pathname?.startsWith(item.href) : false

        if (item.children) {
          const open = openDropdowns[item.label]
          return (
            <div key={item.label}>
              <button
                type="button"
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  open ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
                onClick={() => toggleDropdown(item.label)}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4" />
                  {!hideLabels && <span>{item.label}</span>}
                </span>
                {!hideLabels && (open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />)}
              </button>
              {!hideLabels && open && (
                <div className="ml-6 mt-2 space-y-1">
                  {item.children.map(child => {
                    const childActive = pathname?.startsWith(child.href)
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        onClick={() => setMobileOpen(false)}
                        className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                          childActive
                            ? 'bg-white/10 text-white'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        {child.label}
                      </Link>
                    )
                  })}
                </div>
              )}
            </div>
          )
        }

        return (
          <Link
            key={item.href}
            href={item.href!}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
              active
                ? 'bg-white/10 text-white'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Icon className="h-4 w-4" />
            {!hideLabels && <span>{item.label}</span>}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <>
      <button
        className="fixed left-4 top-4 z-40 rounded-lg border border-slate-200 bg-white/80 p-2 text-slate-600 shadow md:hidden"
        onClick={() => setMobileOpen(prev => !prev)}
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Desktop */}
      <aside
        className={`fixed top-0 left-0 hidden h-screen ${collapsed ? 'w-20' : 'w-64'} flex-col border-r border-white/10 bg-gradient-to-b from-slate-900 via-indigo-900 to-purple-900 px-4 py-6 text-white shadow-xl md:flex`}
      >
        <div className={`flex items-center justify-between px-2 ${collapsed ? 'flex-col gap-2' : ''}`}>
          <div className={`${collapsed ? 'text-center' : ''}`}>
            <p className="text-xs uppercase tracking-wide text-slate-400">Funoon Admin</p>
            {!collapsed && <h2 className="text-xl font-bold">Control Center</h2>}
          </div>
          <button
            className="rounded-full border border-white/20 p-1 text-white/80 hover:bg-white/10"
            onClick={() => setCollapsed(prev => !prev)}
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>
        {renderMenu(collapsed)}
      </aside>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-gradient-to-b from-slate-900 via-indigo-900 to-purple-900 px-4 py-6 text-white shadow-2xl transition-transform md:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-2">
          <p className="text-xs uppercase tracking-wide text-slate-400">Funoon Admin</p>
          <h2 className="text-xl font-bold">Control Center</h2>
        </div>
        {renderMenu(false)}
      </div>
      {mobileOpen && <div className="fixed inset-0 z-20 bg-black/40 md:hidden" onClick={() => setMobileOpen(false)} />}
    </>
  )
}

