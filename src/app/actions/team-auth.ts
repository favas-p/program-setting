'use server'

import { getTeams, saveTeams } from '@/utils/data'
import { cookies } from 'next/headers'

export async function teamLogin(teamName: string, password: string) {
  const teams = await getTeams()
  const team = teams.find(t => t.name === teamName && t.password === password)
  if (team) {
    const cookieStore = await cookies()
    cookieStore.set('team_session', team.id || teamName, { httpOnly: true, maxAge: 60 * 60 * 24 })
    return { success: true, team }
  }
  return { success: false, error: 'Invalid credentials' }
}

export async function checkTeamSession() {
  const cookieStore = await cookies()
  const session = cookieStore.get('team_session')
  if (!session) {
    return { authenticated: false, team: null }
  }
  
  const teams = await getTeams()
  const team = teams.find(t => t.id === session.value || t.name === session.value)
  return { authenticated: !!team, team: team || null }
}

export async function teamLogout() {
  const cookieStore = await cookies()
  cookieStore.delete('team_session')
  return { success: true }
}

