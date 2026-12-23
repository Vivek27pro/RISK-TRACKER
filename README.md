# Risk Tracker

AI-Based Student Risk Prediction & Counselling System for educational institutions.

Risk Tracker helps institutions identify students who may be academically at risk and supports timely intervention through counselling, alerts, performance tracking, and academic resources.

## Features

- **AI-Based Risk Prediction** — analyzes attendance, academic marks, and lab performance.
- **Multi-Role Dashboards** — separate experiences for Mentors, Teachers, Students, and Parents.
- **Real-Time Alerts** — notifications for students who require attention.
- **Risk Analysis** — students are categorized as Low, Medium, or High Risk.
- **Attendance & Marks Tracking** — monitor academic performance across subjects.
- **Counselling & Events** — schedule counselling sessions, academic guidance, and parent-teacher meetings.
- **Study Materials** — teachers can upload learning resources for students.
- **Student Doubts** — students can ask questions and teachers can respond.
- **Reports & Analytics** — generate performance, attendance, risk, and counselling reports.
- **Role-Based Access** — users only access information appropriate to their role.

## User Roles

### Mentor

Mentors have the most comprehensive access and are responsible for student intervention.

They can:

- View overall student risk distribution.
- Upload attendance, marks, and lab data.
- Review AI-generated risk levels.
- View detailed student profiles.
- Send notifications to students and parents.
- Schedule counselling and intervention events.
- Generate reports and analytics.

### Teacher

Teachers provide academic inputs and learning support.

They can:

- Upload subject-wise attendance.
- Upload study materials.
- View student performance.
- Respond to student doubts.
- Identify students who may need additional academic support.
- Coordinate with mentors.

### Student

Students use the system for self-tracking and academic awareness.

They can:

- View attendance and marks.
- Track lab records.
- Monitor performance trends.
- View their current risk status.
- Receive mentor and teacher notifications.
- Access study materials.

### Parent

Parents use the system to monitor and support their child's progress.

They can:

- View attendance and marks.
- See the current risk status.
- Receive mentor alerts.
- Review academic performance.
- Stay informed about counselling and parent-teacher meetings.

## Risk Prediction

Risk is calculated using three major areas:

| Factor | Weight |
|---|---:|
| Attendance | 40% |
| Academic Marks | 40% |
| Lab Performance | 20% |

### Risk Categories

| Risk Level | Criteria | Recommended Action |
|---|---|---|
| 🟢 Low | Attendance ≥ 75% AND Marks ≥ 75% | Maintain performance |
| 🟡 Medium | Attendance 60–74% OR Marks 60–74% | Monitor and improve |
| 🔴 High | Attendance < 60% OR Marks < 60% | Immediate intervention |

High-risk students may receive mentor notifications, counselling, parent involvement, regular progress checks, and personalized improvement plans.

## Data Uploads

The system supports CSV and Excel files for relevant academic data.

### Attendance

Required fields:

- Student Name
- Student ID
- Attendance Percentage

Teacher attendance uploads may use:

- Student Name
- Student ID
- Attendance Status (`P` for Present, `A` for Absent)

### Test Marks

Required fields:

- Student Name
- Student ID
- Marks
- Total Marks

### Lab Attendance

Required fields:

- Student Name
- Student ID
- Lab Sessions Attended
- Total Sessions

### Upload Guidelines

- Include column headers in the first row.
- Keep Student IDs consistent across files.
- Verify data before uploading.
- Supported spreadsheet formats include `.csv`, `.xlsx`, and `.xls`.
- Teacher attendance uploads have a documented 10 MB file-size limit.

## Typical Workflow

1. Users create an account and select their role.
2. Teachers and/or mentors provide attendance and academic data.
3. The system processes the uploaded information.
4. AI risk prediction categorizes student risk.
5. Mentors review students who require intervention.
6. Notifications, counselling sessions, and academic support are provided.
7. Students and parents monitor progress through their dashboards.
8. Reports help staff evaluate performance and interventions.

