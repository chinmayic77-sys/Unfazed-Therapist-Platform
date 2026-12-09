# Unfazed – Therapist Practice Management Platform

## Project Overview

Unfazed is a web-based therapist practice management platform designed to help therapists manage their clients, appointments, clinical notes, payments and communication through a single application.

The platform also provides a dedicated client portal where clients can access their appointments, therapy packages, shared notes, notifications and messages.

## Features

### Therapist Module
- Therapist registration and login
- Therapist dashboard
- Client management
- Appointment scheduling
- Clinical notes management
- Payment management
- Therapy package management
- Client package assignment
- Real-time messaging
- Client notifications
- Analytics dashboard
- Profile settings

### Client Module
- Client account activation
- Secure client login
- Client dashboard
- View appointments
- View assigned therapy packages
- View shared clinical notes
- Communicate with therapist
- View notifications

## Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- HTML
- CSS
- Axios
- React Router

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Socket.io

**Additional Tools**
- Visual Studio Code
- MongoDB Atlas
- Git and GitHub
- Razorpay (test integration)

## Project Structure

```text
Unfazed-Project/
│
├── unfazed-backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── sockets/
│   │   └── utils/
│   ├── server.js
│   └── package.json
│
└── unfazed-frontend/
    ├── src/
    │   ├── api/
    │   ├── pages/
    │   ├── components/
    │   └── routes/
    ├── package.json
    └── index.html
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Backend Setup

Open the backend folder:

```bash
cd unfazed-backend
npm install
```

Create a `.env` file in the backend folder and configure the required environment variables.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Add the required Razorpay and Gmail SMTP configuration if those integrations are being used.

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd unfazed-frontend
npm install
```

Create a `.env` file in the frontend folder:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Database

Unfazed uses MongoDB for storing application data.

MongoDB Atlas can be used to host the database.

## Security

- JWT-based authentication
- Password hashing
- Protected client routes
- Client account status verification
- Environment variables for sensitive configuration

## Project Purpose

The main objective of Unfazed is to simplify therapist practice management by providing an integrated platform for client management, appointment scheduling, communication and payment tracking.

## Author

**Chinmayi C.**

Department of Information Science and Engineering

Maharaja Institute of Technology, Mysore

## Project Status

Developed as an academic major project.