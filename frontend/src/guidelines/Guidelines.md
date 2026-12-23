# Risk Tracker - User Guidelines

## Table of Contents
1. [Overview](#overview)
2. [Getting Started](#getting-started)
3. [Mentor Guidelines](#mentor-guidelines)
4. [Teacher Guidelines](#teacher-guidelines)
5. [Student Guidelines](#student-guidelines)
6. [Parent Guidelines](#parent-guidelines)
7. [Understanding Risk Levels](#understanding-risk-levels)
8. [Data Privacy & Security](#data-privacy--security)

---

## Overview

Risk Tracker is an AI-Based Student Risk Prediction & Counselling System designed to help educational institutions identify at-risk students early and provide timely intervention through counselling and academic support.

### Key Features
- **Early Detection**: AI analyzes attendance, marks, and lab records to predict student risk
- **Multi-Role Access**: Separate dashboards for Mentors, Teachers, Students, and Parents
- **Real-Time Alerts**: Instant notifications when students need attention
- **Data-Driven Decisions**: Comprehensive reports and analytics

---

## Getting Started

### Creating an Account

1. Visit the Risk Tracker homepage
2. Click on **Login / Signup**
3. Select **Sign Up** option
4. Fill in your details:
   - Full Name
   - Email Address
   - Password
   - **Select Your Role** (Mentor, Teacher, Student, or Parent)
5. Click **Create Account**

⚠️ **Important**: Your role cannot be changed after signup. Choose carefully!

### Logging In

1. Click **Login / Signup** on the homepage
2. Enter your email and password
3. Click **Login**
4. You'll be redirected to your role-specific dashboard

---

## Mentor Guidelines

### Role Overview
Mentors are the **primary decision-makers** in the Risk Tracker system. You have the most comprehensive access and responsibility for student welfare and academic intervention.

### Dashboard Sections

#### 1. Dashboard Overview
- View total students and risk distribution
- Quick access to high-risk students requiring immediate attention
- Summary cards showing High Risk, Medium Risk, and Low Risk student counts

#### 2. Upload Student Data
Upload three types of data files:

**Attendance Sheet**
- Format: CSV or Excel (.csv, .xlsx, .xls)
- Required columns: Student Name, Student ID, Attendance Percentage
- Updates AI risk prediction automatically

**Test Marks**
- Format: CSV or Excel
- Required columns: Student Name, Student ID, Marks, Total Marks
- Calculates percentage automatically

**Lab Attendance**
- Format: CSV or Excel
- Required columns: Student Name, Student ID, Lab Sessions Attended, Total Sessions

**File Upload Guidelines:**
- First row must contain column headers
- Ensure Student ID matches across all files
- Data is processed immediately after upload
- AI recalculates risk levels within minutes

#### 3. Risk Analysis
The **most important section** of your dashboard.

**AI Risk Table includes:**
- Student Name
- Attendance Percentage
- Marks Percentage
- Lab Attendance Percentage
- Risk Level (color-coded: Red = High, Yellow = Medium, Green = Low)
- Action buttons (View details, Send notification)

**How to use:**
- Sort by risk level to prioritize interventions
- Click "View" to see detailed student profile
- Click "Notify" to send alerts to student and parents
- Focus on High Risk students first

#### 4. Events & Counselling
Schedule intervention sessions:

**Creating an Event:**
1. Enter event title (e.g., "Academic Guidance Session")
2. Select date and time
3. Add description and agenda
4. System automatically notifies relevant students

**Event Types:**
- One-on-one counselling
- Group academic guidance
- Parent-teacher meetings
- Career counselling sessions

#### 5. Notifications
Send targeted alerts to students and parents:

**Recipients:**
- All Students
- High Risk Students only
- Medium Risk Students only
- All Parents
- Specific Student (select from dropdown)

**Best Practices:**
- Be clear and specific in messages
- Include actionable steps
- Use encouraging, supportive language
- Follow up on sent notifications

#### 6. Reports
Generate comprehensive analytics:

- **Monthly Performance Report**: Overall class performance
- **High Risk Students Report**: Detailed intervention tracking
- **Attendance Summary**: Trends and patterns
- **Counselling Impact Report**: Effectiveness of interventions

---

## Teacher Guidelines

### Role Overview
Teachers are **academic input providers**. You upload student data, share study materials, and support student learning through doubt resolution.

### Dashboard Sections

#### 1. Overview
Quick summary showing:
- Total students in your classes
- Number of study materials uploaded
- Pending student doubts requiring response

#### 2. Upload Attendance

**Step-by-Step Process:**

1. **Select Subject**
   - Choose from dropdown (Computer Science, Mathematics, Physics, Chemistry, etc.)

2. **Prepare Your File**
   - Use CSV or Excel format
   - Required columns:
     - Student Name
     - Student ID
     - Attendance Status (P for Present, A for Absent)
   - Example format:
     ```
     Student Name    | Student ID | Status
     Rahul Kumar     | CS2023045  | P
     Priya Sharma    | CS2023046  | A
     ```

3. **Upload File**
   - Click "Choose File" or drag and drop
   - Supported formats: .csv, .xlsx, .xls
   - File size limit: 10MB

4. **Verify & Submit**
   - Review uploaded data preview
   - Click "Upload Attendance"
   - Data syncs automatically with Mentor dashboard

**Important Notes:**
- Upload attendance regularly (daily or weekly)
- Ensure accuracy - this affects AI risk calculation
- Data cannot be edited after upload (contact mentor for corrections)
- Attendance below 75% triggers automatic alerts

#### 3. Study Materials

**Uploading Materials:**

1. Click "Upload Study Material"
2. Enter material title (e.g., "Data Structures - Lecture Notes")
3. Select subject from dropdown
4. Choose file to upload (PDF, DOC, PPT formats)
5. Click "Upload Material"

**Best Practices:**
- Use descriptive, clear titles
- Organize by topic or chapter
- Upload regularly to keep content fresh
- Include practice problems and solutions
- Update materials based on syllabus changes

**Material Types:**
- Lecture notes and slides
- Reference materials
- Practice problem sets
- Previous year question papers
- Additional reading resources

#### 4. Student Doubts

**Managing Student Queries:**

**Viewing Doubts:**
- All student questions appear in this section
- Organized by subject and date
- Status indicators: Pending (yellow) or Answered (green)

**Responding to Doubts:**
1. Click on a pending doubt to view full question
2. Click "Reply" button
3. Type your detailed answer
4. Click "Send Reply"
5. Mark as "Answered" when complete

**Response Guidelines:**
- Respond within 24-48 hours
- Provide clear, detailed explanations
- Include examples when helpful
- Be encouraging and supportive
- Suggest additional resources if needed

**Prioritization:**
- Answer pending doubts in chronological order
- High-priority questions flagged by system
- Students with low marks get priority support

#### 5. Student Performance

**View-Only Access:**
- See overall student performance
- Attendance percentages across your subjects
- Average marks in your classes
- Performance trends over time

**What You Can Do:**
- Identify struggling students
- Plan additional support sessions
- Adjust teaching methods based on class performance
- Share insights with mentors

**What You Cannot Do:**
- Edit student data directly
- Change risk levels (AI-controlled)
- Access other teachers' subject data
- Send direct notifications (through mentor only)

### Teacher Responsibilities

✅ **Your Key Tasks:**
- Upload attendance data regularly and accurately
- Provide quality study materials
- Respond to student doubts promptly
- Monitor class performance
- Collaborate with mentors on student support
- Maintain communication with students

❌ **Not Your Responsibility:**
- Calculating risk levels (AI handles this)
- Direct parent communication (mentor's role)
- Scheduling counselling sessions (mentor's role)
- Administrative tasks beyond data input

### Tips for Effective Use

1. **Regular Updates**: Upload attendance at least twice per week
2. **Timely Responses**: Check student doubts daily
3. **Quality Content**: Ensure study materials are clear and comprehensive
4. **Collaboration**: Communicate with mentors about struggling students
5. **Feedback Loop**: Use performance data to improve teaching methods

### Common Questions

**Q: What if I upload incorrect attendance data?**
A: Contact the mentor immediately. They can request data corrections from the system administrator.

**Q: Can I see why a student is marked as high risk?**
A: Yes, in the Student Performance section you can view their attendance and marks data that contributes to risk calculation.

**Q: How quickly does uploaded data reflect in the system?**
A: Within 5-10 minutes. The AI recalculates risk levels automatically.

**Q: Can I upload data for multiple subjects at once?**
A: No, upload separately for each subject to maintain accuracy.

**Q: What if a student asks a doubt outside my subject area?**
A: Mark it as "Not My Subject" and it will be routed to the appropriate teacher.

---

## Student Guidelines

### Role Overview
Students use Risk Tracker for **self-tracking and awareness**. Monitor your own academic progress and receive guidance from mentors and teachers.

### Dashboard Sections

#### 1. Overview
Your personal academic dashboard showing:
- Overall attendance percentage
- Average marks across all subjects
- Current performance status
- Recent notifications from mentors and teachers

#### 2. My Attendance
View detailed attendance records:
- Attendance by subject
- Classes attended vs. total classes
- Attendance percentage with visual progress bars
- Status indicators (Good, Warning, Critical)

**Understanding Your Attendance:**
- **Green (75%+)**: Good - Keep it up!
- **Yellow (60-74%)**: Warning - Improve attendance
- **Red (Below 60%)**: Critical - Urgent action needed

#### 3. My Marks
Track your academic performance:
- Test and exam marks by subject
- Percentage scores
- Grade assignments
- Performance trends

#### 4. Lab Records
Monitor your practical lab attendance:
- Lab sessions attended
- Lab-wise percentage
- Status for each lab subject

#### 5. Notifications
Receive important updates:
- Attendance alerts
- Academic guidance messages
- Study material notifications
- Counselling session schedules
- Mentor feedback

### Understanding Your Risk Status

**Low Risk (Green)**: 
- You're doing great! Keep maintaining your attendance and performance.
- Continue your good habits.

**Medium Risk (Yellow)**:
- You're doing okay, but there's room for improvement.
- Focus on improving attendance and study habits.
- Reach out to teachers if you need help.

**High Risk (Red)**:
- Your performance needs attention.
- Connect with your mentor for guidance.
- Attend all scheduled counselling sessions.
- Focus on regular attendance and studying.

### What Students Can Do

✅ **You Can:**
- View all your academic data
- Track your progress over time
- Receive notifications and alerts
- Understand your risk status
- Plan improvement based on data

❌ **You Cannot:**
- Upload or edit your own data
- Change your risk level
- Send notifications to others
- Access other students' data

### Tips for Success

1. **Check Dashboard Regularly**: Log in at least twice per week
2. **Maintain 75%+ Attendance**: This is the minimum requirement
3. **Respond to Alerts**: Take mentor notifications seriously
4. **Seek Help Early**: Don't wait until you're in high risk
5. **Use Study Materials**: Access materials uploaded by teachers

---

## Parent Guidelines

### Role Overview
Parents use Risk Tracker for **monitoring and support**. Stay informed about your child's academic progress and provide necessary support at home.

### Dashboard Sections

#### 1. Child Overview
See your child's complete academic profile:
- Name, class, and roll number
- Overall attendance and marks
- Current risk status
- Urgent alerts requiring attention

#### 2. Attendance Summary
Detailed attendance records by subject with:
- Percentage breakdown
- Status indicators
- Notes on subjects below minimum requirement

#### 3. Marks Summary
Academic performance overview:
- Subject-wise marks
- Grades and performance levels
- Strong subjects and areas needing support

#### 4. Risk Status
Understand your child's academic standing:
- Current risk level explanation
- What the risk level means
- How risk is calculated
- What you can do to help

#### 5. Alerts from Mentor
Important notifications including:
- Attendance warnings
- Academic performance updates
- Counselling session schedules
- Parent-teacher meeting invitations

### Understanding Risk Levels

**High Risk**:
- Your child needs immediate attention and support
- Low attendance and marks indicate difficulties
- Action: Connect with mentor, attend scheduled meetings, provide home support

**Medium Risk**:
- Performance is adequate but needs improvement
- Action: Encourage better study habits, monitor daily progress, communicate with child

**Low Risk**:
- Your child is doing well
- Action: Continue support and encouragement

### How Parents Can Help

1. **Stay Informed**: Check dashboard 2-3 times per week
2. **Communicate**: Talk to your child about their progress
3. **Respond to Alerts**: Take high-priority notifications seriously
4. **Attend Meetings**: Participate in parent-mentor sessions
5. **Create Supportive Environment**: Ensure proper study time and resources at home
6. **Encourage Attendance**: Make sure your child attends classes regularly

---

## Understanding Risk Levels

### How AI Calculates Risk

The Risk Tracker AI analyzes multiple factors:

1. **Attendance Percentage** (40% weight)
   - Regular class attendance
   - Lab attendance
   - Overall participation

2. **Academic Marks** (40% weight)
   - Test scores
   - Exam performance
   - Assignment completion

3. **Lab Performance** (20% weight)
   - Practical lab attendance
   - Lab work completion
   - Hands-on participation

### Risk Categories

| Risk Level | Criteria | Action Required |
|------------|----------|-----------------|
| **Low** | Attendance ≥75% AND Marks ≥75% | Continue good performance |
| **Medium** | Attendance 60-74% OR Marks 60-74% | Monitor and improve |
| **High** | Attendance <60% OR Marks <60% | Immediate intervention |

### What Happens at Each Level

**Low Risk Students:**
- Regular monitoring
- Encouragement to maintain performance
- Access to advanced learning materials

**Medium Risk Students:**
- Increased monitoring
- Optional support sessions
- Notifications to students and parents
- Study material recommendations

**High Risk Students:**
- Immediate mentor notification
- Mandatory counselling sessions
- Parent involvement required
- Regular progress check-ins
- Personalized improvement plan

---

## Data Privacy & Security

### Data Protection

- All student data is encrypted and secure
- Only authorized personnel can access data
- Role-based access ensures privacy
- Data is used only for academic support purposes

### User Privacy

- Students see only their own data
- Parents see only their child's data
- Teachers see only their subject students
- Mentors have comprehensive access for support purposes

### Data Usage

**What We Collect:**
- Attendance records
- Academic marks
- Lab participation
- Contact information

**How We Use It:**
- Predict academic risk
- Provide timely intervention
- Generate performance reports
- Improve student outcomes

**What We Don't Do:**
- Share data with third parties
- Use data for commercial purposes
- Store data beyond academic term + 1 year

### Your Rights

- Access your own data anytime
- Request data corrections
- Understand how risk is calculated
- Receive notifications about your data

---

## Support & Contact

For technical issues or questions:
- Contact your institution's Risk Tracker administrator
- Email: support@risktracker.edu
- Help desk: Available Monday-Friday, 9 AM - 5 PM

For academic support:
- Students: Contact your assigned mentor
- Parents: Request meeting with mentor through dashboard
- Teachers: Coordinate with academic head

---

**Last Updated**: February 2026  
**Version**: 1.0  
**Built for**: Smart India Hackathon 2026
