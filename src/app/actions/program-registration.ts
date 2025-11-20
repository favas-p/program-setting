'use server'

import { getProgramRegistrations, saveProgramRegistrations, getRegistrationSchedule } from '@/utils/data'
import { getPrograms } from '@/utils/data'

export async function isRegistrationOpen() {
  const schedule = await getRegistrationSchedule()
  if (!schedule.startDateTime || !schedule.endDateTime) {
    return false
  }
  
  const now = new Date()
  const start = new Date(schedule.startDateTime)
  const end = new Date(schedule.endDateTime)
  
  return now >= start && now <= end
}

export async function registerStudentForProgram(
  programName: string,
  studentChest: string,
  team: string
) {
  // Check if registration is open
  const isOpen = await isRegistrationOpen()
  if (!isOpen) {
    return { success: false, error: 'Registration is closed by admin' }
  }
  
  // Check candidate limit
  const programs = await getPrograms()
  const program = programs.find(p => p.programName === programName)
  if (!program) {
    return { success: false, error: 'Program not found' }
  }
  
  if (program.candidateLimit) {
    const registrations = await getProgramRegistrations()
    const teamRegistrations = registrations.filter(
      r => r.programName === programName && r.team === team
    )
    
    if (teamRegistrations.length >= program.candidateLimit) {
      return { success: false, error: 'Candidate limit reached for this program' }
    }
  }
  
  // Check if already registered
  const registrations = await getProgramRegistrations()
  const existing = registrations.find(
    r => r.programName === programName && r.studentChest === studentChest && r.team === team
  )
  if (existing) {
    return { success: false, error: 'Student already registered for this program' }
  }
  
  const newRegistration = {
    id: Date.now().toString(),
    programName,
    studentChest,
    team,
    timestamp: new Date().toISOString()
  }
  
  registrations.push(newRegistration)
  await saveProgramRegistrations(registrations)
  return { success: true, registration: newRegistration }
}

export async function getProgramRegistrationsForTeam(team: string) {
  const registrations = await getProgramRegistrations()
  return registrations.filter(r => r.team === team)
}

export async function unregisterStudentFromProgram(
  programName: string,
  studentChest: string,
  team: string
) {
  const registrations = await getProgramRegistrations()
  const filtered = registrations.filter(
    r => !(r.programName === programName && r.studentChest === studentChest && r.team === team)
  )
  await saveProgramRegistrations(filtered)
  return { success: true }
}

export async function getRegisteredStudentsForProgram(programName: string) {
  const registrations = await getProgramRegistrations()
  return registrations.filter(r => r.programName === programName)
}

export async function getAllProgramRegistrations() {
  return getProgramRegistrations()
}

