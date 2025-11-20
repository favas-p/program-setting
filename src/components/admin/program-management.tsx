'use client'

import { useState, useEffect } from 'react'
import { getPrograms, addProgram, updateProgram, deleteProgram } from '@/app/actions/programs'
import { getRegisteredStudentsForProgram } from '@/app/actions/program-registration'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Pencil, Trash2, Plus, Layers } from 'lucide-react'

export function ProgramManagement() {
  const [programs, setPrograms] = useState<any[]>([])
  const [registrationCounts, setRegistrationCounts] = useState<Record<string, number>>({})
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingProgram, setEditingProgram] = useState<any>(null)
  const [formData, setFormData] = useState({
    programName: '',
    section: 'single',
    category: '',
    stageOrNonStage: 'stage',
    defaultGradeOptions: ['No Grade', 'A Grade', 'B Grade', 'C Grade'],
    candidateLimit: ''
  })

  useEffect(() => {
    loadPrograms()
  }, [])

  const loadPrograms = async () => {
    const data = await getPrograms()
    setPrograms(data)
    
    // Load registration counts
    const counts: Record<string, number> = {}
    for (const program of data) {
      const registrations = await getRegisteredStudentsForProgram(program.programName)
      counts[program.id] = registrations.length
    }
    setRegistrationCounts(counts)
    
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const submitData = {
      ...formData,
      candidateLimit: formData.candidateLimit ? parseInt(formData.candidateLimit) : undefined
    }
    if (editingProgram) {
      await updateProgram(editingProgram.id, submitData)
    } else {
      await addProgram(submitData)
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
      defaultGradeOptions: program.defaultGradeOptions || ['No Grade', 'A Grade', 'B Grade', 'C Grade'],
      candidateLimit: program.candidateLimit?.toString() || ''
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
      defaultGradeOptions: ['No Grade', 'A Grade', 'B Grade', 'C Grade'],
      candidateLimit: ''
    })
  }

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-900 to-purple-900 p-6 text-white shadow-lg">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-sm uppercase tracking-widest text-white/70">Control Center</p>
            <h1 className="text-3xl font-bold">Program Management</h1>
            <p className="mt-2 text-white/80">
              Create, edit, and manage all programs for the arts fest.
            </p>
          </div>
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                onClick={() => { setEditingProgram(null); resetForm(); }}
                className="self-start bg-white/20 text-white hover:bg-white/30"
              >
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
                <div>
                  <Label htmlFor="candidateLimit">Candidate Limit (per team)</Label>
                  <Input
                    id="candidateLimit"
                    type="number"
                    value={formData.candidateLimit}
                    onChange={(e) => setFormData({ ...formData, candidateLimit: e.target.value })}
                    placeholder="Leave empty for no limit"
                    min="1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Maximum number of students a team can register for this program</p>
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

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-slate-500">Loading programs...</p>
        </div>
      ) : (
        <div>
          <div className="mb-4 flex items-center gap-2 text-sm uppercase tracking-widest text-slate-500">
            <Layers className="h-4 w-4" />
            All Programs
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {programs.map((program) => (
              <Card key={program.id} className="group rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">{program.programName}</CardTitle>
                  <CardDescription>
                    {program.section} {program.category && `- ${program.category}`}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4 rounded-lg bg-slate-50 p-3">
                    <p className="text-sm font-semibold text-slate-700">
                      Registered: <span className="text-indigo-600">{registrationCounts[program.id] || 0}</span>
                      {program.candidateLimit && <span className="text-slate-400"> / {program.candidateLimit}</span>}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(program)}
                      className="flex-1"
                    >
                      <Pencil className="w-4 h-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(program.id)}
                      className="flex-1"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

