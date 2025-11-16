'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'

export function Navbar() {
  return (
    <nav className="border-b bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-primary">
            Arts Fest
          </Link>
          <div className="flex gap-4">
            <Link href="/">
              <Button variant="ghost">Home</Button>
            </Link>
            <Link href="/results">
              <Button variant="ghost">Results</Button>
            </Link>
            <Link href="/scoreboard">
              <Button variant="ghost">Scoreboard</Button>
            </Link>
            <Link href="/admin/login">
              <Button variant="outline" size="sm">Admin</Button>
            </Link>
            <Link href="/jury/login">
              <Button variant="outline" size="sm">Jury</Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}

