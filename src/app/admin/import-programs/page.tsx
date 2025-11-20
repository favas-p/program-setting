import { redirect } from 'next/navigation'
import { checkAdminSession } from '@/app/actions/auth'
import { ProgramImportForm } from '@/components/admin/program-import-form'

export default async function ImportProgramsPage() {
  const session = await checkAdminSession()
  if (!session.authenticated) {
    redirect('/admin/login')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Import Programs</h1>
        <p className="text-muted-foreground">
          Upload a CSV file to quickly add or update programs in bulk.
        </p>
      </div>
      <ProgramImportForm />
    </div>
  )
}

