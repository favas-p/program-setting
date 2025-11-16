'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy, Medal } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface StudentScore {
  name: string
  score: number
}

interface TeamScore {
  id: string
  name: string
  color: string
  score: number
}

export function ScoreboardView({ 
  studentLeaderboard, 
  teamScores 
}: { 
  studentLeaderboard: StudentScore[]
  teamScores: TeamScore[]
}) {
  return (
    <Tabs defaultValue="students" className="w-full">
      <TabsList className="grid w-full grid-cols-2 mb-8">
        <TabsTrigger value="students">Student Leaderboard</TabsTrigger>
        <TabsTrigger value="teams">Team Scores</TabsTrigger>
      </TabsList>

      <TabsContent value="students">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Student Leaderboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {studentLeaderboard.length === 0 ? (
                <p className="text-center text-gray-500 py-8">No scores yet</p>
              ) : (
                studentLeaderboard.map((student, index) => (
                  <div
                    key={student.name}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                        index === 0 ? 'bg-yellow-500 text-white' :
                        index === 1 ? 'bg-gray-400 text-white' :
                        index === 2 ? 'bg-amber-600 text-white' :
                        'bg-gray-200'
                      }`}>
                        {index + 1}
                      </div>
                      <span className="font-semibold">{student.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Medal className="w-5 h-5 text-yellow-500" />
                      <span className="text-lg font-bold">{student.score}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="teams">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Team Score Table
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {teamScores.map((team, index) => (
                <Card key={team.id} className="relative overflow-hidden">
                  <div 
                    className="absolute top-0 left-0 right-0 h-2"
                    style={{ backgroundColor: team.color }}
                  />
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-lg" style={{ color: team.color }}>
                          {team.name}
                        </CardTitle>
                        <p className="text-sm text-gray-500">Rank #{index + 1}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-3xl font-bold" style={{ color: team.color }}>
                          {team.score}
                        </div>
                        <p className="text-xs text-gray-500">points</p>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

