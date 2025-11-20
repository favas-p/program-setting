import { redirect } from 'next/navigation'
import { checkAdminSession } from '@/app/actions/auth'
import { TeamPortalControl } from '@/components/admin/team-portal-control'

export default async function ProgramRegistrationSchedulePage() {
  const session = await checkAdminSession()
  if (!session.authenticated) {
    redirect('/admin/login')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Program Registration Schedule</h1>
        <p className="text-muted-foreground">
          Configure the registration window available in the team portal.
        </p>
      </div>
      <TeamPortalControl defaultTab="schedule" title="" />
    </div>
  )
}

