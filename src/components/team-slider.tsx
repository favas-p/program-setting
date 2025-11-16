'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useState } from 'react'

interface Team {
  id: string
  name: string
  color: string
  leaderName: string
  leaderPhoto: string
}

export function TeamSlider({ teams }: { teams: Team[] }) {
  const [currentIndex, setCurrentIndex] = useState(0)

  const nextTeam = () => {
    setCurrentIndex((prev) => (prev + 1) % teams.length)
  }

  const prevTeam = () => {
    setCurrentIndex((prev) => (prev - 1 + teams.length) % teams.length)
  }

  const currentTeam = teams[currentIndex]

  return (
    <div className="relative">
      <Card className="max-w-md mx-auto">
        <div 
          className="h-2 w-full"
          style={{ backgroundColor: currentTeam.color }}
        />
        <CardHeader>
          <CardTitle style={{ color: currentTeam.color }}>
            {currentTeam.name}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <div className="w-32 h-32 mx-auto mb-4 rounded-full bg-gray-200 flex items-center justify-center">
              <span className="text-4xl font-bold" style={{ color: currentTeam.color }}>
                {currentTeam.name.charAt(0)}
              </span>
            </div>
            <p className="text-lg font-semibold">{currentTeam.leaderName}</p>
            <p className="text-sm text-gray-600">Team Leader</p>
          </div>
        </CardContent>
      </Card>
      
      <div className="flex justify-center gap-4 mt-4">
        <button
          onClick={prevTeam}
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
        >
          ← Prev
        </button>
        <div className="flex gap-2 items-center">
          {teams.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-2 h-2 rounded-full ${
                idx === currentIndex ? 'bg-blue-600' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>
        <button
          onClick={nextTeam}
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
        >
          Next →
        </button>
      </div>
    </div>
  )
}

