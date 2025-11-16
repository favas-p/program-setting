'use client'

import { useState, useEffect } from 'react'
import { getJury } from '@/app/actions/jury'
import { getPrograms } from '@/app/actions/programs'
import { assignProgramsToJury } from '@/app/actions/jury'
import { getJuryAssigned } from '@/app/actions/jury'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'

export function JuryAssignment() {
  const [juryList, setJuryList] = useState<any[]>([])
  const [programs, setPrograms] = useState<any[]>([])
  const [assignments, setAssignments] = useState<any[]>([])
  const [selectedJury, setSelectedJury] = useState('')
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [juryData, programsData, assignmentsData] = await Promise.all([
      getJury(),
      getPrograms(),
      getJuryAssigned()
    ])
    setJuryList(juryData)
    setPrograms(programsData)
    setAssignments(assignmentsData)
    setLoading(false)
  }

  const handleJuryChange = (juryId: string) => {
    setSelectedJury(juryId)
    const assignment = assignments.find(a => a.juryId === juryId)
    setSelectedPrograms(assignment?.programIds || [])
  }

  const handleProgramToggle = (programId: string) => {
    setSelectedPrograms(prev =>
      prev.includes(programId)
        ? prev.filter(id => id !== programId)
        : [...prev, programId]
    )
  }

  const handleSave = async () => {
    if (!selectedJury) return
    await assignProgramsToJury(selectedJury, selectedPrograms)
    alert('Programs assigned successfully!')
    loadData()
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Assign Programs to Jury</h2>
      
      {loading ? (
        <p>Loading...</p>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Program Assignment</CardTitle>
            <CardDescription>
              Select a jury member and assign programs to them
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Select Jury</Label>
              <Select value={selectedJury} onValueChange={handleJuryChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a jury member" />
                </SelectTrigger>
                <SelectContent>
                  {juryList.map((jury) => (
                    <SelectItem key={jury.id} value={jury.id}>
                      {jury.juryName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedJury && (
              <>
                <div>
                  <Label>Select Programs</Label>
                  <div className="mt-2 space-y-2 max-h-96 overflow-y-auto border rounded p-4">
                    {programs.map((program) => (
                      <div key={program.id} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={program.id}
                          checked={selectedPrograms.includes(program.id)}
                          onChange={() => handleProgramToggle(program.id)}
                          className="w-4 h-4"
                        />
                        <label htmlFor={program.id} className="text-sm cursor-pointer">
                          {program.programName} ({program.section} {program.category && `- ${program.category}`})
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                <Button onClick={handleSave}>Save Assignment</Button>
              </>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