## Privacy & Security

Risk Tracker is designed around role-based access and academic-support use.

According to the project guidelines:

- Student data is intended to be encrypted and secured.
- Access is restricted according to user roles.
- Students can see their own data.
- Parents can see their child's data.
- Teachers can see students associated with their subjects.
- Mentors have broader access for student-support responsibilities.
- Data is intended for academic support and risk prediction.
- The guidelines state that data is not shared with third parties or used for commercial purposes.


## Installation

Risk Tracker is a **MERN stack** application built with:

- **MongoDB** — database
- **Express.js** — backend API
- **React.js** — frontend
- **Node.js** — runtime/server

### Prerequisites

Make sure the following are installed:

- [Node.js](https://nodejs.org/) (LTS recommended)
- npm (included with Node.js)
- MongoDB or a MongoDB Atlas database
- Git

Check your installations:

```bash
node --version
npm --version
git --version
```

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd <PROJECT_FOLDER>
```

### 2. Install Backend Dependencies

Open a terminal in the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory.

Example:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

> Use the environment variable names required by your backend code if they differ from the example above. Never commit `.env` to GitHub.

### 3. Install Frontend Dependencies

Open another terminal and move to the frontend directory:

```bash
cd frontend
npm install
```

If your React frontend uses an environment variable for the backend URL, create a `.env` file according to your frontend setup.

For example, with Vite:

```env
VITE_API_URL=http://localhost:5000
```

If the backend is deployed online, you can instead use your deployed backend URL:

```env
VITE_API_URL=https://your-backend.onrender.com
```

### 4. Run the Backend

From the `backend` directory:

```bash
npm run dev
```

If the project does not have a `dev` script, use:

```bash
npm start
```

The backend should be available at:

```text
http://localhost:5000
```

### 5. Run the Frontend

From the `frontend` directory:

```bash
npm run dev
```

The terminal will display the local frontend URL, commonly:

```text
http://localhost:5173
```

### 6. Run Frontend and Backend Together

For local development, you can run both applications in separate terminals:

**Terminal 1 — Backend**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm run dev
```

The local React frontend can communicate with either:

- a local backend such as `http://localhost:5000`, or
- a deployed backend such as `https://your-backend.onrender.com`.

### Production Setup

The frontend and backend can be deployed separately.

Example architecture:

```text
React Frontend
      |
      | HTTPS API requests
      v
Express + Node.js Backend
      |
      v
MongoDB / MongoDB Atlas
```

When the backend is deployed, update the frontend API URL to the deployed backend address and configure **CORS** on the backend to allow requests from the frontend domain.

### Environment Variables

Do not commit secrets or database credentials to the repository.

Recommended `.gitignore` entries:

```gitignore
node_modules/
.env
.env.local
dist/
build/
```

## Getting Started

### Account Creation

1. Open the Risk Tracker homepage.
2. Select **Login / Signup**.
3. Choose **Sign Up**.
4. Enter your name, email, password, and role.
5. Create the account.

> **Important:** The project guidelines state that a user's role cannot be changed after signup.

### Login

1. Select **Login / Signup**.
2. Enter your credentials.
3. Sign in.
4. You will be redirected to the dashboard associated with your role.

## Support

For technical issues, the project guidelines list:

- **Email:** support@risktracker.edu
- **Help Desk:** Monday–Friday, 9 AM–5 PM
- **Students:** Contact the assigned mentor.
- **Parents:** Request a mentor meeting through the dashboard.
- **Teachers:** Coordinate with the academic head.

## Project Information

- **Version:** 1.0
- **Last Updated:** February 2026
- **Built for:** Smart India Hackathon 2026

## Documentation

For detailed role-specific instructions, upload requirements, risk-level guidance, privacy information, and usage guidelines, refer to the project's **Risk Tracker - User Guidelines** documentation.

---

**Risk Tracker** — identify risk early, intervene effectively, and support better student outcomes.
