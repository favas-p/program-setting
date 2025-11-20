'use client'

import { useMemo, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { submitReplacementRequest } from '@/app/actions/replacement-requests'

interface ReplacementRequestModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  programName: string
  teamName: string
  oldChest: string
  students: any[]
  registeredChests: string[]
  onSuccess: () => void
}

export function ReplacementRequestModal({
  open,
  onOpenChange,
  programName,
  teamName,
  oldChest,
  students,
  registeredChests,
  onSuccess
}: ReplacementRequestModalProps) {
  const [newChest, setNewChest] = useState('')
  const [reason, setReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const oldStudent = useMemo(() => students.find(student => student.chestNumber === oldChest), [students, oldChest])

  const availableStudents = useMemo(
    () =>
      students.filter(
        student => student.chestNumber !== oldChest && !registeredChests.includes(student.chestNumber)
      ),
    [students, oldChest, registeredChests]
  )

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError('')
    if (!newChest || !reason.trim()) {
      setError('Select a replacement candidate and add a reason')
      return
    }
    setSubmitting(true)
    const response = await submitReplacementRequest({
      programName,
      oldChest,
      newChest,
      team: teamName,
      reason: reason.trim()
    })
    setSubmitting(false)
    if (!response.success) {
      setError(response.error || 'Unable to submit replacement request')
      return
    }

    setNewChest('')
    setReason('')
    onSuccess()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => {
      if (!next) {
        setNewChest('')
        setReason('')
        setError('')
      }
      onOpenChange(next)
    }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Request Replacement</DialogTitle>
          <DialogDescription>
            Submit a replacement request for {programName}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Current Candidate</Label>
            <div className="mt-2 rounded-lg border bg-muted/40 p-3 text-sm">
              <p className="font-medium">{oldStudent?.name || 'Unknown Student'}</p>
              <p className="text-muted-foreground">Chest: {oldChest}</p>
            </div>
          </div>

          <div>
            <Label htmlFor="newCandidate">Replacement Candidate</Label>
            <Select value={newChest} onValueChange={setNewChest}>
              <SelectTrigger id="newCandidate">
                <SelectValue placeholder="Select a student" />
              </SelectTrigger>
              <SelectContent>
                {availableStudents.length === 0 && (
                  <div className="px-3 py-2 text-sm text-muted-foreground">
                    No eligible students available
                  </div>
                )}
                {availableStudents.map(student => (
                  <SelectItem key={student.id} value={student.chestNumber}>
                    {student.name} ({student.chestNumber})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="replacementReason">Reason</Label>
            <textarea
              id="replacementReason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="mt-2 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              rows={4}
              placeholder="Explain why this replacement is needed"
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting || availableStudents.length === 0}>
              {submitting ? 'Submitting...' : 'Submit Request'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

