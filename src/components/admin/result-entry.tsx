'use client'

import { useState, useEffect } from 'react'
import { getPrograms } from '@/app/actions/programs'
import { getStudents } from '@/app/actions/students'
import { addResult } from '@/app/actions/results'
import { getRegisteredStudentsForProgram } from '@/app/actions/program-registration'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search } from 'lucide-react'

export function ResultEntry() {
  const [step, setStep] = useState(1)
  const [programs, setPrograms] = useState<any[]>([])
  const [students, setStudents] = useState<any[]>([])
  const [registeredStudents, setRegisteredStudents] = useState<any[]>([])
  const [selectedProgram, setSelectedProgram] = useState<any>(null)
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
    loadData()
  }, [])

  const loadData = async () => {
    const [programsData, studentsData] = await Promise.all([
      getPrograms(),
      getStudents()
    ])
    setPrograms(programsData)
    setStudents(studentsData)
  }

  const handleProgramSelect = async (programId: string) => {
    const program = programs.find(p => p.id === programId)
    setSelectedProgram(program)
    
    // Load registered students for this program
    if (program) {
      const registrations = await getRegisteredStudentsForProgram(program.programName)
      const registeredChests = registrations.map(r => r.studentChest)
      const eligibleStudents = students.filter(s => registeredChests.includes(s.chestNumber))
      setRegisteredStudents(eligibleStudents)
    }
    
    setStep(2)
  }

  const handleSubmit = async () => {
    if (!selectedProgram) return

    const positions = [
      { position: 1, data: winners.first },
      { position: 2, data: winners.second },
      { position: 3, data: winners.third }
    ]

    for (const { position, data } of positions) {
      if (selectedProgram.section === 'group' || selectedProgram.section === 'general') {
        if (data.students.length > 0) {
          await addResult({
            programName: selectedProgram.programName,
            section: selectedProgram.section,
            category: selectedProgram.category || '',
            position,
            students: data.students,
            status: 'approved'
          })
        }
      } else {
        if (data.studentName) {
          await addResult({
            programName: selectedProgram.programName,
            section: selectedProgram.section,
            category: selectedProgram.category || '',
            position,
            studentName: data.studentName,
            chestNumber: data.chestNumber,
            grade: data.grade || 'No Grade',
            team: data.team || '',
            status: 'approved'
          })
        }
      }
    }

    alert('Results saved successfully!')
    setStep(1)
    setSelectedProgram(null)
    setWinners({
      first: { studentName: '', chestNumber: '', students: [], grade: 'No Grade', team: '' },
      second: { studentName: '', chestNumber: '', students: [], grade: 'No Grade', team: '' },
      third: { studentName: '', chestNumber: '', students: [], grade: 'No Grade', team: '' }
    })
    setSearchQueries({ first: '', second: '', third: '' })
  }

  const getFilteredStudents = (position: 'first' | 'second' | 'third') => {
    const query = searchQueries[position]
    // Only show students who are registered for the selected program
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

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Result Entry</h2>

      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Select Program</CardTitle>
            <CardDescription>Choose the program for which you want to enter results</CardDescription>
          </CardHeader>
          <CardContent>
            <Select onValueChange={handleProgramSelect}>
              <SelectTrigger>
                <SelectValue placeholder="Select a program" />
              </SelectTrigger>
              <SelectContent>
                {programs.map((program) => (
                  <SelectItem key={program.id} value={program.id}>
                    {program.programName} ({program.section} {program.category && `- ${program.category}`})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      )}

      {step === 2 && selectedProgram && (
        <Card>
          <CardHeader>
            <CardTitle>Step 2: Enter Prize Winners</CardTitle>
            <CardDescription>
              {selectedProgram.programName} - {selectedProgram.section} {selectedProgram.category && `(${selectedProgram.category})`}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {selectedProgram.section === 'single' ? (
              <>
                <div className="space-y-4">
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
                      <div className="mt-2 space-y-2">
                        <p className="text-sm">Selected: {winners.first.studentName} ({winners.first.chestNumber})</p>
                        <div>
                          <Label>Grade</Label>
                          <Select
                            value={winners.first.grade}
                            onValueChange={(value) => setWinners({
                              ...winners,
                              first: { ...winners.first, grade: value }
                            })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="No Grade">No Grade</SelectItem>
                              <SelectItem value="A Grade">A Grade</SelectItem>
                              <SelectItem value="B Grade">B Grade</SelectItem>
                              <SelectItem value="C Grade">C Grade</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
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
                      <div className="mt-2 space-y-2">
                        <p className="text-sm">Selected: {winners.second.studentName} ({winners.second.chestNumber})</p>
                        <div>
                          <Label>Grade</Label>
                          <Select
                            value={winners.second.grade}
                            onValueChange={(value) => setWinners({
                              ...winners,
                              second: { ...winners.second, grade: value }
                            })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="No Grade">No Grade</SelectItem>
                              <SelectItem value="A Grade">A Grade</SelectItem>
                              <SelectItem value="B Grade">B Grade</SelectItem>
                              <SelectItem value="C Grade">C Grade</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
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
                      <div className="mt-2 space-y-2">
                        <p className="text-sm">Selected: {winners.third.studentName} ({winners.third.chestNumber})</p>
                        <div>
                          <Label>Grade</Label>
                          <Select
                            value={winners.third.grade}
                            onValueChange={(value) => setWinners({
                              ...winners,
                              third: { ...winners.third, grade: value }
                            })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="No Grade">No Grade</SelectItem>
                              <SelectItem value="A Grade">A Grade</SelectItem>
                              <SelectItem value="B Grade">B Grade</SelectItem>
                              <SelectItem value="C Grade">C Grade</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4">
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
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={handleSubmit}>Save Results</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

