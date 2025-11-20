'use client'

import { useMemo, useState } from 'react'
import jsPDF from 'jspdf'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'

interface StudentRecord {
  id: string
  name: string
  chestNumber: string
  team: string
}

interface ProgramRegistration {
  id: string
  programName: string
  studentChest: string
  team: string
}

interface TeamRegistrationsExportProps {
  students: StudentRecord[]
  registrations: ProgramRegistration[]
  teams: string[]
  programs: string[]
}

export function TeamRegistrationsExportPanel({ students, registrations, teams, programs }: TeamRegistrationsExportProps) {
  const [selectedTeam, setSelectedTeam] = useState('all')
  const [selectedProgram, setSelectedProgram] = useState('all')

  const baseRecords = useMemo(() => {
    const base = selectedTeam === 'all'
      ? students
      : students.filter(student => student.team === selectedTeam)

    return base.map(student => ({
      studentName: student.name,
      chestNumber: student.chestNumber,
      teamName: student.team,
      registeredPrograms: registrations
        .filter(registration => registration.studentChest === student.chestNumber)
        .map(registration => registration.programName)
    }))
  }, [students, registrations, selectedTeam])

  const records = useMemo(() => {
    if (selectedProgram === 'all') return baseRecords
    return baseRecords.filter(record => record.registeredPrograms.includes(selectedProgram))
  }, [baseRecords, selectedProgram])

  const handleExportCsv = () => {
    if (!records.length) return
    const header = 'studentName,chestNumber,teamName,registeredPrograms'
    const rows = records.map(record => {
      const programs = record.registeredPrograms.join('; ')
      return `"${record.studentName}","${record.chestNumber}","${record.teamName}","${programs}"`
    })
    const csvContent = [header, ...rows].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const filename = `team-registrations-${selectedTeam}-${selectedProgram}.csv`.replace(/\s+/g, '-')
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  const handleExportPdf = () => {
    if (!records.length) return
    const doc = new jsPDF()
    doc.setFontSize(16)
    doc.text('Team Registrations', 14, 20)
    doc.setFontSize(12)
    doc.text(
      selectedTeam === 'all' ? 'All Teams' : `Team: ${selectedTeam}`,
      14,
      28
    )
    doc.text(
      selectedProgram === 'all' ? 'All Programs' : `Program: ${selectedProgram}`,
      14,
      36
    )

    let y = 46
    records.forEach((record, index) => {
      if (y > 270) {
        doc.addPage()
        y = 20
      }
      doc.text(`${index + 1}. ${record.studentName} (${record.chestNumber}) — ${record.teamName}`, 14, y)
      y += 6
      doc.text(
        `Programs: ${record.registeredPrograms.length ? record.registeredPrograms.join(', ') : 'None'}`,
        14,
        y
      )
      y += 8
    })

    const filename = `team-registrations-${selectedTeam}-${selectedProgram}.pdf`.replace(/\s+/g, '-')
    doc.save(filename)
  }

  return (
    <Card className="border border-border/60 shadow-sm">
      <CardHeader>
        <CardTitle>Team Registration Export</CardTitle>
        <CardDescription>Select a team and export registrations as CSV or PDF</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="w-full max-w-xs">
            <Select value={selectedTeam} onValueChange={setSelectedTeam}>
              <SelectTrigger>
                <SelectValue placeholder="Select team" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Teams</SelectItem>
                {teams.map(team => (
                  <SelectItem key={team} value={team}>
                    {team}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-full max-w-xs">
            <Select value={selectedProgram} onValueChange={setSelectedProgram}>
              <SelectTrigger>
                <SelectValue placeholder="Select program" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Programs</SelectItem>
                {programs.map(program => (
                  <SelectItem key={program} value={program}>
                    {program}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleExportCsv} disabled={!records.length}>
              Export CSV
            </Button>
            <Button variant="secondary" onClick={handleExportPdf} disabled={!records.length}>
              Export PDF
            </Button>
          </div>
        </div>

        <div className="rounded-xl border bg-muted/30">
          <div className="grid grid-cols-4 gap-4 border-b px-4 py-2 text-xs font-semibold uppercase text-muted-foreground">
            <span>Name</span>
            <span>Chest</span>
            <span>Team</span>
            <span>Programs</span>
          </div>
          <div className="divide-y">
            {records.length === 0 ? (
              <div className="px-4 py-6 text-center text-sm text-muted-foreground">No students found.</div>
            ) : (
              records.map(record => (
                <div key={record.chestNumber} className="grid grid-cols-4 gap-4 px-4 py-3 text-sm">
                  <span className="font-medium">{record.studentName}</span>
                  <span>{record.chestNumber}</span>
                  <span>{record.teamName}</span>
                  <span className="text-muted-foreground">
                    {record.registeredPrograms.length ? record.registeredPrograms.join(', ') : '—'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

