'use client'

import { useState, useEffect } from 'react'
import { getResults, approveResult, rejectResult } from '@/app/actions/results'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, XCircle } from 'lucide-react'

export function ResultApproval() {
  const [results, setResults] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadResults()
  }, [])

  const loadResults = async () => {
    const data = await getResults()
    setResults(data.filter(r => r.status === 'pending'))
    setLoading(false)
  }

  const handleApprove = async (id: string) => {
    await approveResult(id)
    loadResults()
  }

  const handleReject = async (id: string) => {
    if (confirm('Are you sure you want to reject this result?')) {
      await rejectResult(id)
      loadResults()
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Result Approval</h2>

      {loading ? (
        <p>Loading...</p>
      ) : results.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">No pending results to approve</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {results.map((result) => (
            <Card key={result.id}>
              <CardHeader>
                <CardTitle>{result.programName}</CardTitle>
                <CardDescription>
                  {result.section} {result.category && `- ${result.category}`} | Position: {result.position === 1 ? '1st' : result.position === 2 ? '2nd' : '3rd'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  {result.students ? (
                    <div>
                      <p className="font-semibold">Group Members:</p>
                      <ul className="list-disc list-inside">
                        {result.students.map((student: string, idx: number) => (
                          <li key={idx}>{student}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div>
                      <p className="font-semibold">Student: {result.studentName}</p>
                      {result.chestNumber && <p className="text-sm text-gray-600">Chest: {result.chestNumber}</p>}
                      {result.grade && <p className="text-sm text-gray-600">Grade: {result.grade}</p>}
                    </div>
                  )}
                  <p className="font-semibold">Score: {result.score}</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="default"
                    onClick={() => handleApprove(result.id)}
                    className="flex items-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Approve
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => handleReject(result.id)}
                    className="flex items-center gap-2"
                  >
                    <XCircle className="w-4 h-4" />
                    Reject
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

