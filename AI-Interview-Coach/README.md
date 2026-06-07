# AI Interview Coach

An advanced AI-powered platform for job seekers to prepare for interviews by analyzing their resumes and job descriptions to generate personalized questions and mock interviews.

## Features
- **Authentication**: JWT-based secure user authentication.
- **Resume & JD Parsing**: Extracts text from PDF and DOCX files.
- **Skill Engine**: Matches skills between the resume and the job description to calculate a match score.
- **AI Question Generation**: Generates targeted questions based on matched and missing skills.
- **Mock Interviews**: Interactive timed mock interview sessions with AI evaluation and feedback.
- **Analytics Dashboard**: Visual charts for tracking learning progress and skill coverage.

## Tech Stack
- **Frontend**: React, Vite, Tailwind CSS, Framer Motion, Axios, React Router.
- **Backend**: Node.js, Express, PostgreSQL, Multer for file uploads, JWT, bcrypt.
- **Infrastructure**: Docker & Docker Compose.

## Installation & Docker Setup

Ensure you have Docker and Docker Desktop installed on your machine.

1. Clone or download this repository.
2. Navigate to the root directory `AI-Interview-Coach/`.
3. Start the entire application using Docker Compose:
   ```bash
   docker-compose up --build -d
   ```
4. The services will be available at:
   - **Frontend UI**: http://localhost:5173
   - **Backend API**: http://localhost:5000
   - **Database**: localhost:5432

## Environment Variables

### Backend `.env`
Create a `.env` file in the `/backend` folder:
```env
PORT=5000
DATABASE_URL=postgresql://postgres:password@db:5432/aicoach
JWT_SECRET=your_super_secret_jwt_key
```

### Frontend `.env`
Create a `.env` file in the `/frontend` folder:
```env
VITE_API_URL=http://localhost:5000/api
```

## API Documentation

### Auth
- `POST /api/auth/register` - Register a new user (name, email, password)
- `POST /api/auth/login` - Authenticate user & get JWT token

### Uploads & Parsing
- `POST /api/resume/upload` - Upload PDF/DOCX (requires `resume` file field)
- `GET /api/resume/` - Get user's uploaded resumes
- `POST /api/jd/upload` - Upload Job Description (requires `jd` file field)

### Questions & Interviews
- `POST /api/questions/generate` - Trigger AI to generate questions based on parsed skills
- `GET /api/questions/` - Retrieve all generated questions
- `PUT /api/questions/:id` - Update question status
- `POST /api/mock/start` - Initialize a mock interview session
- `POST /api/mock/submit` - Submit an answer for AI evaluation

### Analytics
- `GET /api/analytics/` - Retrieve dashboard statistics

## Screenshots
<img width="1920" height="1080" alt="Screenshot 2026-06-07 132455" src="https://github.com/user-attachments/assets/f0f3ac6d-9520-4824-9a62-1cb84ebb9fe3" />


## Future Enhancements
- Integration with real LLM APIs (OpenAI/Anthropic) instead of simulated AI logic.
- Voice-to-Text integration for conducting realistic audio mock interviews.
- Public profile sharing to showcase interview readiness scores to recruiters.
