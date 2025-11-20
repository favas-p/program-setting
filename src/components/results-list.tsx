'use client'

import { Input } from '@/components/ui/input'
import { useState, useMemo } from 'react'
import { ResultProgramCard } from '@/components/result-program-card'
import { Card, CardContent } from '@/components/ui/card'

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
}

interface ProgramInfo {
  programName: string
  stageOrNonStage?: string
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
}

interface Team {
  id: string
  name: string
}

export function ResultsList({ initialResults, programs, teams }: { 
  initialResults: Result[]
  programs?: ProgramInfo[]
  teams?: Team[]
}) {
  const [searchQuery, setSearchQuery] = useState('')

  // Group results by program name
  const groupedResults = useMemo(() => {
    const grouped: Record<string, GroupedResult> = {}

    initialResults.forEach((result) => {
      if (!grouped[result.programName]) {
        const program = programs?.find(p => p.programName === result.programName)
        grouped[result.programName] = {
          programName: result.programName,
          section: result.section,
          category: result.category,
          stageOrNonStage: program?.stageOrNonStage,
          results: {}
        }
      }

      if (result.position === 1) {
        grouped[result.programName].results.first = result
      } else if (result.position === 2) {
        grouped[result.programName].results.second = result
      } else if (result.position === 3) {
        grouped[result.programName].results.third = result
      }
    })

    return Object.values(grouped)
  }, [initialResults, programs])

  const filteredResults = useMemo(() => {
    if (!searchQuery) return groupedResults
    
    const query = searchQuery.toLowerCase()
    return groupedResults.filter(group => 
      group.programName?.toLowerCase().includes(query) ||
      group.results.first?.studentName?.toLowerCase().includes(query) ||
      group.results.first?.chestNumber?.toLowerCase().includes(query) ||
      group.results.first?.students?.some(s => s.toLowerCase().includes(query)) ||
      group.results.second?.studentName?.toLowerCase().includes(query) ||
      group.results.second?.chestNumber?.toLowerCase().includes(query) ||
      group.results.second?.students?.some(s => s.toLowerCase().includes(query)) ||
      group.results.third?.studentName?.toLowerCase().includes(query) ||
      group.results.third?.chestNumber?.toLowerCase().includes(query) ||
      group.results.third?.students?.some(s => s.toLowerCase().includes(query))
    )
  }, [groupedResults, searchQuery])

  return (
    <div>
      <div className="mb-6">
        <Input
          placeholder="Search by program name, student name, or chest number..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="max-w-md mx-auto"
        />
      </div>

      {filteredResults.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-gray-500">No results found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredResults.map((group) => (
            <ResultProgramCard
              key={group.programName}
              programName={group.programName}
              section={group.section}
              category={group.category}
              stageOrNonStage={group.stageOrNonStage}
              results={group.results}
              teams={teams}
            />
          ))}
        </div>
      )}
    </div>
  )
}
