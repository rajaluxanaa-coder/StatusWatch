StatusWatch – Incident & Service Status Tracker

StatusWatch is a MERN-stack web application that provides a centralized dashboard for monitoring service availability, managing incidents, and tracking incident updates.

Administrators can manage services and incidents through a secure admin panel, while visitors can view the current system status through a public dashboard.

Features

Public Dashboard

- View overall system status.
- Monitor registered services and their current status.
- View active incidents and resolved incident statistics.
- Track service status history.
- View service uptime estimates.
- Read incident update timelines.

Admin Management

- Secure administrator login using JWT authentication.
- Create, edit, and delete services.
- Create, edit, and delete incidents.
- Assign incidents to affected services.
- Set incident severity and status.
- Post incident timeline updates.
- Automatically update affected service statuses based on active incidents.

Service Status Levels

- Operational
- Degraded Performance
- Partial Outage
- Major Outage

Incident Severity Levels

- Low
- Medium
- High
- Critical

Incident Status Levels

- Investigating
- Identified
- Monitoring
- Resolved

Technology Stack

Frontend

- React.js
- Vite
- JavaScript
- HTML
- CSS

Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

Development Tools

- Visual Studio Code
- Git and GitHub
- Postman

Project Structure

StatusWatch/
├── client/
│   ├── public/
│   └── src/
│       ├── AdminDashboard.jsx
│       ├── AdminDashboard.css
│       ├── AdminLogin.jsx
│       ├── AdminLogin.css
│       ├── App.jsx
│       ├── App.css
│       ├── index.css
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   └── server.js
│
├── .gitignore
└── README.md

Installation and Setup

Prerequisites

- Node.js and npm
- MongoDB Atlas account or a MongoDB instance
- Git

1. Clone the repository

git clone https://github.com/rajaluxanaa-coder/StatusWatch.git
cd StatusWatch

2. Configure the backend

cd server
npm install

Create a ".env" file inside the "server" folder:

PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret_key

Replace the example values with your own configuration. Never upload your actual ".env" file to GitHub.

3. Start the backend

From the "server" folder, run:

node server.js

The backend runs at:

"http://localhost:5000"

4. Configure the frontend

Open a second terminal from the project root:

cd client
npm install
npm run dev

Open the frontend URL shown in the terminal, normally:

"http://localhost:5173"

API Overview

Method| Endpoint| Purpose
GET| "/api/services"| Retrieve services
POST| "/api/services"| Create a service
PUT| "/api/services/:id"| Update a service
DELETE| "/api/services/:id"| Delete a service
GET| "/api/incidents"| Retrieve incidents
POST| "/api/incidents"| Create an incident
PUT| "/api/incidents/:id"| Update an incident
DELETE| "/api/incidents/:id"| Delete an incident
POST| "/api/auth/login"| Administrator login
GET| "/api/dashboard/stats"| Retrieve dashboard statistics
GET| "/api/incident-updates/:incidentId"| Retrieve incident timeline
POST| "/api/incident-updates/:incidentId"| Add an incident update
GET| "/api/service-history/:serviceId"| Retrieve service status history
GET| "/api/uptime/:serviceId"| Retrieve service uptime estimate

Administrator operations require authentication.

Testing Performed

The following application features were manually tested:

- Administrator login.
- Service creation, editing, and deletion.
- Incident creation, editing, and deletion.
- Incident timeline update creation.
- Automatic service status updates.
- Public dashboard statistics.
- Service status history and uptime display.
- Incident status changes and resolution.

Security Notes

- Environment variables are stored in a local ".env" file.
- ".env" files and "node_modules" are excluded from Git tracking.
- Administrator passwords are hashed using bcryptjs.
- JWT authentication protects administrator operations.

Future Improvements

- Real-time service health monitoring.
- Automated uptime tracking.
- Email notifications for incidents.
- Deployment to a cloud hosting platform.

Author

Rajaluxanaa S.

GitHub: https://github.com/rajaluxanaa-coder

---

StatusWatch – Reliable service monitoring and incident transparency.
