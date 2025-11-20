'use client'

import { useState, useEffect } from 'react'
import { getTeamStudents, addTeamStudent, updateTeamStudent, deleteTeamStudent } from '@/app/actions/team-students'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Pencil, Trash2, Plus } from 'lucide-react'

export function TeamStudentList({ teamName }: { teamName: string }) {
  const [students, setStudents] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingStudent, setEditingStudent] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: '',
    chestNumber: ''
  })
  const [error, setError] = useState('')
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  useEffect(() => {
    loadStudents()
  }, [teamName])

  const loadStudents = async () => {
    const data = await getTeamStudents(teamName)
    setStudents(data)
    setLoading(false)
  }

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const result = editingStudent
      ? await updateTeamStudent(editingStudent.id, formData, teamName)
      : await addTeamStudent({ ...formData, team: teamName })

    if (result.success) {
      showToast(editingStudent ? 'Student updated successfully!' : 'Student added successfully!', 'success')
      setDialogOpen(false)
      setEditingStudent(null)
      resetForm()
      loadStudents()
    } else {
      setError(result.error || 'Failed to save student')
      showToast(result.error || 'Failed to save student', 'error')
    }
  }

  const handleEdit = (student: any) => {
    setEditingStudent(student)
    setFormData({
      name: student.name,
      chestNumber: student.chestNumber
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this student?')) {
      const result = await deleteTeamStudent(id, teamName)
      if (result.success) {
        loadStudents()
        showToast('Student deleted successfully!', 'success')
      } else {
        setError(result.error || 'Failed to delete student')
        showToast(result.error || 'Failed to delete student', 'error')
      }
    }
  }

  const resetForm = () => {
    setFormData({ name: '', chestNumber: '' })
    setError('')
  }

  return (
    <div className="relative space-y-6">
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

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/70 bg-white p-4 shadow-sm md:flex-row md:items-center">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Student Registration</h2>
          <p className="text-sm text-muted-foreground">Manage your team roster and keep chest numbers up to date.</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setEditingStudent(null)
            resetForm()
          }
        }}>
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
                {editingStudent ? 'Update student details' : 'Register a new student for your team'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="name">Student Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="chestNumber">Chest Number</Label>
                  <Input
                    id="chestNumber"
                    value={formData.chestNumber}
                    onChange={(e) => setFormData({ ...formData, chestNumber: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Team Name</Label>
                  <Input value={teamName} disabled />
                </div>
                {error && (
                  <div className="text-red-600 text-sm">{error}</div>
                )}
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

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="space-y-4">
          {students.length === 0 ? (
            <Card className="border border-dashed border-slate-200 bg-gradient-to-r from-slate-50 to-white">
              <CardContent className="py-8 text-center text-slate-500">
                No students registered yet. Add your first student!
              </CardContent>
            </Card>
          ) : (
            <Card className="border border-white/80 shadow-sm">
              <CardContent className="p-0">
                <div className="overflow-hidden rounded-2xl border border-slate-100">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Chest Number</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {students.map((student) => (
                        <tr key={student.id} className="hover:bg-slate-50/50">
                          <td className="px-4 py-3 font-medium text-slate-900">{student.name}</td>
                          <td className="px-4 py-3 text-slate-600">{student.chestNumber}</td>
                          <td className="px-4 py-3">
                            <div className="flex justify-end gap-2">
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
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

