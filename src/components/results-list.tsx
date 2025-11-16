'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useState, useMemo } from 'react'
import { Trophy } from 'lucide-react'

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
}

export function ResultsList({ initialResults }: { initialResults: Result[] }) {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredResults = useMemo(() => {
    if (!searchQuery) return initialResults
    
    const query = searchQuery.toLowerCase()
    return initialResults.filter(result => 
      result.programName?.toLowerCase().includes(query) ||
      result.studentName?.toLowerCase().includes(query) ||
      result.chestNumber?.toLowerCase().includes(query) ||
      result.students?.some(s => s.toLowerCase().includes(query))
    )
  }, [initialResults, searchQuery])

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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResults.map((result) => (
            <Card key={result.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{result.programName}</CardTitle>
                    <CardDescription>
                      {result.section} {result.category && `- ${result.category}`}
                    </CardDescription>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-sm font-bold ${getPositionBadge(result.position)}`}>
                    {getPositionText(result.position)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {result.students && result.students.length > 0 ? (
                    <div>
                      <p className="text-sm font-semibold mb-1">Participants:</p>
                      <ul className="text-sm text-gray-600">
                        {result.students.map((student, idx) => (
                          <li key={idx}>• {student}</li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-semibold">Student:</p>
                      <p className="text-sm text-gray-600">{result.studentName}</p>
                      {result.chestNumber && (
                        <p className="text-xs text-gray-500">Chest: {result.chestNumber}</p>
                      )}
                    </div>
                  )}
                  {result.grade && (
                    <div>
                      <p className="text-sm font-semibold">Grade:</p>
                      <p className="text-sm text-gray-600">{result.grade}</p>
                    </div>
                  )}
                  <div className="pt-2 border-t">
                    <div className="flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-yellow-500" />
                      <span className="text-lg font-bold">Score: {result.score}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

