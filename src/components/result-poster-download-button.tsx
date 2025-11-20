'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'
import { generatePoster } from './result-poster-canvas'

interface Result {
  id: string
  programName: string
  section: string
  category?: string
  position: number
  students?: string[]
  studentName?: string
  chestNumber?: string
  score: number
  grade?: string
  team?: string
}

interface Team {
  id: string
  name: string
}

interface ResultPosterDownloadButtonProps {
  programName: string
  section: string
  category?: string
  results: {
    first?: Result
    second?: Result
    third?: Result
  }
  teams?: Team[]
}

export function ResultPosterDownloadButton({
  programName,
  section,
  category,
  results,
  teams = []
}: ResultPosterDownloadButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false)

  const handleDownload = async () => {
    if (isGenerating) return

    setIsGenerating(true)
    try {
      const dataUrl = await generatePoster({
        programName,
        section,
        category,
        first: results.first,
        second: results.second,
        third: results.third,
        teams
      })

      const fileSafeProgramName = programName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '')

      const link = document.createElement('a')
      link.download = `${fileSafeProgramName || 'program-result'}-poster.png`
      link.href = dataUrl
      link.click()
    } catch (error) {
      console.error('Failed to generate poster', error)
      alert('Failed to generate poster. Please try again.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Button
      variant="default"
      className="mt-4"
      onClick={handleDownload}
      disabled={isGenerating}
    >
      <Download className="mr-2 h-4 w-4" />
      {isGenerating ? 'Generating Poster...' : 'Download Poster'}
    </Button>
  )
}

