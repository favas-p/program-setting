'use client'

import { useState, useEffect } from 'react'
import { getStudents } from '@/app/actions/students'
import { addResult } from '@/app/actions/results'
import { getRegisteredStudentsForProgram } from '@/app/actions/program-registration'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, X } from 'lucide-react'

export function JuryResultForm({ program, onClose, onSuccess }: {
  program: any
  onClose: () => void
  onSuccess: () => void
}) {
  const [students, setStudents] = useState<any[]>([])
  const [registeredStudents, setRegisteredStudents] = useState<any[]>([])
  const [searchQueries, setSearchQueries] = useState({
    first: '',
    second: '',
    third: ''
  })
  const [winners, setWinners] = useState({
    first: { studentName: '', chestNumber: '', students: [] as string[], grade: 'No Grade', team: '' },
    second: { studentName: '', chestNumber: '', students: [] as string[], grade: 'No Grade', team: '' },
    third: { studentName: '', chestNumber: '', students: [] as string[], grade: 'No Grade', team: '' }
  })

  useEffect(() => {
    loadStudents()
  }, [program])

  const loadStudents = async () => {
    const [allStudents, registrations] = await Promise.all([
      getStudents(),
      getRegisteredStudentsForProgram(program.programName)
    ])
    setStudents(allStudents)
    
    // Filter to only show registered students
    const registeredChests = registrations.map(r => r.studentChest)
    const eligibleStudents = allStudents.filter(s => registeredChests.includes(s.chestNumber))
    setRegisteredStudents(eligibleStudents)
  }

  const getFilteredStudents = (position: 'first' | 'second' | 'third') => {
    const query = searchQueries[position]
    // Only show students who are registered for this program
    const eligibleStudents = registeredStudents.length > 0 ? registeredStudents : students
    return eligibleStudents.filter(s =>
      s.name?.toLowerCase().includes(query.toLowerCase()) ||
      s.chestNumber?.toLowerCase().includes(query.toLowerCase())
    )
  }

  const handleStudentSelect = (position: 'first' | 'second' | 'third', studentId: string) => {
    const eligibleStudents = registeredStudents.length > 0 ? registeredStudents : students
    const student = eligibleStudents.find(s => s.id === studentId)
    if (student) {
      setWinners({
        ...winners,
        [position]: {
          ...winners[position],
          studentName: student.name,
          chestNumber: student.chestNumber,
          team: student.team || ''
        }
      })
      setSearchQueries({ ...searchQueries, [position]: '' })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const positions = [
      { position: 1, data: winners.first },
      { position: 2, data: winners.second },
      { position: 3, data: winners.third }
    ]

    for (const { position, data } of positions) {
      if (program.section === 'group' || program.section === 'general') {
        if (data.students.length > 0) {
          await addResult({
            programName: program.programName,
            section: program.section,
            category: program.category || '',
            position,
            students: data.students,
            status: 'pending'
          })
        }
      } else {
        if (data.studentName) {
          await addResult({
            programName: program.programName,
            section: program.section,
            category: program.category || '',
            position,
            studentName: data.studentName,
            chestNumber: data.chestNumber,
            grade: data.grade || 'No Grade',
            team: data.team || '',
            status: 'pending'
          })
        }
      }
    }

    alert('Results submitted successfully! Waiting for admin approval.')
    onSuccess()
    onClose()
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="container mx-auto max-w-4xl">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Add Result - {program.programName}</CardTitle>
                <CardDescription>
                  {program.section} {program.category && `- ${program.category}`}
                </CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {program.section === 'single' ? (
                <>
                  <div>
                    <Label>1st Prize</Label>
                    <div className="relative mt-2">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Search by name or chest number..."
                        value={searchQueries.first}
                        onChange={(e) => setSearchQueries({ ...searchQueries, first: e.target.value })}
                        className="pl-10 mb-2"
                      />
                      {searchQueries.first && (
                        <div className="border rounded p-2 max-h-40 overflow-y-auto bg-white z-10">
                          {getFilteredStudents('first').map((student) => (
                            <div
                              key={student.id}
                              className="p-2 hover:bg-gray-100 cursor-pointer"
                              onClick={() => handleStudentSelect('first', student.id)}
                            >
                              {student.name} - {student.chestNumber}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    {winners.first.studentName && (
                      <p className="mt-2 text-sm text-gray-600">
                        Selected: {winners.first.studentName} ({winners.first.chestNumber})
                      </p>
                    )}
                  </div>

                  <div>
                    <Label>2nd Prize</Label>
                    <div className="relative mt-2">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Search by name or chest number..."
                        value={searchQueries.second}
                        onChange={(e) => setSearchQueries({ ...searchQueries, second: e.target.value })}
                        className="pl-10 mb-2"
                      />
                      {searchQueries.second && (
                        <div className="border rounded p-2 max-h-40 overflow-y-auto bg-white z-10">
                          {getFilteredStudents('second').map((student) => (
                            <div
                              key={student.id}
                              className="p-2 hover:bg-gray-100 cursor-pointer"
                              onClick={() => handleStudentSelect('second', student.id)}
                            >
                              {student.name} - {student.chestNumber}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    {winners.second.studentName && (
                      <p className="mt-2 text-sm text-gray-600">
                        Selected: {winners.second.studentName} ({winners.second.chestNumber})
                      </p>
                    )}
                  </div>

                  <div>
                    <Label>3rd Prize</Label>
                    <div className="relative mt-2">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                      <Input
                        placeholder="Search by name or chest number..."
                        value={searchQueries.third}
                        onChange={(e) => setSearchQueries({ ...searchQueries, third: e.target.value })}
                        className="pl-10 mb-2"
                      />
                      {searchQueries.third && (
                        <div className="border rounded p-2 max-h-40 overflow-y-auto bg-white z-10">
                          {getFilteredStudents('third').map((student) => (
                            <div
                              key={student.id}
                              className="p-2 hover:bg-gray-100 cursor-pointer"
                              onClick={() => handleStudentSelect('third', student.id)}
                            >
                              {student.name} - {student.chestNumber}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    {winners.third.studentName && (
                      <p className="mt-2 text-sm text-gray-600">
                        Selected: {winners.third.studentName} ({winners.third.chestNumber})
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <Label>1st Prize - Group Members</Label>
                    <Input
                      placeholder="Enter student names (comma separated)"
                      onChange={(e) => setWinners({
                        ...winners,
                        first: { ...winners.first, students: e.target.value.split(',').map(s => s.trim()) }
                      })}
                    />
                  </div>
                  <div>
                    <Label>2nd Prize - Group Members</Label>
                    <Input
                      placeholder="Enter student names (comma separated)"
                      onChange={(e) => setWinners({
                        ...winners,
                        second: { ...winners.second, students: e.target.value.split(',').map(s => s.trim()) }
                      })}
                    />
                  </div>
                  <div>
                    <Label>3rd Prize - Group Members</Label>
                    <Input
                      placeholder="Enter student names (comma separated)"
                      onChange={(e) => setWinners({
                        ...winners,
                        third: { ...winners.third, students: e.target.value.split(',').map(s => s.trim()) }
                      })}
                    />
                  </div>
                </>
              )}

              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit">Submit Results</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

