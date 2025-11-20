'use server'

import { getStudents, saveStudents } from '@/utils/data'

export async function getTeamStudents(teamName: string) {
  const students = await getStudents()
  return students.filter(s => s.team === teamName)
}

export async function addTeamStudent(student: { name: string; chestNumber: string; team: string }) {
  const students = await getStudents()
  
  // Check for duplicate chest number
  const duplicateChest = students.find(s => s.chestNumber === student.chestNumber)
  if (duplicateChest) {
    return { success: false, error: 'Chest number already exists' }
  }
  
  // Check for duplicate name in same team
  const duplicateName = students.find(s => s.name === student.name && s.team === student.team)
  if (duplicateName) {
    return { success: false, error: 'Student name already exists in this team' }
  }
  
  const newStudent = {
    id: Date.now().toString(),
    ...student,
    createdAt: new Date().toISOString()
  }
  students.push(newStudent)
  await saveStudents(students)
  return { success: true, student: newStudent }
}

export async function updateTeamStudent(id: string, student: any, teamName: string) {
  const students = await getStudents()
  const index = students.findIndex(s => s.id === id && s.team === teamName)
  if (index === -1) return { success: false, error: 'Student not found or not in your team' }
  
  // Check for duplicate chest number (excluding current student)
  const duplicateChest = students.find(s => s.chestNumber === student.chestNumber && s.id !== id)
  if (duplicateChest) {
    return { success: false, error: 'Chest number already exists' }
  }
  
  // Check for duplicate name in same team (excluding current student)
  const duplicateName = students.find(s => s.name === student.name && s.team === teamName && s.id !== id)
  if (duplicateName) {
    return { success: false, error: 'Student name already exists in this team' }
  }
  
  students[index] = { ...students[index], ...student, id, team: teamName }
  await saveStudents(students)
  return { success: true, student: students[index] }
}

export async function deleteTeamStudent(id: string, teamName: string) {
  const students = await getStudents()
  const student = students.find(s => s.id === id && s.team === teamName)
  if (!student) return { success: false, error: 'Student not found or not in your team' }
  
  const filtered = students.filter(s => s.id !== id)
  await saveStudents(filtered)
  return { success: true }
}

