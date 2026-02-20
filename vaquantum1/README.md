# QA Quantum Institute

Full-stack coaching institute platform for IIT-JEE, NEET, MHT-CET, Boards, Pre-Foundation, KVPY, and Olympiad.

It includes:
- A React + Vite + TypeScript client
- A Node.js + Express + MongoDB API server
- JWT-based authentication, admin area, student portal, admissions, and study materials

## Tech Stack

### Client
- React 18
- Vite 5
- TypeScript
- Tailwind CSS
- React Router
- Axios
- React Hook Form
- Chart.js / react-chartjs-2

### Server
- Node.js + Express
- MongoDB + Mongoose
- JWT + bcrypt
- CORS, Helmet, Rate Limiting
- Nodemailer

## Project Structure

```
.
├── client/      # Frontend (Vite + React + TS)
├── server/      # Backend API (Express + MongoDB)
└── README.md
```

## Prerequisites

- Node.js 18+
- npm 9+
- MongoDB connection string (MongoDB Atlas recommended)

## Environment Variables

### Client (`client/.env`)
Copy from `client/.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### Server (`server/.env`)
Copy from `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/qa-quantum
JWT_SECRET=change_me
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:4173
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your_smtp_user
SMTP_PASS=your_smtp_password
FROM_EMAIL=admissions@qaquantum.com
```

## Local Development

Install dependencies:

```bash
cd server
npm install
cd ../client
npm install
```

Run dev servers (in two terminals):

```bash
# Terminal 1
cd server
npm run dev

# Terminal 2
cd client
npm run dev -- --host --port 5173
```

Default URLs:
- Client: `http://localhost:5173`
- API: `http://localhost:5000/api`
- Health check: `http://localhost:5000/api/health`

## Available Scripts

### Client (`client/package.json`)
- `npm run dev` - start Vite dev server
- `npm run build` - type-check and production build
- `npm run preview` - preview production build
- `npm run lint` - run ESLint

### Server (`server/package.json`)
- `npm run dev` - start with nodemon
- `npm run build` - lint + build to `server/dist`
- `npm run start` - run built server from `dist`
- `npm run lint` - run ESLint
- `npm run seed` - seed initial data

## Main Features

- Public pages: Home, Courses, Faculty, Admission
- Student portal with auth and learning resources
- Admin login and management workflows
- Announcements, course materials, and dashboard APIs

## Deployment Notes

- Deploy `client` and `server` as separate services.
- Set `VITE_API_BASE_URL` on the client to your deployed server API URL.
- Update `ALLOWED_ORIGINS` on the server to include your deployed client domain.
- Ensure `MONGO_URI` and `JWT_SECRET` are set in production.

## License

This project is currently unlicensed. Add a license before public/open-source distribution if needed.
