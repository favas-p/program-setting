'use server'

import { getJury as getJuryData, saveJury, getJuryAssigned as getJuryAssignedData, saveJuryAssigned } from '@/utils/data'

export async function getJury() {
  return getJuryData()
}

export async function getJuryAssigned() {
  return getJuryAssignedData()
}

export async function addJury(jury: any) {
  const juryList = await getJuryData()
  const newJury = {
    id: Date.now().toString(),
    ...jury,
    assignedPrograms: [],
    createdAt: new Date().toISOString()
  }
  juryList.push(newJury)
  await saveJury(juryList)
  return { success: true, jury: newJury }
}

export async function updateJury(id: string, jury: any) {
  const juryList = await getJuryData()
  const index = juryList.findIndex(j => j.id === id)
  if (index === -1) return { success: false, error: 'Jury not found' }
  juryList[index] = { ...juryList[index], ...jury, id }
  await saveJury(juryList)
  return { success: true, jury: juryList[index] }
}

export async function deleteJury(id: string) {
  const juryList = await getJuryData()
  const filtered = juryList.filter(j => j.id !== id)
  await saveJury(filtered)
  return { success: true }
}

export async function assignProgramsToJury(juryId: string, programIds: string[]) {
  const assignments = await getJuryAssigned()
  const existing = assignments.find(a => a.juryId === juryId)
  if (existing) {
    existing.programIds = programIds
  } else {
    assignments.push({ juryId, programIds })
  }
  await saveJuryAssigned(assignments)
  return { success: true }
}

