import { redirect } from 'next/navigation'
import { checkAdminSession } from '@/app/actions/auth'
import { TeamPortalControl } from '@/components/admin/team-portal-control'

export default async function TeamPortalControlPage() {
  const session = await checkAdminSession()
  if (!session.authenticated) {
    redirect('/admin/login')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Team Portal Control</h1>
        <p className="text-muted-foreground">Manage teams, passwords, and registrations.</p>
      </div>
      <TeamPortalControl title="" />
    </div>
  )
}

