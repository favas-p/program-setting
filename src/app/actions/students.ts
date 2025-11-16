'use server'

import { getStudents as getStudentsData, saveStudents } from '@/utils/data'

export async function getStudents() {
  return getStudentsData()
}

export async function addStudent(student: any) {
  const students = await getStudentsData()
  const newStudent = {
    id: Date.now().toString(),
    ...student,
    createdAt: new Date().toISOString()
  }
  students.push(newStudent)
  await saveStudents(students)
  return { success: true, student: newStudent }
}

export async function updateStudent(id: string, student: any) {
  const students = await getStudentsData()
  const index = students.findIndex(s => s.id === id)
  if (index === -1) return { success: false, error: 'Student not found' }
  students[index] = { ...students[index], ...student, id }
  await saveStudents(students)
  return { success: true, student: students[index] }
}

export async function deleteStudent(id: string) {
  const students = await getStudentsData()
  const filtered = students.filter(s => s.id !== id)
  await saveStudents(filtered)
  return { success: true }
}

export async function generateChestNumber(team: string) {
  const students = await getStudentsData()
  const teamStudents = students.filter(s => s.team === team)
  const maxChest = teamStudents.reduce((max, s) => {
    const num = parseInt(s.chestNumber?.replace(/[^0-9]/g, '') || '0')
    return num > max ? num : max
  }, 0)
  return (maxChest + 1).toString().padStart(3, '0')
}

