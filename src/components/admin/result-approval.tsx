'use client'

import { useState, useEffect } from 'react'
import { getResults, approveResult, rejectResult } from '@/app/actions/results'
import { getPrograms } from '@/app/actions/programs'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { CheckCircle, XCircle } from 'lucide-react'
import { ResultProgramCard } from '@/components/result-program-card'
import { getTeams } from '@/app/actions/teams'

interface Result {
  id: string
  programName: string
  section: string
  category?: string
  position: number
  students?: string[]
  studentName?: string
  chestNumber?: string
  score: number
  grade?: string
  team?: string
  status: string
}

interface GroupedResult {
  programName: string
  section: string
  category?: string
  stageOrNonStage?: string
  results: {
    first?: Result
    second?: Result
    third?: Result
  }
  resultIds: {
    first?: string
    second?: string
    third?: string
  }
}

export function ResultApproval() {
  const [results, setResults] = useState<Result[]>([])
  const [programs, setPrograms] = useState<any[]>([])
  const [teams, setTeams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [resultsData, programsData, teamsData] = await Promise.all([
      getResults(),
      getPrograms(),
      getTeams()
    ])
    setResults(resultsData.filter((r: Result) => r.status === 'pending'))
    setPrograms(programsData)
    setTeams(teamsData)
    setLoading(false)
  }

  const handleApprove = async (id: string) => {
    await approveResult(id)
    loadData()
  }

  const handleReject = async (id: string) => {
    if (confirm('Are you sure you want to reject this result?')) {
      await rejectResult(id)
      loadData()
    }
  }

  const handleApproveAll = async (grouped: GroupedResult) => {
    if (confirm('Approve all three positions for this program?')) {
      if (grouped.resultIds.first) await approveResult(grouped.resultIds.first)
      if (grouped.resultIds.second) await approveResult(grouped.resultIds.second)
      if (grouped.resultIds.third) await approveResult(grouped.resultIds.third)
      loadData()
    }
  }

  const handleRejectAll = async (grouped: GroupedResult) => {
    if (confirm('Reject all three positions for this program?')) {
      if (grouped.resultIds.first) await rejectResult(grouped.resultIds.first)
      if (grouped.resultIds.second) await rejectResult(grouped.resultIds.second)
      if (grouped.resultIds.third) await rejectResult(grouped.resultIds.third)
      loadData()
    }
  }

  // Group results by program name
  const groupedResults: GroupedResult[] = results.reduce((acc: GroupedResult[], result) => {
    const existing = acc.find(g => g.programName === result.programName)
    const program = programs.find(p => p.programName === result.programName)
    
    if (existing) {
      if (result.position === 1) {
        existing.results.first = result
        existing.resultIds.first = result.id
      } else if (result.position === 2) {
        existing.results.second = result
        existing.resultIds.second = result.id
      } else if (result.position === 3) {
        existing.results.third = result
        existing.resultIds.third = result.id
      }
    } else {
      const newGroup: GroupedResult = {
        programName: result.programName,
        section: result.section,
        category: result.category,
        stageOrNonStage: program?.stageOrNonStage,
        results: {},
        resultIds: {}
      }
      if (result.position === 1) {
        newGroup.results.first = result
        newGroup.resultIds.first = result.id
      } else if (result.position === 2) {
        newGroup.results.second = result
        newGroup.resultIds.second = result.id
      } else if (result.position === 3) {
        newGroup.results.third = result
        newGroup.resultIds.third = result.id
      }
      acc.push(newGroup)
    }
    return acc
  }, [])

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Result Approval</h2>

      {loading ? (
        <p>Loading...</p>
      ) : groupedResults.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">No pending results to approve</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {groupedResults.map((group) => (
            <div key={group.programName} className="space-y-4">
              <ResultProgramCard
                programName={group.programName}
                section={group.section}
                category={group.category}
                stageOrNonStage={group.stageOrNonStage}
                results={group.results}
                teams={teams}
              />
              <div className="flex gap-2 justify-end">
                <Button
                  variant="default"
                  onClick={() => handleApproveAll(group)}
                  className="flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  Approve All
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleRejectAll(group)}
                  className="flex items-center gap-2"
                >
                  <XCircle className="w-4 h-4" />
                  Reject All
                </Button>
              </div>
              <div className="flex gap-2 justify-end border-t pt-4">
                {group.resultIds.first && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleApprove(group.resultIds.first!)}
                      className="flex items-center gap-2"
                    >
                      <CheckCircle className="w-3 h-3" />
                      Approve 1st
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReject(group.resultIds.first!)}
                      className="flex items-center gap-2"
                    >
                      <XCircle className="w-3 h-3" />
                      Reject 1st
                    </Button>
                  </div>
                )}
                {group.resultIds.second && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleApprove(group.resultIds.second!)}
                      className="flex items-center gap-2"
                    >
                      <CheckCircle className="w-3 h-3" />
                      Approve 2nd
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReject(group.resultIds.second!)}
                      className="flex items-center gap-2"
                    >
                      <XCircle className="w-3 h-3" />
                      Reject 2nd
                    </Button>
                  </div>
                )}
                {group.resultIds.third && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleApprove(group.resultIds.third!)}
                      className="flex items-center gap-2"
                    >
                      <CheckCircle className="w-3 h-3" />
                      Approve 3rd
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleReject(group.resultIds.third!)}
                      className="flex items-center gap-2"
                    >
                      <XCircle className="w-3 h-3" />
                      Reject 3rd
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
