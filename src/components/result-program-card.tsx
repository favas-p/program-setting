'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy, Medal } from 'lucide-react'
import { ResultPosterDownloadButton } from '@/components/result-poster-download-button'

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
  stageOrNonStage?: string
}

interface Team {
  id: string
  name: string
}

interface ResultProgramCardProps {
  programName: string
  section: string
  category?: string
  stageOrNonStage?: string
  results: {
    first?: Result
    second?: Result
    third?: Result
  }
  teams?: Team[]
}

export function ResultProgramCard({ 
  programName, 
  section, 
  category, 
  stageOrNonStage,
  results,
  teams = []
}: ResultProgramCardProps) {
  const getPositionBadge = (position: number) => {
    const colors = {
      1: 'bg-yellow-500 text-white',
      2: 'bg-gray-400 text-white',
      3: 'bg-amber-600 text-white'
    }
    return colors[position as keyof typeof colors] || 'bg-gray-200'
  }

  const getPositionText = (position: number) => {
    const texts = { 1: '1st', 2: '2nd', 3: '3rd' }
    return texts[position as keyof typeof texts] || `${position}th`
  }

  const getTeamName = (teamId?: string) => {
    if (!teamId) return ''
    const team = teams.find(t => t.id === teamId)
    return team ? team.name : teamId
  }

  const formatStudentInfo = (result: Result | undefined) => {
    if (!result) return { name: '-', chest: '', team: '' }
    
    const teamName = result.team ? getTeamName(result.team) : ''
    
    if (result.students && result.students.length > 0) {
      return {
        name: result.students.join(', '),
        chest: '',
        team: teamName
      }
    } else {
      return {
        name: result.studentName || '-',
        chest: result.chestNumber || '',
        team: teamName
      }
    }
  }

  const positions = [
    { position: 1, result: results.first, label: '1st' },
    { position: 2, result: results.second, label: '2nd' },
    { position: 3, result: results.third, label: '3rd' }
  ]

  return (
    <Card className="w-full border border-white/80 shadow-md ring-1 ring-slate-100">
      <CardHeader className="rounded-t-2xl bg-gradient-to-r from-slate-900 via-indigo-900 to-purple-900 text-white">
        <CardTitle className="text-xl font-semibold">{programName}</CardTitle>
        <CardDescription className="text-white/80 text-base">
          {section.charAt(0).toUpperCase() + section.slice(1)}
          {category && ` • ${category}`}
          {stageOrNonStage && ` • ${stageOrNonStage.charAt(0).toUpperCase() + stageOrNonStage.slice(1).replace('-', ' ')}`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {positions.map(({ position, result, label }) => {
            const studentInfo = formatStudentInfo(result)
            const hasResult = Boolean(result)
            return (
              <div
                key={position}
                className="rounded-2xl border border-slate-100 bg-white/80 p-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${getPositionBadge(position)}`}>
                    <Medal className="h-3.5 w-3.5" />
                    {label} Prize
                  </span>
                  <span className="text-xs uppercase text-slate-400">
                    {hasResult ? 'Awarded' : 'Pending'}
                  </span>
                </div>
                <div className="mt-4">
                  <p className="text-lg font-semibold text-slate-900">{studentInfo.name || 'Not awarded yet'}</p>
                  {section === 'single' && (
                    <p className="text-sm text-slate-500">
                      Chest: {studentInfo.chest || '—'}
                    </p>
                  )}
                  <p className="text-sm text-slate-500">
                    Team: {studentInfo.team || '—'}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="text-xs uppercase text-slate-400">Score</div>
                  <div className="flex items-center gap-2 text-lg font-bold text-slate-900">
                    <Trophy className="h-4 w-4 text-amber-500" />
                    {result?.score || '—'}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <div className="flex justify-end">
          <ResultPosterDownloadButton
            programName={programName}
            section={section}
            category={category}
            results={results}
            teams={teams}
          />
        </div>
      </CardContent>
    </Card>
  )
}

