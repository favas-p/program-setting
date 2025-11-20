'use client'

import { useMemo, useState } from 'react'
import jsPDF from 'jspdf'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { updateReplacementRequestStatus } from '@/app/actions/replacement-requests'

interface ReplacementRequest {
  id: string
  programName: string
  oldChest: string
  newChest: string
  team: string
  reason: string
  timestamp: string
  status: 'pending' | 'approved' | 'rejected'
  resolvedAt?: string
  adminName?: string
}

interface Student {
  id: string
  name: string
  chestNumber: string
  team: string
}

interface ReplacementRequestsBoardProps {
  initialRequests: ReplacementRequest[]
  students: Student[]
}

export function ReplacementRequestsBoard({ initialRequests, students }: ReplacementRequestsBoardProps) {
  const [requests, setRequests] = useState(initialRequests)

  const studentMap = useMemo(() => {
    const map: Record<string, Student> = {}
    students.forEach(student => {
      map[student.chestNumber] = student
    })
    return map
  }, [students])

  const handleStatusChange = (updatedRequest: ReplacementRequest) => {
    setRequests(prev =>
      prev.map(request => (request.id === updatedRequest.id ? updatedRequest : request))
    )
  }

  if (!requests.length) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-muted-foreground">
          No replacement requests yet.
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid gap-4">
      {requests.map(request => (
        <ReplacementRequestCard
          key={request.id}
          request={request}
          studentMap={studentMap}
          onStatusChange={handleStatusChange}
        />
      ))}
    </div>
  )
}

interface ReplacementRequestCardProps {
  request: ReplacementRequest
  studentMap: Record<string, Student>
  onStatusChange: (request: ReplacementRequest) => void
}

function ReplacementRequestCard({ request, studentMap, onStatusChange }: ReplacementRequestCardProps) {
  const [actionLoading, setActionLoading] = useState<'approved' | 'rejected' | null>(null)
  const [error, setError] = useState('')

  const oldStudent = studentMap[request.oldChest]
  const newStudent = studentMap[request.newChest]

  const handleUpdateStatus = async (status: 'approved' | 'rejected') => {
    setActionLoading(status)
    setError('')
    const response = await updateReplacementRequestStatus(request.id, status)
    setActionLoading(null)
    if (!response.success || !response.request) {
      setError(response.error || 'Unable to update request')
      return
    }
    onStatusChange(response.request)
  }

  const handleDownloadPdf = () => {
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text('Replacement Request', 14, 20)
    doc.setFontSize(12)

    const lines = [
      `Request ID: ${request.id}`,
      `Program: ${request.programName}`,
      `Team: ${request.team}`,
      `Old Candidate: ${oldStudent?.name || 'Unknown'} (${request.oldChest})`,
      `New Candidate: ${newStudent?.name || 'Unknown'} (${request.newChest})`,
      `Reason: ${request.reason}`,
      `Requested At: ${request.timestamp}`,
      `Status: ${request.status}`,
      request.resolvedAt ? `Resolved At: ${request.resolvedAt}` : '',
      request.adminName ? `Admin: ${request.adminName}` : ''
    ].filter(Boolean)

    lines.forEach((line, index) => {
      doc.text(line, 14, 36 + index * 8)
    })

    doc.save(`replacement-request-${request.id}.pdf`)
  }

  return (
    <Card className="border border-border/60 shadow-sm">
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>{request.programName}</CardTitle>
          <CardDescription>Team {request.team}</CardDescription>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            request.status === 'approved'
              ? 'bg-green-100 text-green-700'
              : request.status === 'rejected'
                ? 'bg-red-100 text-red-700'
                : 'bg-yellow-100 text-yellow-700'
          }`}
        >
          {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
        </span>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Old Candidate</span>
            <span className="font-medium">{oldStudent?.name || 'Unknown'} ({request.oldChest})</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">New Candidate</span>
            <span className="font-medium">{newStudent?.name || 'Unknown'} ({request.newChest})</span>
          </div>
          <div>
            <p className="text-muted-foreground">Reason</p>
            <p className="rounded-lg bg-muted/40 p-3">{request.reason}</p>
          </div>
          <div className="text-muted-foreground text-xs">
            Requested on {request.timestamp}
            {request.resolvedAt && ` • Resolved on ${request.resolvedAt}`}
          </div>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={handleDownloadPdf}>
            Download PDF
          </Button>
          {request.status === 'pending' && (
            <>
              <Button
                className="bg-green-600 text-white hover:bg-green-700"
                disabled={actionLoading !== null}
                onClick={() => handleUpdateStatus('approved')}
              >
                {actionLoading === 'approved' ? 'Approving...' : 'Approve'}
              </Button>
              <Button
                variant="destructive"
                disabled={actionLoading !== null}
                onClick={() => handleUpdateStatus('rejected')}
              >
                {actionLoading === 'rejected' ? 'Rejecting...' : 'Reject'}
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

