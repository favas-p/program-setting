'use client'

import { useState, useEffect } from 'react'
import { getAllTeams, addTeam, updateTeam, resetTeamPassword, deleteTeam } from '@/app/actions/team-management'
import { getTeamStudents } from '@/app/actions/team-students'
import { getProgramRegistrationsForTeam } from '@/app/actions/program-registration'
import { getSchedule, setSchedule } from '@/app/actions/registration-schedule'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Pencil, Trash2, Plus, Key, Users, Calendar } from 'lucide-react'

type TabValue = 'teams' | 'schedule' | 'team-details'

export function TeamPortalControl({ defaultTab = 'teams', title = 'Team Portal Control' }: { defaultTab?: TabValue; title?: string }) {
  const [teams, setTeams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingTeam, setEditingTeam] = useState<any>(null)
  const [selectedTeam, setSelectedTeam] = useState<any>(null)
  const [teamStudents, setTeamStudents] = useState<any[]>([])
  const [teamRegistrations, setTeamRegistrations] = useState<any[]>([])
  const [formData, setFormData] = useState({
    name: '',
    password: '',
    leaderName: '',
    color: '#3B82F6'
  })
  const [schedule, setScheduleData] = useState({
    startDateTime: '',
    endDateTime: ''
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [activeTab, setActiveTab] = useState<TabValue>(defaultTab)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    const [teamsData, scheduleData] = await Promise.all([
      getAllTeams(),
      getSchedule()
    ])
    setTeams(teamsData)
    setScheduleData({
      startDateTime: scheduleData.startDateTime || '',
      endDateTime: scheduleData.endDateTime || ''
    })
    setLoading(false)
  }

  const loadTeamDetails = async (team: any) => {
    const [students, registrations] = await Promise.all([
      getTeamStudents(team.name),
      getProgramRegistrationsForTeam(team.name)
    ])
    setTeamStudents(students)
    setTeamRegistrations(registrations)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    const result = editingTeam
      ? await updateTeam(editingTeam.id, formData)
      : await addTeam(formData)

    if (result.success) {
      setSuccess(editingTeam ? 'Team updated successfully!' : 'Team added successfully!')
      setDialogOpen(false)
      setEditingTeam(null)
      resetForm()
      loadData()
      setTimeout(() => setSuccess(''), 3000)
    } else {
      setError(result.error || 'Failed to save team')
    }
  }

  const handleResetPassword = async (id: string) => {
    const newPassword = prompt('Enter new password:')
    if (newPassword) {
      const result = await resetTeamPassword(id, newPassword)
      if (result.success) {
        setSuccess('Password reset successfully!')
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(result.error || 'Failed to reset password')
      }
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this team?')) {
      const result = await deleteTeam(id)
      if (result.success) {
        loadData()
        setSuccess('Team deleted successfully!')
        setTimeout(() => setSuccess(''), 3000)
      } else {
        setError(result.error || 'Failed to delete team')
      }
    }
  }

  const handleEdit = (team: any) => {
    setEditingTeam(team)
    setFormData({
      name: team.name,
      password: '',
      leaderName: team.leaderName,
      color: team.color || '#3B82F6'
    })
    setDialogOpen(true)
  }

  const handleViewTeam = async (team: any) => {
    setSelectedTeam(team)
    await loadTeamDetails(team)
    setActiveTab('team-details')
  }

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    try {
      await setSchedule(schedule.startDateTime, schedule.endDateTime)
      setSuccess('Registration schedule updated successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError('Failed to update schedule')
    }
  }

  const resetForm = () => {
    setFormData({ name: '', password: '', leaderName: '', color: '#3B82F6' })
    setError('')
  }

  if (loading) {
    return <p>Loading...</p>
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        {title && <h2 className="text-2xl font-bold">{title}</h2>}
        <Dialog open={dialogOpen} onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) {
            setEditingTeam(null)
            resetForm()
          }
        }}>
          <DialogTrigger asChild>
            <Button onClick={() => { setEditingTeam(null); resetForm(); }}>
              <Plus className="w-4 h-4 mr-2" />
              Add Team
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingTeam ? 'Edit Team' : 'Add Team'}</DialogTitle>
              <DialogDescription>
                {editingTeam ? 'Update team details' : 'Create a new team'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="name">Team Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="password">Password {editingTeam && '(leave empty to keep current)'}</Label>
                  <Input
                    id="password"
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required={!editingTeam}
                  />
                </div>
                <div>
                  <Label htmlFor="leaderName">Leader Name</Label>
                  <Input
                    id="leaderName"
                    value={formData.leaderName}
                    onChange={(e) => setFormData({ ...formData, leaderName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="color">Team Color</Label>
                  <Input
                    id="color"
                    type="color"
                    value={formData.color}
                    onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  />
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

      {success && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
          {success}
        </div>
      )}

      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as TabValue)} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="teams">Teams</TabsTrigger>
          <TabsTrigger value="schedule">Registration Schedule</TabsTrigger>
          <TabsTrigger value="team-details">Team Details</TabsTrigger>
        </TabsList>

        <TabsContent value="teams" className="mt-6">
          <div className="space-y-4">
            {teams.map((team) => (
              <Card key={team.id}>
                <CardHeader>
                  <CardTitle style={{ color: team.color }}>{team.name}</CardTitle>
                  <CardDescription>Leader: {team.leaderName}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(team)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleResetPassword(team.id)}
                    >
                      <Key className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewTeam(team)}
                    >
                      <Users className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(team.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="schedule" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Set Registration Window</CardTitle>
              <CardDescription>Control when team leaders can register students for programs</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleScheduleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="startDateTime">Start Date & Time</Label>
                  <Input
                    id="startDateTime"
                    type="datetime-local"
                    value={schedule.startDateTime}
                    onChange={(e) => setScheduleData({ ...schedule, startDateTime: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="endDateTime">End Date & Time</Label>
                  <Input
                    id="endDateTime"
                    type="datetime-local"
                    value={schedule.endDateTime}
                    onChange={(e) => setScheduleData({ ...schedule, endDateTime: e.target.value })}
                    required
                  />
                </div>
                <Button type="submit">Save Schedule</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team-details" className="mt-6">
          {selectedTeam ? (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle style={{ color: selectedTeam.color }}>{selectedTeam.name}</CardTitle>
                  <CardDescription>Leader: {selectedTeam.leaderName}</CardDescription>
                </CardHeader>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Registered Students</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b bg-gray-50">
                          <th className="p-3 text-left">Name</th>
                          <th className="p-3 text-left">Chest Number</th>
                        </tr>
                      </thead>
                      <tbody>
                        {teamStudents.map((student) => (
                          <tr key={student.id} className="border-b">
                            <td className="p-3">{student.name}</td>
                            <td className="p-3">{student.chestNumber}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Program Registrations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="border-b bg-gray-50">
                          <th className="p-3 text-left">Program</th>
                          <th className="p-3 text-left">Student Chest</th>
                          <th className="p-3 text-left">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody>
                        {teamRegistrations.map((reg) => (
                          <tr key={reg.id} className="border-b">
                            <td className="p-3">{reg.programName}</td>
                            <td className="p-3">{reg.studentChest}</td>
                            <td className="p-3">{new Date(reg.timestamp).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-gray-500">
                Select a team from the Teams tab to view details
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}

