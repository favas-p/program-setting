'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { logout } from '@/app/actions/auth'
import { Button } from '@/components/ui/button'
import {
  LayoutDashboard,
  Layers,
  Users2,
  ShieldCheck,
  CalendarClock,
  Repeat2,
  UploadCloud,
  ClipboardCheck,
  FileDown
} from 'lucide-react'

const quickLinks = [
  { title: 'Program Management', description: 'Create and organize events', href: '/admin/program-management', icon: Layers },
  { title: 'Student Management', description: 'Maintain student roster', href: '/admin/student-management', icon: Users2 },
  { title: 'Team Portal Control', description: 'Manage teams & access', href: '/admin/team-portal-control', icon: ShieldCheck },
  { title: 'Registration Schedule', description: 'Control team registration window', href: '/admin/program-registration-schedule', icon: CalendarClock },
  { title: 'Replacement Requests', description: 'Approve team replacements', href: '/admin/replacement-requests', icon: Repeat2 },
  { title: 'Team Export', description: 'Download registration data', href: '/admin/team-registrations-export', icon: FileDown },
  { title: 'Program Import', description: 'Bulk import via CSV', href: '/admin/import-programs', icon: UploadCloud },
  { title: 'Result Approvals', description: 'Approve submitted results', href: '/admin/result-approvals', icon: ClipboardCheck }
]

export function AdminDashboard() {
  const router = useRouter()

  const handleLogout = async () => {
    await logout()
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-900 to-purple-900 p-6 text-white shadow-lg">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-sm uppercase tracking-widest text-white/70">Funoon Admin</p>
            <h1 className="text-3xl font-bold">Control Center</h1>
            <p className="mt-2 text-white/80">
              Monitor system activity, manage registrations, and stay on top of approvals.
            </p>
          </div>
          <Button onClick={handleLogout} variant="secondary" className="self-start bg-white/20 text-white hover:bg-white/30">
            Logout
          </Button>
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center gap-2 text-sm uppercase tracking-widest text-slate-500">
          <LayoutDashboard className="h-4 w-4" />
          Quick Actions
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {quickLinks.map((link) => {
            const Icon = link.icon
            return (
              <Link
                key={link.href}
                href={link.href}
                className="group rounded-2xl border border-slate-100 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl bg-slate-100 p-3 text-slate-800">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-slate-900 group-hover:text-indigo-600">{link.title}</p>
                    <p className="text-sm text-slate-500">{link.description}</p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}

