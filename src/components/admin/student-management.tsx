'use client'

import { useState, useEffect } from 'react'
import { getStudents, addStudent, updateStudent, deleteStudent, generateChestNumber } from '@/app/actions/students'
import { getTeams } from '@/app/actions/teams'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Pencil, Trash2, Plus, Search, Users2 } from 'lucide-react'

export function StudentManagement() {
  const [students, setStudents] = useState<any[]>([])
  const [teams, setTeams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    team: '',
    chestNumber: ''
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [studentsData, teamsData] = await Promise.all([
      getStudents(),
      getTeams()
    ])
    setStudents(studentsData)
    setTeams(teamsData)
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingStudent) {
      await updateStudent(editingStudent.id, formData)
    } else {
      if (!formData.chestNumber && formData.team) {
        formData.chestNumber = await generateChestNumber(formData.team)
      }
      await addStudent(formData)
    }
    setDialogOpen(false)
    setEditingStudent(null)
    resetForm()
    loadData()
  }

  const handleEdit = (student: any) => {
    setEditingStudent(student)
    setFormData({
      name: student.name || '',
      team: student.team || '',
      chestNumber: student.chestNumber || ''
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this student?')) {
      await deleteStudent(id)
      loadData()
    }
  }

  const handleAutoGenerate = async () => {
    if (formData.team) {
      const chestNum = await generateChestNumber(formData.team)
      setFormData({ ...formData, chestNumber: chestNum })
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      team: '',
      chestNumber: ''
    })
  }

  const filteredStudents = students.filter(s =>
    s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.chestNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.team?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-900 to-purple-900 p-6 text-white shadow-lg">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-sm uppercase tracking-widest text-white/70">Control Center</p>
            <h1 className="text-3xl font-bold">Student Management</h1>
            <p className="mt-2 text-white/80">
              Manage student roster, teams, and chest numbers.
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => { setEditingStudent(null); resetForm(); }}
                className="self-start bg-white/20 text-white hover:bg-white/30"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
            </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingStudent ? 'Edit Student' : 'Add Student'}</DialogTitle>
              <DialogDescription>
                {editingStudent ? 'Update student details' : 'Add a new student'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="team">Team</Label>
                  <Select
                    value={formData.team}
                    onValueChange={(value) => setFormData({ ...formData, team: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select team" />
                    </SelectTrigger>
                    <SelectContent>
                      {teams.map((team) => (
                        <SelectItem key={team.id} value={team.id}>
                          {team.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="chestNumber">Chest Number</Label>
                  <div className="flex gap-2">
                    <Input
                      id="chestNumber"
                      value={formData.chestNumber}
                      onChange={(e) => setFormData({ ...formData, chestNumber: e.target.value })}
                    />
                    {!editingStudent && (
                      <Button type="button" variant="outline" onClick={handleAutoGenerate}>
                        Auto
                      </Button>
                    )}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search by name, chest number, or team..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 rounded-xl border-slate-200"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-slate-500">Loading students...</p>
        </div>
      ) : (
        <div>
          <div className="mb-4 flex items-center gap-2 text-sm uppercase tracking-widest text-slate-500">
            <Users2 className="h-4 w-4" />
            All Students ({filteredStudents.length})
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredStudents.map((student) => {
              const teamName = teams.find(t => t.id === student.team)?.name || student.team
              return (
                <Card key={student.id} className="group rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg">{student.name}</CardTitle>
                    <CardDescription>
                      Team: <span className="font-semibold">{teamName}</span>
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4 rounded-lg bg-slate-50 p-3">
                      <p className="text-sm font-semibold text-slate-700">
                        Chest Number: <span className="text-indigo-600">{student.chestNumber}</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(student)}
                        className="flex-1"
                      >
                        <Pencil className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(student.id)}
                        className="flex-1"
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

