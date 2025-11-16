'use client'

import { useState, useEffect } from 'react'
import { getPrograms, addProgram, updateProgram, deleteProgram } from '@/app/actions/programs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Pencil, Trash2, Plus } from 'lucide-react'

export function ProgramManagement() {
  const [programs, setPrograms] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProgram, setEditingProgram] = useState<any>(null)
  const [formData, setFormData] = useState({
    programName: '',
    section: 'single',
    category: '',
    stageOrNonStage: 'stage',
    defaultGradeOptions: ['No Grade', 'A Grade', 'B Grade', 'C Grade']
  })

  useEffect(() => {
    loadPrograms()
  }, [])

  const loadPrograms = async () => {
    const data = await getPrograms()
    setPrograms(data)
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingProgram) {
      await updateProgram(editingProgram.id, formData)
    } else {
      await addProgram(formData)
    }
    setDialogOpen(false)
    setEditingProgram(null)
    resetForm()
    loadPrograms()
  }

  const handleEdit = (program: any) => {
    setEditingProgram(program)
    setFormData({
      programName: program.programName || '',
      section: program.section || 'single',
      category: program.category || '',
      stageOrNonStage: program.stageOrNonStage || 'stage',
      defaultGradeOptions: program.defaultGradeOptions || ['No Grade', 'A Grade', 'B Grade', 'C Grade']
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this program?')) {
      await deleteProgram(id)
      loadPrograms()
    }
  }

  const resetForm = () => {
    setFormData({
      programName: '',
      section: 'single',
      category: '',
      stageOrNonStage: 'stage',
      defaultGradeOptions: ['No Grade', 'A Grade', 'B Grade', 'C Grade']
    })
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Program Management</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingProgram(null); resetForm(); }}>
              <Plus className="w-4 h-4 mr-2" />
              Add Program
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingProgram ? 'Edit Program' : 'Add Program'}</DialogTitle>
              <DialogDescription>
                {editingProgram ? 'Update program details' : 'Create a new program'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="programName">Program Name</Label>
                  <Input
                    id="programName"
                    value={formData.programName}
                    onChange={(e) => setFormData({ ...formData, programName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="section">Section</Label>
                  <Select
                    value={formData.section}
                    onValueChange={(value) => setFormData({ ...formData, section: value, category: value !== 'single' ? '' : formData.category })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="single">Single</SelectItem>
                      <SelectItem value="group">Group</SelectItem>
                      <SelectItem value="general">General</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {formData.section === 'single' && (
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={formData.category}
                      onValueChange={(value) => setFormData({ ...formData, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A">A</SelectItem>
                        <SelectItem value="B">B</SelectItem>
                        <SelectItem value="C">C</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div>
                  <Label htmlFor="stageOrNonStage">Stage or Non-Stage</Label>
                  <Select
                    value={formData.stageOrNonStage}
                    onValueChange={(value) => setFormData({ ...formData, stageOrNonStage: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="stage">Stage</SelectItem>
                      <SelectItem value="non-stage">Non-Stage</SelectItem>
                    </SelectContent>
                  </Select>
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

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {programs.map((program) => (
            <Card key={program.id}>
              <CardHeader>
                <CardTitle>{program.programName}</CardTitle>
                <CardDescription>
                  {program.section} {program.category && `- ${program.category}`}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(program)}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(program.id)}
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

