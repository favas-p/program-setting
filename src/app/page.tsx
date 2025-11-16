import { Navbar } from '@/components/navbar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getTeams } from '@/app/actions/teams'
import { getResults } from '@/app/actions/results'
import { TeamSlider } from '@/components/team-slider'

export default async function HomePage() {
  const teams = await getTeams()
  const results = await getResults()
  const approvedResults = results.filter(r => r.status === 'approved')
  
  // Calculate team scores
  const teamScores = teams.map(team => {
    const teamStudents = approvedResults
      .filter(r => r.team === team.id)
      .reduce((acc, r) => acc + (r.score || 0), 0)
    return { ...team, score: teamStudents }
  }).sort((a, b) => b.score - a.score)

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Navbar />
      
      {/* Welcome Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Welcome to Arts Fest
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Celebrating creativity, talent, and artistic excellence
          </p>
        </div>
      </section>

      {/* About Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle>About Arts Fest</CardTitle>
            <CardDescription>
              A celebration of artistic talent and creativity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 leading-relaxed">
              Arts Fest is an annual celebration of artistic excellence, bringing together 
              talented students from across the region to showcase their creativity in various 
              categories including single performances, group acts, and general competitions. 
              Our festival promotes artistic expression, teamwork, and cultural appreciation.
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Live Score Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-8">Live Score Board</h2>
        
        {/* Team Score Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {teamScores.map((team, index) => (
            <Card key={team.id} className="relative overflow-hidden">
              <div 
                className="absolute top-0 left-0 right-0 h-2"
                style={{ backgroundColor: team.color }}
              />
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{team.name}</span>
                  <span className="text-2xl font-bold" style={{ color: team.color }}>
                    {team.score}
                  </span>
                </CardTitle>
                <CardDescription>
                  Rank: #{index + 1}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        {/* Team Slider */}
        <TeamSlider teams={teams} />
      </section>

      {/* Contact Section */}
      <section className="container mx-auto px-4 py-16">
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Contact Us</CardTitle>
            <CardDescription>
              Get in touch with the Arts Fest organizing committee
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold">Email</h3>
                <p className="text-gray-600">info@artsfest.com</p>
              </div>
              <div>
                <h3 className="font-semibold">Phone</h3>
                <p className="text-gray-600">+1 (555) 123-4567</p>
              </div>
              <div>
                <h3 className="font-semibold">Address</h3>
                <p className="text-gray-600">123 Arts Street, Creative City, CC 12345</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <footer className="border-t mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-gray-600">
          <p>&copy; 2024 Arts Fest. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
