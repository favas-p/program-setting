import { Navbar } from '@/components/navbar'
import { getResults } from '@/app/actions/results'
import { getPrograms } from '@/app/actions/programs'
import { getTeams } from '@/app/actions/teams'
import { ResultsList } from '@/components/results-list'

export default async function ResultsPage() {
  const [results, programs, teams] = await Promise.all([
    getResults(),
    getPrograms(),
    getTeams()
  ])
  const approvedResults = results.filter(r => r.status === 'approved')

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8 text-center">Published Results</h1>
        <ResultsList initialResults={approvedResults} programs={programs} teams={teams} />
      </div>
    </div>
  )
}

