import { redirect } from 'next/navigation'
import { checkAdminSession } from '@/app/actions/auth'
import { StudentManagement } from '@/components/admin/student-management'

export default async function StudentManagementPage() {
  const session = await checkAdminSession()
  if (!session.authenticated) {
    redirect('/admin/login')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Student Management</h1>
        <p className="text-muted-foreground">Manage student records and assignments.</p>
      </div>
      <StudentManagement />
    </div>
  )
}

