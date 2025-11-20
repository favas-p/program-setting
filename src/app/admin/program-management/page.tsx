import { redirect } from 'next/navigation'
import { checkAdminSession } from '@/app/actions/auth'
import { ProgramManagement } from '@/components/admin/program-management'

export default async function ProgramManagementPage() {
  const session = await checkAdminSession()
  if (!session.authenticated) {
    redirect('/admin/login')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Program Management</h1>
        <p className="text-muted-foreground">Create, edit, and organize programs.</p>
      </div>
      <ProgramManagement />
    </div>
  )
}

