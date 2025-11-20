'use client'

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

interface PosterData {
  programName: string
  section: string
  category?: string
  first?: Result
  second?: Result
  third?: Result
  teams?: { id: string; name: string }[]
  backgroundImage?: string // Optional background image path
}

export function generatePoster(data: PosterData): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const canvas = document.createElement('canvas')
      canvas.width = 1080
      canvas.height = 1350
      const ctx = canvas.getContext('2d')
      
      if (!ctx) {
        reject(new Error('Could not get canvas context'))
        return
      }

      // Load background image if provided, otherwise use gradient fallback
      const backgroundImagePath = data.backgroundImage || '/1.jpeg'
      
      const img = new Image()
      img.crossOrigin = 'anonymous'
      
      img.onload = () => {
        // Draw background image - scale to cover entire canvas
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        
        // Continue with the rest of the drawing
        drawPosterContent(ctx, canvas, data)
        
        // Convert to data URL
        const dataUrl = canvas.toDataURL('image/png')
        resolve(dataUrl)
      }
      
      img.onerror = () => {
        // Fallback to gradient if image fails to load
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
        gradient.addColorStop(0, '#fef3c7') // Light yellow
        gradient.addColorStop(0.3, '#fde68a') // Amber
        gradient.addColorStop(0.6, '#fbbf24') // Golden
        gradient.addColorStop(1, '#f59e0b') // Orange
        ctx.fillStyle = gradient
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        
        // Continue with the rest of the drawing
        drawPosterContent(ctx, canvas, data)
        
        // Convert to data URL
        const dataUrl = canvas.toDataURL('image/png')
        resolve(dataUrl)
      }
      
      // Start loading the image
      img.src = backgroundImagePath
    } catch (error) {
      reject(error)
    }
  })
}

function drawPosterContent(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, data: PosterData) {
  // Padding
  const padding = 80
  let yPosition = padding + 100

  // Title Section Program Name and Section
  ctx.fillStyle = '#ffffff' // White
  ctx.font = 'bold 72px Arial, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(data.programName, canvas.width / 2, yPosition)
  
  yPosition += 50
  ctx.font = 'bold 48px Arial, sans-serif'
  ctx.fillText(data.section, canvas.width / 2, yPosition)
  
  yPosition += 120


  // Helper function to get team name
  const getTeamName = (teamId?: string) => {
    if (!teamId || !data.teams) return ''
    const team = data.teams.find(t => t.id === teamId)
    return team ? team.name : ''
  }

  // Helper function to format student name
  const getStudentName = (result?: Result) => {
    if (!result) return '-'
    if (result.students && result.students.length > 0) {
      return result.students.join(', ')
    }
    return result.studentName || '-'
  }

  // Prize positions
  const prizes = [
    {
      label: '1st Prize',
      result: data.first,
      color: '#fbbf24', // Gold
      textColor: '#78350f'
    },
    {
      label: '2nd Prize',
      result: data.second,
      color: '#9ca3af', // Silver
      textColor: '#1f2937'
    },
    {
      label: '3rd Prize',
      result: data.third,
      color: '#d97706', // Bronze
      textColor: '#78350f'
    }
  ]

  prizes.forEach((prize, index) => {
    if (index > 0) {
      yPosition += 60
    }

    // Prize heading
    ctx.fillStyle = prize.color
    ctx.font = 'bold 24px Arial, sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText(prize.label, padding, yPosition)

    yPosition += 80

    if (prize.result) {
      const studentName = getStudentName(prize.result)
      const teamName = getTeamName(prize.result.team)
      const chestNumber = prize.result.chestNumber || ''

      // Name
      ctx.fillStyle = '#1f2937'
      ctx.font = 'bold 20px Arial, sans-serif'
      
      // Handle long names with text wrapping
      const nameText = `Name: ${studentName}`
      const maxTextWidth = canvas.width - padding * 2 - 80
      const nameMetrics = ctx.measureText(nameText)
      
      if (nameMetrics.width > maxTextWidth) {
        // Split text if too long (simple approach)
        const words = nameText.split(' ')
        let line = 'Name: '
        for (const word of words.slice(1)) {
          const testLine = line + word + ' '
          const testWidth = ctx.measureText(testLine).width
          if (testWidth > maxTextWidth && line !== 'Name: ') {
            ctx.fillText(line.trim(), padding + 40, yPosition)
            yPosition += 50
            line = word + ' '
          } else {
            line = testLine
          }
        }
        ctx.fillText(line.trim(), padding + 40, yPosition)
      } else {
        ctx.fillText(nameText, padding + 40, yPosition)
      }

      yPosition += 60

      // Team
      ctx.font = '12px Arial, sans-serif'
      const teamText = `Team: ${teamName || '-'}`
      ctx.fillText(teamText, padding + 40, yPosition)

      // Chest Number (only for single section)
      if (data.section === 'single' && chestNumber) {
        yPosition += 60
        ctx.fillText(`Chest: ${chestNumber}`, padding + 40, yPosition)
      }
    } else {
      ctx.fillStyle = '#6b7280'
      ctx.font = '12px Arial, sans-serif'
      ctx.fillText('Not awarded', padding + 40, yPosition)
    }

    yPosition += 100

    // Divider line (except for last prize)
    // if (index < prizes.length - 1) {
    //   ctx.strokeStyle = '#d1d5db'
    //   ctx.lineWidth = 2
    //   ctx.beginPath()
    //   ctx.moveTo(padding, yPosition)
    //   ctx.lineTo(canvas.width - padding, yPosition)
    //   ctx.stroke()
    //   yPosition += 40
    // }
  })

  // Footer
  // yPosition = canvas.height - 100
  // ctx.strokeStyle = '#92400e'
  // ctx.lineWidth = 3
  // ctx.beginPath()
  // ctx.moveTo(padding, yPosition)
  // ctx.lineTo(canvas.width - padding, yPosition)
  // ctx.stroke()

  // yPosition += 50
  // ctx.fillStyle = '#4b5563'
  // ctx.font = '28px Arial, sans-serif'
  // ctx.textAlign = 'center'
  // ctx.fillText('Generated from Funoon Arts Fest Portal', canvas.width / 2, yPosition)

}

