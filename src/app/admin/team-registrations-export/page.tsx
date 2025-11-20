import { redirect } from 'next/navigation'
import { checkAdminSession } from '@/app/actions/auth'
import { getStudents } from '@/app/actions/students'
import { getAllProgramRegistrations } from '@/app/actions/program-registration'
import { getPrograms } from '@/app/actions/programs'
import { TeamRegistrationsExportPanel } from '@/components/admin/team-registrations-export'

export default async function TeamRegistrationsExportPage() {
  const session = await checkAdminSession()
  if (!session.authenticated) {
    redirect('/admin/login')
  }

  const [students, registrations, programs] = await Promise.all([
    getStudents(),
    getAllProgramRegistrations(),
    getPrograms()
  ])

  const teams = Array.from(new Set(students.map(student => student.team))).filter(Boolean)
  const programNames = Array.from(new Set(programs.map(program => program.programName))).filter(Boolean)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Team Registration Export</h1>
        <p className="text-muted-foreground">
          Export student registrations by team in CSV or PDF format.
        </p>
      </div>
      <TeamRegistrationsExportPanel
        students={students}
        registrations={registrations}
        teams={teams}
        programs={programNames}
      />
    </div>
  )
}

