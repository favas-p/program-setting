# Arts Fest Website

A complete Arts Fest management system built with Next.js, TypeScript, TailwindCSS, and ShadCN UI.

## Features

### User Section (Public)
- **Home Page**: Welcome section, about, live score board, team slider, and contact information
- **Results Page**: Searchable published results by program name, student name, or chest number
- **Scoreboard Page**: Student leaderboard and team score table

### Admin Section (`/admin`)
- **Login**: Simple username/password authentication
- **Dashboard** with 6 management tabs:
  - **Program Management**: Add, edit, delete programs
  - **Student Management**: Add, edit, delete students with auto-generated chest numbers
  - **Jury Management**: Add, edit, delete jury members
  - **Program Assignment**: Assign programs to jury members
  - **Result Entry**: Admin override for entering results directly
  - **Result Approval**: Approve or reject jury-submitted results

### Jury Section (`/jury`)
- **Login**: Jury name and password authentication
- **Dashboard**: View assigned programs
- **Add Result Form**: Submit results for assigned programs (status: pending)

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **TailwindCSS v4**
- **ShadCN UI** components
- **Server Actions** for data operations
- **JSON file storage** (no database)

## Project Structure

```
/src
  /app
    /(user pages) - Home, Results, Scoreboard
    /admin - Admin login and dashboard
    /jury - Jury login and dashboard
    /actions - Server actions for CRUD operations
  /components
    /ui - ShadCN UI components
    /admin - Admin management components
  /data - JSON data files
  /lib - Utility functions
  /utils - Data access and scoring utilities
```

## Data Storage

All data is stored in JSON files in `/src/data/`:
- `programs.json` - Program definitions
- `students.json` - Student information
- `jury.json` - Jury members
- `juryAssigned.json` - Program assignments to jury
- `results.json` - All results (pending/approved/rejected)
- `teams.json` - Team information
- `config.json` - Admin credentials

## Scoring System

### Single Section
- **Grade Score**: A Grade = 5, B Grade = 3, C Grade = 1
- **Category Score**:
  - A category: 1st=10, 2nd=7, 3rd=5
  - B category: 1st=7, 2nd=5, 3rd=3
  - C category: 1st=5, 2nd=3, 3rd=1

### Group Section
- 1st = 20 points
- 2nd = 15 points
- 3rd = 10 points

### General Section
- 1st = 25 points
- 2nd = 20 points
- 3rd = 15 points

**Total Score = Grade Score + Category Score + Section Score**

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Default Credentials

- **Admin**: 
  - Username: `admin`
  - Password: `admin123`

- **Jury**: Create jury members through the admin panel

## Usage

1. **Admin Setup**:
   - Login at `/admin/login`
   - Add programs, students, and jury members
   - Assign programs to jury members
   - Approve/reject results submitted by jury

2. **Jury Usage**:
   - Login at `/jury/login`
   - View assigned programs
   - Submit results for assigned programs
   - Results are saved with "pending" status until admin approval

3. **Public View**:
   - Browse home page for live scores
   - View published results at `/results`
   - Check scoreboard at `/scoreboard`

## Notes

- All data persists in JSON files
- Server actions handle all CRUD operations
- Results must be approved by admin to appear in public section
- Scoring is automatically calculated based on position, category, and grade
