import { redirect } from 'next/navigation'
import { checkTeamSession } from '@/app/actions/team-auth'
import { TeamProgramRegister } from '@/components/team-program-register'

export default async function TeamProgramRegisterPage() {
  const session = await checkTeamSession()
  if (!session.authenticated || !session.team) {
    redirect('/team/login')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 py-10">
        <div className="mb-6">
          <p className="text-sm uppercase tracking-widest text-slate-500">Team Portal</p>
          <h1 className="text-3xl font-bold text-slate-900">Program Registration</h1>
          <p className="text-muted-foreground">
            Register eligible students and manage replacement requests.
          </p>
        </div>
        <TeamProgramRegister teamName={session.team.name} />
      </div>
    </div>
  )
}

