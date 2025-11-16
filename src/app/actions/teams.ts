'use server'

import { getTeams as getTeamsData } from '@/utils/data'

export async function getTeams() {
  return getTeamsData()
}

