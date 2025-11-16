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
import { Pencil, Trash2, Plus, Search } from 'lucide-react'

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
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Student Management</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingStudent(null); resetForm(); }}>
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

      <div className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Search by name, chest number, or team..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudents.map((student) => (
            <Card key={student.id}>
              <CardHeader>
                <CardTitle>{student.name}</CardTitle>
                <CardDescription>
                  Team: {teams.find(t => t.id === student.team)?.name || student.team}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 mb-4">Chest: {student.chestNumber}</p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(student)}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(student.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

