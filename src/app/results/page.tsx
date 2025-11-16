import { Navbar } from '@/components/navbar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { getResults } from '@/app/actions/results'
import { ResultsList } from '@/components/results-list'

export default async function ResultsPage() {
  const results = await getResults()
  const approvedResults = results.filter(r => r.status === 'approved')

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold mb-8 text-center">Published Results</h1>
        <ResultsList initialResults={approvedResults} />
      </div>
    </div>
  )
}

