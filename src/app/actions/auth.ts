'use server'

import { getConfig } from '@/utils/data'
import { getJury } from '@/app/actions/jury'
import { cookies } from 'next/headers'

export async function adminLogin(username: string, password: string) {
  const config = await getConfig()
  if (config.admin.username === username && config.admin.password === password) {
    const cookieStore = await cookies()
    cookieStore.set('admin_session', 'authenticated', { httpOnly: true, maxAge: 60 * 60 * 24 })
    return { success: true }
  }
  return { success: false, error: 'Invalid credentials' }
}

export async function juryLogin(juryName: string, password: string) {
  const juryList = await getJury()
  const jury = juryList.find(j => j.juryName === juryName && j.password === password)
  if (jury) {
    const cookieStore = await cookies()
    cookieStore.set('jury_session', jury.id || juryName, { httpOnly: true, maxAge: 60 * 60 * 24 })
    return { success: true, jury }
  }
  return { success: false, error: 'Invalid credentials' }
}

export async function logout() {
  const cookieStore = await cookies()
  cookieStore.delete('admin_session')
  cookieStore.delete('jury_session')
  return { success: true }
}

export async function checkAdminSession() {
  const cookieStore = await cookies()
  const session = cookieStore.get('admin_session')
  return { authenticated: !!session }
}

export async function checkJurySession() {
  const cookieStore = await cookies()
  const session = cookieStore.get('jury_session')
  return { authenticated: !!session, juryId: session?.value }
}

