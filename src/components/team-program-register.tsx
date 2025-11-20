'use client'

import { useState, useEffect, useMemo } from 'react'
import { getPrograms } from '@/app/actions/programs'
import { getTeamStudents } from '@/app/actions/team-students'
import {
  getProgramRegistrationsForTeam,
  registerStudentForProgram,
  unregisterStudentFromProgram,
  isRegistrationOpen
} from '@/app/actions/program-registration'
import { listTeamReplacementRequests } from '@/app/actions/replacement-requests'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, X, Clock } from 'lucide-react'
import { ReplacementRequestModal } from '@/components/replacement-request-modal'

export function TeamProgramRegister({ teamName }: { teamName: string }) {
  const [programs, setPrograms] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [registrations, setRegistrations] = useState<any[]>([])
  const [replacementRequests, setReplacementRequests] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProgram, setSelectedProgram] = useState<any>(null)
  const [registrationOpen, setRegistrationOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [replacementModal, setReplacementModal] = useState({
    open: false,
    programName: '',
    oldChest: ''
  })

  useEffect(() => {
    loadData()
    checkRegistrationStatus()
  }, [teamName])

  const loadData = async () => {
    const [programsData, studentsData, registrationsData, requestsData] = await Promise.all([
      getPrograms(),
      getTeamStudents(teamName),
      getProgramRegistrationsForTeam(teamName),
      listTeamReplacementRequests(teamName)
    ])
    setPrograms(programsData)
    setStudents(studentsData)
    setRegistrations(registrationsData)
    setReplacementRequests(requestsData)
    setLoading(false)
  }

  const checkRegistrationStatus = async () => {
    const isOpen = await isRegistrationOpen()
    setRegistrationOpen(isOpen)
  }

  const filteredPrograms = programs.filter(p =>
    p.programName?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleRegister = async (programName: string, studentChest: string) => {
    setError('')

    const result = await registerStudentForProgram(programName, studentChest, teamName)
    if (result.success) {
      setToast({ type: 'success', message: 'Student registered successfully!' })
      loadData()
    } else {
      setError(result.error || 'Failed to register student')
      setToast({ type: 'error', message: result.error || 'Failed to register student' })
    }
  }

  const handleUnregister = async (programName: string, studentChest: string) => {
    if (confirm('Are you sure you want to unregister this student?')) {
      const result = await unregisterStudentFromProgram(programName, studentChest, teamName)
      if (result.success) {
        setToast({ type: 'success', message: 'Student unregistered successfully!' })
        loadData()
      } else {
        setError('Failed to unregister student')
        setToast({ type: 'error', message: 'Failed to unregister student' })
      }
    }
  }

  const getRegisteredCountForProgram = (programName: string) => {
    return registrations.filter(r => r.programName === programName).length
  }

  const getRegisteredStudentsForProgram = (programName: string) => {
    return registrations.filter(r => r.programName === programName)
  }

  const getReplacementRequestForRegistration = (programName: string, chestNumber: string) => {
    return replacementRequests.find(
      request => request.programName === programName && request.oldChest === chestNumber
    )
  }

  const replacementModalRegistrations = useMemo(() => {
    if (!replacementModal.programName) return []
    return getRegisteredStudentsForProgram(replacementModal.programName)
  }, [replacementModal.programName, registrations])

  const openReplacementModal = (programName: string, chestNumber: string) => {
    setReplacementModal({
      open: true,
      programName,
      oldChest: chestNumber
    })
  }

  const handleReplacementSuccess = () => {
    setToast({ type: 'success', message: 'Replacement request submitted.' })
    loadData()
  }

  const canRegisterMore = (program: any) => {
    if (!program.candidateLimit) return true
    const registered = getRegisteredCountForProgram(program.programName)
    return registered < program.candidateLimit
  }

  if (loading) {
    return <p>Loading...</p>
  }

  return (
    <div className="relative">
      {toast && (
        <div
          className={`fixed right-6 top-24 z-40 flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm shadow-lg ${
            toast.type === 'success'
              ? 'border-green-200 bg-white text-green-700'
              : 'border-red-200 bg-white text-red-700'
          }`}
        >
          {toast.message}
        </div>
      )}

      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">Program Registration</h2>
        {!registrationOpen && (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-600" />
            <div>
              <p className="font-semibold text-yellow-800">Registration Closed</p>
              <p className="text-sm text-yellow-700">Registration has been closed by admin.</p>
            </div>
          </div>
        )}
        {registrationOpen && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 font-semibold">Registration is Open</p>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
          {error}
        </div>
      )}

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Search Programs</CardTitle>
          <CardDescription>Find and select a program to register your students</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search programs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {selectedProgram && (
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{selectedProgram.programName}</CardTitle>
                <CardDescription>
                  {selectedProgram.section} {selectedProgram.category && `- ${selectedProgram.category}`}
                  {selectedProgram.candidateLimit && (
                    <span className="ml-2">
                      (Limit: {selectedProgram.candidateLimit} per team)
                    </span>
                  )}
                </CardDescription>
              </div>
              <Button variant="ghost" onClick={() => setSelectedProgram(null)}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <Label>Select Student</Label>
                <Select onValueChange={(studentChest) => {
                  if (registrationOpen && canRegisterMore(selectedProgram)) {
                    handleRegister(selectedProgram.programName, studentChest)
                  } else if (!registrationOpen) {
                    setError('Registration is closed by admin')
                  } else {
                    setError('Candidate limit reached for this program')
                  }
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a student" />
                  </SelectTrigger>
                  <SelectContent>
                    {students
                      .filter(s => {
                        const alreadyRegistered = registrations.some(
                          r => r.programName === selectedProgram.programName && r.studentChest === s.chestNumber
                        )
                        return !alreadyRegistered
                      })
                      .map((student) => (
                        <SelectItem key={student.id} value={student.chestNumber}>
                          {student.name} ({student.chestNumber})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Registered Students</Label>
                <div className="mt-2 space-y-2">
                  {getRegisteredStudentsForProgram(selectedProgram.programName).length === 0 ? (
                    <p className="text-sm text-gray-500">No students registered yet</p>
                  ) : (
                    getRegisteredStudentsForProgram(selectedProgram.programName).map((reg) => {
                      const student = students.find(s => s.chestNumber === reg.studentChest)
                      const request = getReplacementRequestForRegistration(reg.programName, reg.studentChest)
                      return (
                        <div key={reg.id} className="flex items-center justify-between rounded-lg border bg-muted/30 p-2">
                          <div>
                            <span className="font-medium">{student?.name || reg.studentChest}</span>
                            <span className="ml-2 text-sm text-muted-foreground">({reg.studentChest})</span>
                            {request && (
                              <span
                                className={`ml-3 rounded-full px-2 py-0.5 text-xs ${
                                  request.status === 'approved'
                                    ? 'bg-green-100 text-green-700'
                                    : request.status === 'rejected'
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-yellow-100 text-yellow-800'
                                }`}
                              >
                                {request.status === 'pending' ? 'Pending replacement' : `Replacement ${request.status}`}
                              </span>
                            )}
                          </div>
                          {registrationOpen ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUnregister(reg.programName, reg.studentChest)}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={Boolean(request)}
                              onClick={() => openReplacementModal(reg.programName, reg.studentChest)}
                            >
                              {request
                                ? request.status === 'rejected'
                                  ? 'Replacement rejected'
                                  : 'Request sent'
                                : 'Request Replacement'}
                            </Button>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
                {selectedProgram.candidateLimit && (
                  <p className="text-sm text-gray-600 mt-2">
                    Registered: {getRegisteredCountForProgram(selectedProgram.programName)} / {selectedProgram.candidateLimit}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {filteredPrograms.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-gray-500">
              No programs found. Try a different search term.
            </CardContent>
          </Card>
        ) : (
          filteredPrograms.map((program) => (
            <Card key={program.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelectedProgram(program)}>
              <CardHeader>
                <CardTitle>{program.programName}</CardTitle>
                <CardDescription>
                  {program.section} {program.category && `- ${program.category}`}
                  {program.candidateLimit && (
                    <span className="ml-2">
                      (Limit: {program.candidateLimit} per team)
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">
                      Registered: {getRegisteredCountForProgram(program.programName)}
                      {program.candidateLimit && ` / ${program.candidateLimit}`}
                    </p>
                  </div>
                  <Button variant="outline">View Details</Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <ReplacementRequestModal
        open={replacementModal.open}
        onOpenChange={(open) =>
          setReplacementModal(prev =>
            open
              ? { ...prev, open }
              : { open: false, programName: '', oldChest: '' }
          )
        }
        programName={replacementModal.programName}
        teamName={teamName}
        oldChest={replacementModal.oldChest}
        students={students}
        registeredChests={replacementModalRegistrations.map(reg => reg.studentChest)}
        onSuccess={handleReplacementSuccess}
      />
    </div>
  )
}

