import { redirect } from 'next/navigation'
import { checkAdminSession } from '@/app/actions/auth'
import { ResultApproval } from '@/components/admin/result-approval'

export default async function ResultApprovalsPage() {
  const session = await checkAdminSession()
  if (!session.authenticated) {
    redirect('/admin/login')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Result Approvals</h1>
        <p className="text-muted-foreground">Review and approve submitted results.</p>
      </div>
      <ResultApproval />
    </div>
  )
}

