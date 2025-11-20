'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { teamLogin } from '@/app/actions/team-auth'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function TeamLoginPage() {
  const router = useRouter()
  const [teamName, setTeamName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const result = await teamLogin(teamName, password)
    if (result.success) {
      router.push('/team/dashboard')
      router.refresh()
    } else {
      setError(result.error || 'Invalid credentials')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(circle_at_top,#1e3a8a,#0f172a)] flex items-center justify-center px-4 py-10 text-white">
      <div className="w-full max-w-5xl grid gap-8 lg:grid-cols-2">
        <div className="hidden flex-col justify-center space-y-4 lg:flex">
          <p className="text-sm uppercase tracking-[0.3em] text-white/60">Funoon Team Portal</p>
          <h1 className="text-4xl font-bold leading-tight">Manage your team's registrations and students.</h1>
          <p className="text-white/70">
            Register students, assign programs, and request replacements from your dedicated portal.
          </p>
        </div>
        <Card className="w-full border border-slate-800/60 bg-slate-900/70 text-white backdrop-blur">
          <CardHeader>
            <CardTitle className="text-2xl">Team Login</CardTitle>
            <CardDescription className="text-slate-400">Authenticate to access your team portal</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="teamName">Team Name</Label>
                <Input
                  id="teamName"
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  required
                  placeholder="Enter your team name"
                  className="mt-1 border-slate-700 bg-slate-800/60"
                />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                  className="mt-1 border-slate-700 bg-slate-800/60"
                />
              </div>
              {error && (
                <p className="text-sm text-red-400">{error}</p>
              )}
              <Button type="submit" className="w-full bg-indigo-500 hover:bg-indigo-600" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

