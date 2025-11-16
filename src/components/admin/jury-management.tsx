'use client'

import { useState, useEffect } from 'react'
import { getJury, addJury, updateJury, deleteJury } from '@/app/actions/jury'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Pencil, Trash2, Plus } from 'lucide-react'

export function JuryManagement() {
  const [juryList, setJuryList] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingJury, setEditingJury] = useState<any>(null)
  const [formData, setFormData] = useState({
    juryName: '',
    password: ''
  })

  useEffect(() => {
    loadJury()
  }, [])

  const loadJury = async () => {
    const data = await getJury()
    setJuryList(data)
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingJury) {
      await updateJury(editingJury.id, formData)
    } else {
      await addJury(formData)
    }
    setDialogOpen(false)
    setEditingJury(null)
    resetForm()
    loadJury()
  }

  const handleEdit = (jury: any) => {
    setEditingJury(jury)
    setFormData({
      juryName: jury.juryName || '',
      password: ''
    })
    setDialogOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this jury?')) {
      await deleteJury(id)
      loadJury()
    }
  }

  const resetForm = () => {
    setFormData({
      juryName: '',
      password: ''
    })
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Jury Management</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingJury(null); resetForm(); }}>
              <Plus className="w-4 h-4 mr-2" />
              Add Jury
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingJury ? 'Edit Jury' : 'Add Jury'}</DialogTitle>
              <DialogDescription>
                {editingJury ? 'Update jury details' : 'Create a new jury member'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="juryName">Jury Name</Label>
                  <Input
                    id="juryName"
                    value={formData.juryName}
                    onChange={(e) => setFormData({ ...formData, juryName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required={!editingJury}
                    placeholder={editingJury ? 'Leave blank to keep current password' : ''}
                  />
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
          {juryList.map((jury) => (
            <Card key={jury.id}>
              <CardHeader>
                <CardTitle>{jury.juryName}</CardTitle>
                <CardDescription>
                  Assigned Programs: {jury.assignedPrograms?.length || 0}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(jury)}
                  >
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(jury.id)}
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

