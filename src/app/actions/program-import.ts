'use server'

import { getPrograms, savePrograms } from '@/utils/data'

type ImportMode = 'merge' | 'replace'

const REQUIRED_HEADERS = ['programname', 'section', 'category', 'candidatelimit', 'stageornonstage']
const DEFAULT_GRADES = ['No Grade', 'A Grade', 'B Grade', 'C Grade']
const VALID_SECTIONS = ['single', 'group', 'general']
const VALID_STAGE_VALUES = ['stage', 'non-stage', 'nonstage']

export async function importProgramsFromCsv(formData: FormData) {
  const mode = (formData.get('mode') as ImportMode) || 'merge'
  const file = formData.get('file') as File | null

  if (!file) {
    return { success: false, error: 'Please upload a CSV file.' }
  }

  const csvContent = (await file.text()).trim()
  if (!csvContent) {
    return { success: false, error: 'Uploaded CSV file is empty.' }
  }

  const lines = csvContent.split(/\r?\n/).filter(Boolean)
  if (!lines.length) {
    return { success: false, error: 'No rows found in the CSV file.' }
  }

  const headerLine = lines.shift()!
  const headers = headerLine.split(',').map(header => header.trim().toLowerCase())

  const missingHeaders = REQUIRED_HEADERS.filter(field => !headers.includes(field))
  if (missingHeaders.length) {
    return { success: false, error: `Missing headers: ${missingHeaders.join(', ')}` }
  }

  const headerIndex = (name: string) => headers.indexOf(name)

  const parsedPrograms: any[] = []
  const errors: string[] = []

  lines.forEach((line, index) => {
    const rowNumber = index + 2 // account for header line
    const parts = line.split(',').map(part => part.trim())
    if (parts.length !== headers.length) {
      errors.push(`Row ${rowNumber}: Column count does not match header`)
      return
    }

    const programName = parts[headerIndex('programname')]
    const section = parts[headerIndex('section')].toLowerCase()
    const category = parts[headerIndex('category')]
    const candidateLimitRaw = parts[headerIndex('candidatelimit')]
    const stageOrNonStage = parts[headerIndex('stageornonstage')].toLowerCase()

    if (!programName) {
      errors.push(`Row ${rowNumber}: Program name is required`)
      return
    }

    if (!VALID_SECTIONS.includes(section)) {
      errors.push(`Row ${rowNumber}: Invalid section "${section}"`)
      return
    }

    if (!VALID_STAGE_VALUES.includes(stageOrNonStage)) {
      errors.push(`Row ${rowNumber}: Invalid stage value "${stageOrNonStage}"`)
      return
    }

    const candidateLimit = candidateLimitRaw ? Number(candidateLimitRaw) : undefined
    if (candidateLimitRaw && Number.isNaN(candidateLimit)) {
      errors.push(`Row ${rowNumber}: Candidate limit must be a number`)
      return
    }

    parsedPrograms.push({
      programName,
      section,
      category,
      candidateLimit,
      stageOrNonStage: stageOrNonStage === 'nonstage' ? 'non-stage' : stageOrNonStage,
      defaultGradeOptions: DEFAULT_GRADES
    })
  })

  if (!parsedPrograms.length) {
    return { success: false, error: 'No valid program rows were found.', details: errors }
  }

  const existingPrograms = mode === 'merge' ? await getPrograms() : []
  const programMap = new Map<string, any>()

  existingPrograms.forEach(program => {
    programMap.set(program.programName.toLowerCase(), program)
  })

  parsedPrograms.forEach(program => {
    const key = program.programName.toLowerCase()
    if (programMap.has(key) && mode === 'merge') {
      const existing = programMap.get(key)
      programMap.set(key, { ...existing, ...program, id: existing.id })
    } else {
      programMap.set(key, { ...program, id: Date.now().toString() + Math.random().toString(36).slice(2, 7) })
    }
  })

  const resultPrograms = Array.from(programMap.values())
  await savePrograms(resultPrograms)

  return {
    success: true,
    imported: parsedPrograms.length,
    total: resultPrograms.length,
    errors
  }
}

