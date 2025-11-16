import { Navbar } from '@/components/navbar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getResults } from '@/app/actions/results'
import { getStudents } from '@/app/actions/students'
import { getTeams } from '@/app/actions/teams'
import { ScoreboardView } from '@/components/scoreboard-view'

export default async function ScoreboardPage() {
  const results = await getResults()
  const students = await getStudents()
  const teams = await getTeams()
  
  const approvedResults = results.filter(r => r.status === 'approved')

  // Calculate student scores
  const studentScores: Record<string, number> = {}
  approvedResults.forEach(result => {
    if (result.studentName) {
      studentScores[result.studentName] = (studentScores[result.studentName] || 0) + (result.score || 0)
    }
    if (result.students) {
      result.students.forEach(student => {
        studentScores[student] = (studentScores[student] || 0) + (result.score || 0)
      })
    }
  })

  const studentLeaderboard = Object.entries(studentScores)
    .map(([name, score]) => ({ name, score }))
    .sort((a, b) => b.score - a.score)

  // Calculate team scores
  const teamScores = teams.map(team => {
    const teamStudents = students.filter(s => s.team === team.id)
    const teamScore = teamStudents.reduce((acc, student) => {
      return acc + (studentScores[student.name] || 0)
    }, 0)
    return { ...team, score: teamScore }
  }).sort((a, b) => b.score - a.score)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8 text-center">Scoreboard</h1>
        <ScoreboardView 
          studentLeaderboard={studentLeaderboard}
          teamScores={teamScores}
        />
      </div>
    </div>
  )
}

