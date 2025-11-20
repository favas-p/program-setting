'use server'

import { getTeams, saveTeams } from '@/utils/data'

export async function getAllTeams() {
  return getTeams()
}

export async function addTeam(team: { name: string; password: string; leaderName: string; color?: string }) {
  const teams = await getTeams()
  const newTeam = {
    id: Date.now().toString(),
    name: team.name,
    password: team.password,
    leaderName: team.leaderName,
    color: team.color || '#3B82F6',
    leaderPhoto: ''
  }
  teams.push(newTeam)
  await saveTeams(teams)
  return { success: true, team: newTeam }
}

export async function updateTeam(id: string, team: any) {
  const teams = await getTeams()
  const index = teams.findIndex(t => t.id === id)
  if (index === -1) return { success: false, error: 'Team not found' }
  teams[index] = { ...teams[index], ...team, id }
  await saveTeams(teams)
  return { success: true, team: teams[index] }
}

export async function resetTeamPassword(id: string, newPassword: string) {
  const teams = await getTeams()
  const index = teams.findIndex(t => t.id === id)
  if (index === -1) return { success: false, error: 'Team not found' }
  teams[index].password = newPassword
  await saveTeams(teams)
  return { success: true }
}

export async function deleteTeam(id: string) {
  const teams = await getTeams()
  const filtered = teams.filter(t => t.id !== id)
  await saveTeams(filtered)
  return { success: true }
}

