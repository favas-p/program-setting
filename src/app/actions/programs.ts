'use server'

import { getPrograms as getProgramsData, savePrograms } from '@/utils/data'

export async function getPrograms() {
  return getProgramsData()
}

export async function addProgram(program: any) {
  const programs = await getProgramsData()
  const newProgram = {
    id: Date.now().toString(),
    ...program,
    createdAt: new Date().toISOString()
  }
  programs.push(newProgram)
  await savePrograms(programs)
  return { success: true, program: newProgram }
}

export async function updateProgram(id: string, program: any) {
  const programs = await getProgramsData()
  const index = programs.findIndex(p => p.id === id)
  if (index === -1) return { success: false, error: 'Program not found' }
  programs[index] = { ...programs[index], ...program, id }
  await savePrograms(programs)
  return { success: true, program: programs[index] }
}

export async function deleteProgram(id: string) {
  const programs = await getProgramsData()
  const filtered = programs.filter(p => p.id !== id)
  await savePrograms(filtered)
  return { success: true }
}

