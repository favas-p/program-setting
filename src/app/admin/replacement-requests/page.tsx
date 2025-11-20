import { redirect } from 'next/navigation'
import { checkAdminSession } from '@/app/actions/auth'
import { listReplacementRequests } from '@/app/actions/replacement-requests'
import { getStudents } from '@/app/actions/students'
import { ReplacementRequestsBoard } from '@/components/replacement-request-card'

export default async function ReplacementRequestsPage() {
  const session = await checkAdminSession()
  if (!session.authenticated) {
    redirect('/admin/login')
  }

  const [requests, students] = await Promise.all([
    listReplacementRequests(),
    getStudents()
  ])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Replacement Requests</h1>
        <p className="text-muted-foreground">
          Review and process replacement submissions from team leaders.
        </p>
      </div>
      <ReplacementRequestsBoard initialRequests={requests} students={students} />
    </div>
  )
}

