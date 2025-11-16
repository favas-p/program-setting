import { redirect } from 'next/navigation'
import { checkJurySession } from '@/app/actions/auth'
import { JuryDashboard } from '@/components/jury-dashboard'

export default async function JuryDashboardPage() {
  const session = await checkJurySession()
  if (!session.authenticated) {
    redirect('/jury/login')
  }

  return <JuryDashboard juryId={session.juryId || ''} />
}

