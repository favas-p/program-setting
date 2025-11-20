'use server'

import {
  getReplacementRequests,
  saveReplacementRequests,
  getProgramRegistrations,
  saveProgramRegistrations,
  getStudents
} from '@/utils/data'
import { isRegistrationOpen } from '@/app/actions/program-registration'

type ReplacementStatus = 'pending' | 'approved' | 'rejected'

interface ReplacementRequestInput {
  programName: string
  oldChest: string
  newChest: string
  team: string
  reason: string
}

const formatTimestamp = () => {
  const now = new Date()
  const pad = (num: number) => num.toString().padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(
    now.getSeconds()
  )}`
}

export async function listReplacementRequests() {
  return getReplacementRequests()
}

export async function listTeamReplacementRequests(team: string) {
  const requests = await getReplacementRequests()
  return requests.filter(request => request.team === team)
}

export async function submitReplacementRequest(input: ReplacementRequestInput) {
  const { programName, oldChest, newChest, team, reason } = input

  if (oldChest === newChest) {
    return { success: false, error: 'Please select a different replacement candidate' }
  }

  const registrationOpen = await isRegistrationOpen()
  if (registrationOpen) {
    return { success: false, error: 'Replacement requests are allowed only after registration closes' }
  }

  const [requests, registrations, students] = await Promise.all([
    getReplacementRequests(),
    getProgramRegistrations(),
    getStudents()
  ])

  const registrationRecord = registrations.find(
    entry => entry.programName === programName && entry.studentChest === oldChest && entry.team === team
  )
  if (!registrationRecord) {
    return { success: false, error: 'Original registration not found' }
  }

  const existingRequest = requests.find(
    request => request.programName === programName && request.oldChest === oldChest && request.team === team
  )
  if (existingRequest) {
    return { success: false, error: 'A replacement has already been requested for this candidate' }
  }

  const newStudent = students.find(student => student.chestNumber === newChest && student.team === team)
  if (!newStudent) {
    return { success: false, error: 'Selected replacement student was not found in your team' }
  }

  const alreadyRegistered = registrations.find(
    entry => entry.programName === programName && entry.studentChest === newChest && entry.team === team
  )
  if (alreadyRegistered) {
    return { success: false, error: 'This student is already registered for the selected program' }
  }

  const request = {
    id: Date.now().toString(),
    programName,
    oldChest,
    newChest,
    team,
    reason,
    status: 'pending' as ReplacementStatus,
    timestamp: formatTimestamp()
  }

  requests.push(request)
  await saveReplacementRequests(requests)
  return { success: true, request }
}

export async function updateReplacementRequestStatus(id: string, status: ReplacementStatus, adminName?: string) {
  const requests = await getReplacementRequests()
  const index = requests.findIndex(request => request.id === id)
  if (index === -1) {
    return { success: false, error: 'Request not found' }
  }

  const request = requests[index]

  if (request.status !== 'pending') {
    return { success: false, error: 'Request has already been processed' }
  }

  if (status === 'approved') {
    const registrations = await getProgramRegistrations()
    const registrationIndex = registrations.findIndex(
      entry => entry.programName === request.programName && entry.studentChest === request.oldChest && entry.team === request.team
    )

    if (registrationIndex === -1) {
      return { success: false, error: 'Original registration not found' }
    }

    const duplicate = registrations.find(
      entry => entry.programName === request.programName && entry.studentChest === request.newChest && entry.team === request.team
    )
    if (duplicate) {
      return { success: false, error: 'Replacement student is already registered' }
    }

    const record = registrations[registrationIndex]
    const history = Array.isArray(record.replacementHistory) ? record.replacementHistory : []
    const now = new Date().toISOString()
    const updatedRecord = {
      ...record,
      studentChest: request.newChest,
      replacedAt: now,
      replacementHistory: [
        ...history,
        {
          from: request.oldChest,
          to: request.newChest,
          timestamp: now,
          approvedBy: adminName || 'Admin'
        }
      ]
    }
    registrations[registrationIndex] = updatedRecord
    await saveProgramRegistrations(registrations)
  }

  requests[index] = {
    ...request,
    status,
    resolvedAt: status !== 'pending' ? formatTimestamp() : undefined,
    adminName: adminName || 'Admin'
  }
  await saveReplacementRequests(requests)

  return { success: true, request: requests[index] }
}

