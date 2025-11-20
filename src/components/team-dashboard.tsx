'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { teamLogout } from '@/app/actions/team-auth'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { TeamStudentList } from '@/components/team-student-list'
import { TeamProgramRegister } from '@/components/team-program-register'
import { Users2, ClipboardList, Sparkles } from 'lucide-react'
import Link from 'next/link'

export function TeamDashboard({ team }: { team: any }) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('students')

  const handleLogout = async () => {
    await teamLogout()
    router.push('/team/login')
    router.refresh()
  }

  const accent = team.color || '#2563eb'

  const statCards = [
    {
      label: 'Student Registry',
      value: 'Manage roster',
      icon: Users2,
      href: '/team/register-students'
    },
    {
      label: 'Program Registration',
      value: 'Assign candidates',
      icon: ClipboardList,
      href: '/team/program-register'
    },
    {
      label: 'Team Color',
      value: accent,
      icon: Sparkles
    }
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <div
        className="bg-gradient-to-r from-slate-900 via-indigo-900 to-purple-900 text-white shadow-lg"
        style={{ borderColor: accent }}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-widest text-white/70">Funoon Team Portal</p>
            <h1 className="text-3xl font-bold">{team.name} Dashboard</h1>
            <p className="mt-2 text-white/80">
              Monitor registration activity, manage students, and request replacements.
            </p>
            <p className="mt-1 text-sm text-white/70">Team Leader: {team.leaderName}</p>
          </div>
          <Button onClick={handleLogout} variant="secondary" className="self-start bg-white/20 text-white hover:bg-white/30">
            Logout
          </Button>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-4 md:grid-cols-3">
          {statCards.map((card) => {
            const Icon = card.icon
            const content = (
              <div className="rounded-2xl border border-white/60 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-slate-100 p-3">
                    <Icon className="h-5 w-5 text-slate-700" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{card.label}</p>
                    <p className="text-lg font-semibold text-slate-900">{card.value}</p>
                    {card.label === 'Team Color' && (
                      <span
                        className="mt-1 inline-flex rounded-full px-2 py-0.5 text-xs text-white"
                        style={{ backgroundColor: accent }}
                      >
                        {accent}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
            return card.href ? (
              <Link key={card.label} href={card.href}>{content}</Link>
            ) : (
              <div key={card.label}>{content}</div>
            )
          })}
        </div>

        <div className="mt-8 rounded-2xl border border-white/80 bg-white p-6 shadow-sm">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-2xl bg-slate-100 p-1">
              <TabsTrigger value="students" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-slate-900">
                <Users2 className="mr-2 h-4 w-4" />
                Student Registration
              </TabsTrigger>
              <TabsTrigger value="programs" className="rounded-xl data-[state=active]:bg-white data-[state=active]:text-slate-900">
                <ClipboardList className="mr-2 h-4 w-4" />
                Program Registration
              </TabsTrigger>
            </TabsList>

            <TabsContent value="students" className="mt-6">
              <TeamStudentList teamName={team.name} />
            </TabsContent>

            <TabsContent value="programs" className="mt-6">
              <TeamProgramRegister teamName={team.name} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}

