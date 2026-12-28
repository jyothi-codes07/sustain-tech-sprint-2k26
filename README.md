# 🌱 GreenCampus — Smart Campus Sustainability Platform

**Turning campus environmental issues into accountable action.**

GreenCampus is a full-stack campus sustainability platform designed to help educational institutions identify, report, manage, and monitor environmental issues across their campus.

It connects students, faculty, administrators, and maintenance staff through a unified platform that transforms everyday campus problems into trackable maintenance actions and sustainability insights.

---

## 📌 Problem Statement

Campus environmental issues such as water leakage, electricity wastage, improper waste disposal, and poor green-space maintenance often go unreported or remain unresolved due to a lack of coordination and accountability.

GreenCampus addresses this challenge by providing a centralized digital platform where campus issues can be reported, assigned, tracked, verified, and analyzed.

## 💡 Our Solution

GreenCampus creates a structured workflow:

**Notice → Report → Understand → Assign → Act → Verify → Improve**

The platform enables students and faculty to report environmental issues, administrators to manage and assign tasks, and maintenance staff to carry out and submit evidence of completed work.

---

## ✨ Key Features

### 1. Role-Based Access
Four dedicated user roles with separate dashboards and permissions:

- **Student:** Report environmental issues, track submitted reports, and view campus activity.
- **Faculty:** Report issues and monitor campus sustainability activities.
- **Administrator:** Manage reports, assign maintenance tasks, review evidence, and verify completed work.
- **Maintenance Staff:** View assigned tasks, update work progress, and submit completion evidence.

### 2. Environmental Issue Reporting
Users can report campus problems under different categories:

- 💧 Water leakage and wastage
- ⚡ Electricity wastage
- ♻️ Waste management and segregation
- 🌳 Green-space and plant maintenance

Reports support descriptions, locations, categories, and image evidence.

### 3. Interactive Campus Map
An interactive campus map helps users understand where reported issues are located.

- View campus-wide issue markers.
- Identify issue locations by building or block.
- Explore issue details through map markers.
- Filter active and resolved reports.

### 4. AI-Powered Issue Intelligence
Gemini API integration supports intelligent issue analysis, including automated categorization and priority suggestions.

AI-generated recommendations assist administrators but do not replace human decisions.

### 5. Maintenance Management
A structured maintenance workflow provides:

- Task assignment.
- Work status updates.
- Maintenance notes.
- Completion evidence uploads.
- Administrator verification.
- Rework when submitted work requires further attention.

Only administrators can finally mark an issue as resolved.

### 6. Sustainability Analytics
The analytics dashboard helps administrators understand campus environmental activity through reports, categories, statuses, and trends.

### 7. Secure Authentication
- Role-based authorization.
- Password hashing.
- JWT-based authentication.
- Custom account registration.
- Forgot Password functionality.
- Gmail SMTP password-reset emails.
- Time-limited, single-use password-reset tokens.

### 8. Image Uploads
Cloudinary integration supports image uploads for issue reports and maintenance evidence.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Styling | Tailwind CSS |
| Routing | React Router |
| Icons | Lucide React |
| Charts | Recharts |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JWT, bcrypt |
| AI Integration | Google Gemini API |
| Image Hosting | Cloudinary |
| Email | Nodemailer, Gmail SMTP |
| Development Tools | VS Code, Git, GitHub |

---

## 🏗️ Project Architecture

```text
GreenCampus/
│
├── frontend/
│   ├── public/
│   │   └── images/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── context/
│       ├── services/
│       └── ...
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── utils/
│   ├── .env
│   └── package.json
│
├── docs/
├── .env.example
├── .gitignore
└── README.md
```

---

## 🔄 Application Workflow

1. A student or faculty member identifies an environmental issue.
2. The user submits a report with its category, location, description, and supporting image.
3. The administrator reviews the report and assigns it to maintenance staff.
4. Maintenance staff updates the task status and carries out the work.
5. Completion notes and evidence are submitted for verification.
6. The administrator verifies the submitted work or requests rework.
7. Once verified, the report is marked as resolved.
8. Campus analytics reflect the recorded activity.

---

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js and npm
- MongoDB Atlas account
- Cloudinary account
- Google Gemini API key
- Gmail account with an App Password (for SMTP email functionality)

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd sustain-tech-sprint-2k26
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `backend/` directory.

Use the root `.env.example` and existing backend configuration as your reference.

Configure the required values for:

- MongoDB connection
- JWT authentication
- Cloudinary credentials
- Google Gemini API
- Gmail SMTP email service
- Frontend client URL

**Important:** Never commit `.env` files, API keys, database credentials, or email App Passwords to GitHub.

### 5. Start the Backend

```bash
cd backend
npm run dev
```

### 6. Start the Frontend

In a separate terminal:

```bash
cd frontend
npm run dev
```

Open the local frontend URL displayed by Vite, usually:

```text
http://localhost:5173
```

The backend normally runs on:

```text
http://localhost:5000
```

---

## 🔐 Security Notes

- Passwords are stored using secure password hashing.
- Authentication is handled using JWT.
- Access to features is controlled by user roles.
- Password-reset tokens are hashed before database storage.
- Reset tokens expire and cannot be reused.
- SMTP credentials and API keys are kept in environment variables.
- AI suggestions are advisory and do not independently resolve reports.

---

## 🌍 Sustainability Impact

GreenCampus aims to encourage responsible campus practices by:

- Making environmental problems easier to report.
- Improving coordination between administrators and maintenance teams.
- Increasing transparency in issue resolution.
- Helping institutions identify recurring environmental problem areas.
- Supporting more accountable campus sustainability management.

The platform focuses on verified actions and recorded data rather than claiming unmeasured environmental savings.

---

## 🚀 Future Scope

- Integration with IoT-based environmental monitoring.
- More advanced sustainability trend analysis.
- Campus-wide energy and water consumption monitoring.
- Predictive identification of recurring maintenance issues.
- Expansion to multiple campuses.

---

## 👥 Project Team

**GreenCampus — Smart Campus Sustainability Action & Intelligence Platform**

Developed as a full-stack development hackathon project.

**Institution:** Lakireddy Balireddy College of Engineering (LBRCE)

---

## 📄 License

This project is developed for educational and demonstration purposes. Add an appropriate open-source license before permitting reuse or redistribution.

---

**GreenCampus — A smarter campus starts with a small action. 🌱**
