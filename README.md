# School Admin System

Full-stack school administration app - React (Vite + MUI) frontend, Spring Boot backend, MySQL database.

## Features
- JWT-based auth (register/login)
- Teacher, room, subject, class-section, student CRUD
- Smart timetable builder with teacher/room double-booking conflict detection
- QR-code based attendance (scan-to-mark-present)
- Document upload with 3-tier text extraction: fillable PDF fields -> embedded PDF text -> OCR fallback
- Rule-based staffing insights (understaffed sections, overloaded teachers)

## Local development

### Backend
```
cd backend
# create a MySQL database first, then set env vars (or edit application.properties defaults):
#   SPRING_DATASOURCE_URL, SPRING_DATASOURCE_USERNAME, SPRING_DATASOURCE_PASSWORD, JWT_SECRET
./mvnw spring-boot:run
```
Runs on http://localhost:8080

### Frontend
```
cd frontend
cp .env.example .env
npm install
npm run dev
```
Runs on http://localhost:5173

## Deployment
Deployed on Railway - see repo for env var requirements in `backend/src/main/resources/application.properties`.
