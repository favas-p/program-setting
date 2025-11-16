'use server'

import { getResults as getResultsData, saveResults } from '@/utils/data'
import { calculateScore } from '@/utils/scoring'

export async function getResults() {
  return getResultsData()
}

export async function addResult(result: any) {
  const results = await getResultsData()
  const score = calculateScore(
    result.section,
    result.category || '',
    result.position,
    result.grade || 'No Grade'
  )
  const newResult = {
    id: Date.now().toString(),
    ...result,
    score,
    status: result.status || 'pending',
    createdAt: new Date().toISOString()
  }
  results.push(newResult)
  await saveResults(results)
  return { success: true, result: newResult }
}

export async function updateResult(id: string, result: any) {
  const results = await getResultsData()
  const index = results.findIndex(r => r.id === id)
  if (index === -1) return { success: false, error: 'Result not found' }
  
  const score = calculateScore(
    result.section,
    result.category || '',
    result.position,
    result.grade || 'No Grade'
  )
  
  results[index] = { ...results[index], ...result, score, id }
  await saveResults(results)
  return { success: true, result: results[index] }
}

export async function approveResult(id: string) {
  const results = await getResultsData()
  const index = results.findIndex(r => r.id === id)
  if (index === -1) return { success: false, error: 'Result not found' }
  results[index].status = 'approved'
  await saveResults(results)
  return { success: true }
}

export async function rejectResult(id: string) {
  const results = await getResultsData()
  const index = results.findIndex(r => r.id === id)
  if (index === -1) return { success: false, error: 'Result not found' }
  results[index].status = 'rejected'
  await saveResults(results)
  return { success: true }
}

export async function deleteResult(id: string) {
  const results = await getResultsData()
  const filtered = results.filter(r => r.id !== id)
  await saveResults(filtered)
  return { success: true }
}

