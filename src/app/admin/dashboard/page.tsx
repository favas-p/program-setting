import { redirect } from 'next/navigation'
import { checkAdminSession } from '@/app/actions/auth'
import { AdminDashboard } from '@/components/admin-dashboard'

export default async function AdminDashboardPage() {
  const session = await checkAdminSession()
  if (!session.authenticated) {
    redirect('/admin/login')
  }

  return <AdminDashboard />
}

