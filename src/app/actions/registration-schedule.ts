'use server'

import { getRegistrationSchedule, saveRegistrationSchedule } from '@/utils/data'

export async function getSchedule() {
  return getRegistrationSchedule()
}

export async function setSchedule(startDateTime: string, endDateTime: string) {
  await saveRegistrationSchedule({
    startDateTime,
    endDateTime
  })
  return { success: true }
}

