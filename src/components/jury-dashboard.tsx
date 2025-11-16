'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { logout } from '@/app/actions/auth'
import { getJury } from '@/app/actions/jury'
import { getJuryAssigned } from '@/app/actions/jury'
import { getPrograms } from '@/app/actions/programs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { JuryResultForm } from '@/components/jury-result-form'

export function JuryDashboard({ juryId }: { juryId: string }) {
  const router = useRouter()
  const [jury, setJury] = useState<any>(null)
  const [assignedPrograms, setAssignedPrograms] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedProgram, setSelectedProgram] = useState<any>(null)

  useEffect(() => {
    loadData()
  }, [juryId])

  const loadData = async () => {
    try {
      const [juryList, assignments, programs] = await Promise.all([
        getJury(),
        getJuryAssigned(),
        getPrograms()
      ])
      
      const currentJury = juryList.find(j => j.id === juryId || j.juryName === juryId)
      setJury(currentJury)
      
      const assignment = assignments.find((a: any) => a.juryId === currentJury?.id)
      const programIds = assignment?.programIds || []
      const assigned = programs.filter(p => programIds.includes(p.id))
      setAssignedPrograms(assigned)
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/jury/login')
    router.refresh()
  }

  const handleAddResult = (program: any) => {
    setSelectedProgram(program)
    setShowForm(true)
  }

  const handleFormClose = () => {
    setShowForm(false)
    setSelectedProgram(null)
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  if (showForm && selectedProgram) {
    return (
      <JuryResultForm
        program={selectedProgram}
        onClose={handleFormClose}
        onSuccess={loadData}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">Jury Dashboard</h1>
              <p className="text-sm text-gray-600">Welcome, {jury?.juryName}</p>
            </div>
            <Button onClick={handleLogout} variant="outline">
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Assigned Programs</CardTitle>
            <CardDescription>
              These are the programs assigned to you. Click on a program to add results.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {assignedPrograms.length === 0 ? (
              <p className="text-gray-500">No programs assigned yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {assignedPrograms.map((program) => (
                  <Card key={program.id}>
                    <CardHeader>
                      <CardTitle className="text-lg">{program.programName}</CardTitle>
                      <CardDescription>
                        {program.section} {program.category && `- ${program.category}`}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button
                        onClick={() => handleAddResult(program)}
                        className="w-full"
                      >
                        Add Result
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

