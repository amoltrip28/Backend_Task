# ⚡ TaskForge — Scalable REST API with JWT Auth & Role-Based Access

A production-ready backend assignment built with **Node.js + Express + MongoDB**, featuring JWT authentication, role-based access control (RBAC), full CRUD for Tasks, Swagger API documentation, and a modern **React + Vite** frontend.

---

## 📁 Project Structure

```
Backend/
├── server/            # Node.js + Express API
│   ├── src/
│   │   ├── config/    # DB connection
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/   # JWT auth, RBAC, error handler
│   │   ├── models/    # Mongoose schemas (User, Task)
│   │   ├── routes/    # Express routers
│   │   ├── swagger/   # OpenAPI 3.0 config
│   │   └── validators/  # Joi validation schemas
│   ├── .env           # Environment variables
│   └── server.js      # Entry point
└── client/            # React + Vite frontend
    └── src/
        ├── context/   # AuthContext (JWT management)
        ├── pages/     # Login, Register, Dashboard, Tasks, Admin
        ├── components/ # Navbar, ProtectedRoute
        └── services/  # Axios API instance
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- npm v9+

### 1. Backend Setup

```bash
cd Backend/server
npm install
```

Edit `.env` with your MongoDB URI and JWT secret:

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/taskmanager
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

Start the server:

```bash
npm run dev      # Development (nodemon)
npm start        # Production
```

Server runs at **http://localhost:5000**

### 2. Frontend Setup

```bash
cd Backend/client
npm install
npm run dev
```

Frontend runs at **http://localhost:5173**

---

## 🔌 API Endpoints

### Authentication — `/api/v1/auth`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/register` | Public | Register new user |
| POST | `/login` | Public | Login and get JWT |
| GET | `/me` | Private | Get current user |
| GET | `/users` | Admin only | List all users |

### Tasks — `/api/v1/tasks`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | Private | Get tasks (own / all for admin) |
| POST | `/` | Private | Create task |
| GET | `/:id` | Private | Get task by ID |
| PUT | `/:id` | Private | Update task |
| DELETE | `/:id` | Private | Delete task |
| GET | `/stats` | Private | Get task stats by status |

### Other
| Endpoint | Description |
|----------|-------------|
| `GET /health` | Health check |
| `GET /api-docs` | Swagger UI |

---

## 🔐 Authentication

All protected routes require a `Bearer` token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

---

## 👥 Roles

| Role | Permissions |
|------|-------------|
| `user` | CRUD own tasks, view own profile |
| `admin` | CRUD all tasks, view all users, delete any task |

---

## 📚 API Documentation

Swagger UI is auto-generated and served at:
```
http://localhost:5000/api-docs
```

Click "Authorize" and paste your JWT token as `Bearer <token>`.

---

## 🗃️ Database Schema

### User
```js
{
  name: String,
  email: String (unique),
  password: String (bcrypt hashed),
  role: "user" | "admin",
  isActive: Boolean,
  createdAt, updatedAt
}
```

### Task
```js
{
  title: String,
  description: String,
  status: "todo" | "in-progress" | "done",
  priority: "low" | "medium" | "high",
  dueDate: Date,
  createdBy: ObjectId (User ref),
  assignedTo: ObjectId (User ref),
  createdAt, updatedAt
}
```

---

## 🛡️ Security Features

- ✅ **bcrypt** password hashing (12 salt rounds)
- ✅ **JWT** with expiry and secure verification
- ✅ **Helmet** — secure HTTP headers
- ✅ **CORS** — origin-restricted
- ✅ **Rate limiting** — 100 req / 15 min per IP
- ✅ **Joi** — input validation and sanitization
- ✅ **Role-based guards** — 403 for unauthorized roles

---

## 📈 Scalability Notes

### Current Architecture
- **Modular** structure — easy to add new entities (products, notes, etc.)
- **API versioning** (`/api/v1/`) — non-breaking future versions
- **Indexed DB queries** — Task collection indexed on `createdBy + status`
- **Pagination** built into all list endpoints

### Production Scaling Path

| Concern | Solution |
|---------|----------|
| **Traffic** | Horizontal scaling with PM2 cluster mode or Kubernetes |
| **Caching** | Redis for JWT blacklisting, session caching, and frequent queries |
| **DB** | MongoDB Atlas auto-scaling, read replicas for heavy reads |
| **Services** | Break into microservices: Auth Service, Task Service, Notification Service |
| **CDN** | Serve frontend via Cloudflare/Vercel edge |
| **Load Balancing** | AWS ALB / Nginx upstream to multiple Node instances |
| **Logging** | Winston + ELK Stack (Elasticsearch, Logstash, Kibana) or Datadog |
| **Monitoring** | Prometheus + Grafana, Sentry for error tracking |
| **CI/CD** | GitHub Actions → Docker image → Deploy to ECS/GKE |

### Optional Enhancements (Production-Ready)
- Docker + docker-compose for containerized deployment
- Redis caching layer for task list queries
- Websocket support for real-time task updates
- Email verification on registration
- Refresh tokens for long-lived sessions

---

## 🐳 Docker (Optional)

```bash
# Build and run both services
docker-compose up --build
```

---

## 📮 Postman Collection

Import `postman_collection.json` from the root of this project into Postman to get all endpoints pre-configured.

---

## 🔗 Tech Stack

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs, Joi, Swagger UI, Helmet, Morgan  
**Frontend:** React 18, Vite, Axios, React Router v6, React Hot Toast  
**Database:** MongoDB (Atlas / Local)

---

*Built as part of a Backend Developer Intern Assessment — PrimeTrade.ai*
