import { redirect } from 'next/navigation'
import { checkAdminSession } from '@/app/actions/auth'

export default async function AdminSettingsPage() {
  const session = await checkAdminSession()
  if (!session.authenticated) {
    redirect('/admin/login')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">
          Configure appearance and notification preferences for the admin portal.
        </p>
      </div>
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <p className="text-sm text-muted-foreground">
          Settings customization will be available soon.
        </p>
      </div>
    </div>
  )
}

