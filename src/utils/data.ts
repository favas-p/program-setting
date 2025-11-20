import { promises as fs } from 'fs';
import path from 'path';

const dataDir = path.join(process.cwd(), 'src', 'data');

async function readJsonFile<T>(filename: string): Promise<T> {
  const filePath = path.join(dataDir, filename);
  try {
    const fileContents = await fs.readFile(filePath, 'utf8');
    return JSON.parse(fileContents) as T;
  } catch (error) {
    console.error(`Error reading ${filename}:`, error);
    return [] as T;
  }
}

async function writeJsonFile<T>(filename: string, data: T): Promise<void> {
  const filePath = path.join(dataDir, filename);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}

// Programs
export async function getPrograms() {
  return readJsonFile<any[]>('programs.json');
}

export async function savePrograms(programs: any[]) {
  return writeJsonFile('programs.json', programs);
}

// Students
export async function getStudents() {
  return readJsonFile<any[]>('students.json');
}

export async function saveStudents(students: any[]) {
  return writeJsonFile('students.json', students);
}

// Jury
export async function getJury() {
  return readJsonFile<any[]>('jury.json');
}

export async function saveJury(jury: any[]) {
  return writeJsonFile('jury.json', jury);
}

// Jury Assigned
export async function getJuryAssigned() {
  return readJsonFile<any[]>('juryAssigned.json');
}

export async function saveJuryAssigned(assignments: any[]) {
  return writeJsonFile('juryAssigned.json', assignments);
}

// Results
export async function getResults() {
  return readJsonFile<any[]>('results.json');
}

export async function saveResults(results: any[]) {
  return writeJsonFile('results.json', results);
}

// Teams
export async function getTeams() {
  return readJsonFile<any[]>('teams.json');
}

export async function saveTeams(teams: any[]) {
  return writeJsonFile('teams.json', teams);
}

// Registration Schedule
export async function getRegistrationSchedule() {
  return readJsonFile<any>('registrationSchedule.json');
}

export async function saveRegistrationSchedule(schedule: any) {
  return writeJsonFile('registrationSchedule.json', schedule);
}

// Program Registrations
export async function getProgramRegistrations() {
  return readJsonFile<any[]>('programRegistrations.json');
}

export async function saveProgramRegistrations(registrations: any[]) {
  return writeJsonFile('programRegistrations.json', registrations);
}

// Replacement Requests
export async function getReplacementRequests() {
  return readJsonFile<any[]>('replacementRequests.json');
}

export async function saveReplacementRequests(requests: any[]) {
  return writeJsonFile('replacementRequests.json', requests);
}

// Config
export async function getConfig() {
  return readJsonFile<any>('config.json');
}

