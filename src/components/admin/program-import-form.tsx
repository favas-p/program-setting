'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { importProgramsFromCsv } from '@/app/actions/program-import'

export function ProgramImportForm() {
  const [file, setFile] = useState<File | null>(null)
  const [mode, setMode] = useState<'merge' | 'replace'>('merge')
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [details, setDetails] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setStatus(null)
    setDetails([])
    if (!file) {
      setStatus({ type: 'error', message: 'Please select a CSV file to upload.' })
      return
    }

    setLoading(true)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('mode', mode)

    const result = await importProgramsFromCsv(formData)
    setLoading(false)

    if (!result.success) {
      setStatus({ type: 'error', message: result.error || 'Failed to import programs.' })
      setDetails(result.details || [])
      return
    }

    setStatus({
      type: 'success',
      message: `Imported ${result.imported} programs. Total programs: ${result.total}`
    })
    if (result.errors?.length) {
      setDetails(result.errors)
    } else {
      setDetails([])
    }
    setFile(null)
  }

  return (
    <Card className="border border-border/60 shadow-sm">
      <CardHeader>
        <CardTitle>Bulk Program Import</CardTitle>
        <CardDescription>Upload programs via CSV. Columns: programName, section, category, candidateLimit, stageOrNonStage.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="csvFile">CSV File</Label>
            <input
              id="csvFile"
              type="file"
              accept=".csv"
              onChange={(event) => setFile(event.target.files?.[0] || null)}
              className="w-full rounded-lg border border-dashed border-muted-foreground/40 px-4 py-6 text-sm text-muted-foreground file:hidden"
            />
            {file && (
              <p className="text-sm text-muted-foreground">Selected: {file.name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Import Mode</Label>
            <Select value={mode} onValueChange={(value: 'merge' | 'replace') => setMode(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select mode" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="merge">Merge with existing programs</SelectItem>
                <SelectItem value="replace">Replace existing programs</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {status && (
            <div
              className={`rounded-lg border px-4 py-3 text-sm ${
                status.type === 'success'
                  ? 'border-green-200 bg-green-50 text-green-700'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {status.message}
            </div>
          )}

          {details.length > 0 && (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-900">
              <p className="font-semibold">Warnings</p>
              <ul className="mt-2 list-disc pl-4">
                {details.map((detail, index) => (
                  <li key={`${detail}-${index}`}>{detail}</li>
                ))}
              </ul>
            </div>
          )}

          <Button type="submit" disabled={loading}>
            {loading ? 'Importing...' : 'Import Programs'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

