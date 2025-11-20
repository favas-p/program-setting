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
import { ClipboardCheck } from 'lucide-react'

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
    <div className="min-h-screen bg-slate-50">
      <div className="space-y-8 px-4 py-8 md:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-900 to-purple-900 p-6 text-white shadow-lg">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-sm uppercase tracking-widest text-white/70">Jury Portal</p>
              <h1 className="text-3xl font-bold">Welcome, {jury?.juryName}</h1>
              <p className="mt-2 text-white/80">
                Submit results for your assigned programs and track your evaluations.
              </p>
            </div>
            <Button onClick={handleLogout} variant="secondary" className="self-start bg-white/20 text-white hover:bg-white/30">
              Logout
            </Button>
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center gap-2 text-sm uppercase tracking-widest text-slate-500">
            <ClipboardCheck className="h-4 w-4" />
            Assigned Programs
          </div>
          {assignedPrograms.length === 0 ? (
            <Card className="rounded-2xl border border-slate-100 bg-white shadow-sm">
              <CardContent className="py-12 text-center">
                <p className="text-slate-500">No programs assigned yet.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {assignedPrograms.map((program) => (
                <Card 
                  key={program.id} 
                  className="group rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <CardHeader>
                    <CardTitle className="text-lg">{program.programName}</CardTitle>
                    <CardDescription>
                      {program.section} {program.category && `- ${program.category}`}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      onClick={() => handleAddResult(program)}
                      className="w-full bg-indigo-500 hover:bg-indigo-600"
                    >
                      Add Result
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

