import { redirect } from 'next/navigation'
import { checkTeamSession } from '@/app/actions/team-auth'
import { TeamDashboard } from '@/components/team-dashboard'

export default async function TeamDashboardPage() {
  const session = await checkTeamSession()
  if (!session.authenticated || !session.team) {
    redirect('/team/login')
  }

  return <TeamDashboard team={session.team} />
}

