'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { logout } from '@/app/actions/auth'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { ProgramManagement } from '@/components/admin/program-management'
import { StudentManagement } from '@/components/admin/student-management'
import { JuryManagement } from '@/components/admin/jury-management'
import { JuryAssignment } from '@/components/admin/jury-assignment'
import { ResultEntry } from '@/components/admin/result-entry'
import { ResultApproval } from '@/components/admin/result-approval'

export function AdminDashboard() {
  const router = useRouter()

  const handleLogout = async () => {
    await logout()
    router.push('/admin/login')
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <Button onClick={handleLogout} variant="outline">
              Logout
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="programs" className="w-full">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="programs">Programs</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="jury">Jury</TabsTrigger>
            <TabsTrigger value="assignments">Assignments</TabsTrigger>
            <TabsTrigger value="results">Results</TabsTrigger>
            <TabsTrigger value="approval">Approval</TabsTrigger>
          </TabsList>

          <TabsContent value="programs" className="mt-6">
            <ProgramManagement />
          </TabsContent>

          <TabsContent value="students" className="mt-6">
            <StudentManagement />
          </TabsContent>

          <TabsContent value="jury" className="mt-6">
            <JuryManagement />
          </TabsContent>

          <TabsContent value="assignments" className="mt-6">
            <JuryAssignment />
          </TabsContent>

          <TabsContent value="results" className="mt-6">
            <ResultEntry />
          </TabsContent>

          <TabsContent value="approval" className="mt-6">
            <ResultApproval />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

