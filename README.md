# TaskFlow - Full Stack Task Management Application

A modern, full-stack task management application built with **React**, **Spring Boot**, **PostgreSQL**, and **WebSocket** for real-time updates. Features JWT authentication, drag-and-drop task management, and a responsive UI.

## 🎯 Features

### Core Features
- ✅ **User Authentication** - JWT tokens with refresh mechanism
- ✅ **Task CRUD Operations** - Create, read, update, delete tasks
- ✅ **Task Management** - Organize tasks by status (Todo, In Progress, In Review, Done)
- ✅ **Real-time Updates** - WebSocket integration for live task notifications
- ✅ **Task Statistics** - Dashboard with task metrics and progress tracking
- ✅ **Comments System** - Add comments to tasks
- ✅ **Priority & Tags** - Categorize tasks with priority levels and custom tags
- ✅ **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- ✅ **Dark Mode** - Built-in dark/light theme toggle

### Technical Highlights
- 🔒 JWT Authentication with automatic token refresh
- 🔄 Real-time task updates via WebSocket (STOMP)
- 📱 Fully responsive Material Design UI
- 🎨 Tailwind CSS with custom component system
- 🗄️ PostgreSQL with Flyway migrations
- 🧪 Comprehensive error handling
- 🔐 CORS configuration for security
- 🐳 Docker containerization for easy deployment

## 🏗️ Project Structure

```
week8-task-manager-fullstack/
├── backend/                          # Spring Boot Backend
│   ├── src/main/java/com/taskmanager/
│   │   ├── config/                  # Spring configurations
│   │   │   ├── SecurityConfig.java
│   │   │   ├── WebSocketConfig.java
│   │   │   └── CorsConfig.java
│   │   ├── controller/              # REST Controllers
│   │   │   ├── AuthController.java
│   │   │   ├── TaskController.java
│   │   │   └── WebSocketController.java
│   │   ├── service/                 # Business Logic
│   │   │   ├── AuthService.java
│   │   │   ├── TaskService.java
│   │   │   └── WebSocketService.java
│   │   ├── security/                # JWT & Security
│   │   │   ├── JwtTokenProvider.java
│   │   │   └── JwtAuthenticationFilter.java
│   │   ├── model/
│   │   │   ├── entity/             # JPA Entities
│   │   │   ├── dto/                # Data Transfer Objects
│   │   │   └── enums/              # Enums
│   │   ├── repository/             # Spring Data JPA
│   │   └── TaskManagerApplication.java
│   ├── src/main/resources/
│   │   ├── application.yml          # Configuration
│   │   └── db/migration/            # Flyway migrations
│   ├── pom.xml
│   └── Dockerfile
│
├── frontend/                         # React TypeScript Frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout/
│   │   │   │   └── Layout.tsx
│   │   │   ├── TaskList.tsx
│   │   │   ├── TaskForm.tsx
│   │   │   └── ProtectedRoute.tsx
│   │   ├── pages/
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Tasks.tsx
│   │   │   └── Settings.tsx
│   │   ├── services/
│   │   │   ├── api.ts              # Axios config
│   │   │   ├── auth.ts             # Auth service
│   │   │   ├── tasks.ts            # Task service
│   │   │   └── websocket.ts        # WebSocket client
│   │   ├── hooks/
│   │   │   ├── useAuth.ts
│   │   │   └── useTasks.ts
│   │   ├── context/
│   │   │   ├── AuthContext.tsx
│   │   │   └── TaskContext.tsx
│   │   ├── types/
│   │   │   └── task.ts             # TypeScript types
│   │   ├── styles/
│   │   │   └── globals.css
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── Dockerfile
│   └── .env.example
│
├── .github/workflows/               # CI/CD Pipelines
│   └── ci-cd.yml
├── docker-compose.yml               # Docker Compose setup
├── README.md
└── .gitignore
```

## 🚀 Getting Started

### Prerequisites
- **Java 17+** (for backend)
- **Node.js 18+** (for frontend)
- **PostgreSQL 12+** or **Docker**
- **Maven 3.8+** (for backend)

### Option 1: Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone <repo-url>
cd week8-task-manager-fullstack

# Start all services
docker-compose up --build

# Access the application
# Frontend: http://localhost:3000
# Backend: http://localhost:8080
# Database: localhost:5432
```

### Option 2: Local Development

#### Backend Setup

```bash
cd backend

# Set environment variables
export DATABASE_URL=jdbc:postgresql://localhost:5432/taskmanagerdb
export DATABASE_USERNAME=taskmanager
export DATABASE_PASSWORD=taskmanager123
export JWT_SECRET=404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970

# Build and run
mvn clean install
mvn spring-boot:run
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start development server
npm run dev

# The app will be available at http://localhost:5173
```

## 📋 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Tasks
- `GET /api/tasks` - Get all tasks (paginated with filters)
- `GET /api/tasks/all` - Get all tasks grouped by status
- `GET /api/tasks/{id}` - Get single task
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/{id}` - Update task
- `PATCH /api/tasks/{id}/move` - Move task to different status
- `DELETE /api/tasks/{id}` - Delete task
- `GET /api/tasks/stats` - Get task statistics

### Comments
- `GET /api/tasks/{id}/comments` - Get task comments
- `POST /api/tasks/{id}/comments` - Add comment to task

### WebSocket
- Connect: `ws://localhost:8080/ws`
- Subscribe: `/topic/tasks` - Task updates
- Subscribe: `/topic/presence` - User presence
- Subscribe: `/user/queue/notifications` - Personal notifications

## 🔐 Authentication Flow

1. **Login/Register** → Receive JWT access token + refresh token
2. **API Requests** → Attach token to `Authorization: Bearer <token>`
3. **Token Expiry** → Automatically refresh using refresh token
4. **Logout** → Clear tokens from storage

### JWT Configuration
```yaml
jwt:
  secret: ${JWT_SECRET}
  expiration: 86400000       # 24 hours
  refresh-expiration: 604800000  # 7 days
```

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id BIGINT PRIMARY KEY,
  username VARCHAR(50) UNIQUE,
  email VARCHAR(100) UNIQUE,
  password VARCHAR(255),
  full_name VARCHAR(100),
  role VARCHAR(20),
  enabled BOOLEAN
);
```

### Tasks Table
```sql
CREATE TABLE tasks (
  id BIGINT PRIMARY KEY,
  title VARCHAR(255),
  description TEXT,
  status VARCHAR(20),
  priority VARCHAR(20),
  due_date TIMESTAMP,
  position INT,
  tags VARCHAR(500),
  owner_id BIGINT REFERENCES users(id),
  assignee_id BIGINT REFERENCES users(id)
);
```

### Comments Table
```sql
CREATE TABLE comments (
  id BIGINT PRIMARY KEY,
  content TEXT,
  task_id BIGINT REFERENCES tasks(id),
  author_id BIGINT REFERENCES users(id)
);
```

## 🛠️ Technology Stack

### Backend
- **Framework**: Spring Boot 3.2.0
- **Security**: Spring Security, JWT (JJWT)
- **Database**: PostgreSQL, Hibernate JPA
- **WebSocket**: Spring WebSocket with STOMP
- **Migrations**: Flyway
- **Validation**: Jakarta Bean Validation
- **Build**: Maven

### Frontend
- **Framework**: React 18.2
- **Language**: TypeScript 5.2
- **Routing**: React Router DOM v6
- **State Management**: Zustand + Context API
- **UI**: Tailwind CSS 3.4
- **HTTP Client**: Axios with interceptors
- **WebSocket**: @stomp/stompjs
- **Forms**: React Hook Form + Zod
- **Notifications**: React Hot Toast
- **Icons**: Lucide React
- **Build**: Vite 5.0

### DevOps
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **CI/CD**: GitHub Actions
- **Code Quality**: ESLint, Maven

## 📝 Environment Variables

### Backend (.env or application.yml)
```yaml
SPRING_PROFILES_ACTIVE=dev
DATABASE_URL=jdbc:postgresql://localhost:5432/taskmanagerdb
DATABASE_USERNAME=taskmanager
DATABASE_PASSWORD=taskmanager123
JWT_SECRET=your-secret-key
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8080/api
VITE_WS_URL=ws://localhost:8080/ws
```

## 🧪 Testing

### Backend Tests
```bash
cd backend
mvn clean test
```

### Frontend Tests
```bash
cd frontend
npm run test
npm run test:ui
```

## 📦 Building for Production

### Backend
```bash
cd backend
mvn clean package -DskipTests
# JAR file: target/task-manager-backend-1.0.0-SNAPSHOT.jar
```

### Frontend
```bash
cd frontend
npm run build
# Output: dist/
```

## 🚢 Deployment

### Using Docker
```bash
# Build and push to registry
docker-compose build
docker tag taskmanager-backend:latest yourregistry/taskmanager-backend:1.0.0
docker tag taskmanager-frontend:latest yourregistry/taskmanager-frontend:1.0.0

# Deploy stack
docker-compose -f docker-compose.yml up -d
```

### Cloud Platforms
- **Vercel** - Frontend deployment
- **Railway** - Full stack deployment
- **Heroku** - Alternative full stack
- **AWS** - Production deployment with RDS & ALB

## 📚 Key Features Explained

### Real-time Updates
The application uses STOMP over WebSocket for real-time task updates:
- When a task is created/updated, all connected clients receive the update
- User presence is tracked (online/offline)
- Notifications are sent to specific users

### Token Refresh
Automatic token refresh without user intervention:
- Access token: 24 hours
- Refresh token: 7 days
- Failed refresh redirects to login

### Task Status Workflow
```
TODO → IN_PROGRESS → IN_REVIEW → DONE
```

### Priority Levels
- URGENT (Red)
- HIGH (Orange)
- MEDIUM (Blue)
- LOW (Gray)

## 🐛 Troubleshooting

### Backend won't start
```bash
# Clear Maven cache
mvn clean
# Check Java version
java -version  # Should be 17+
```

### Frontend npm issues
```bash
# Clear cache
npm cache clean --force
# Reinstall
rm -rf node_modules package-lock.json
npm install
```

### WebSocket connection issues
- Ensure backend is running
- Check CORS configuration
- Verify WebSocket proxy in Vite config

### Database connection
```bash
# Test PostgreSQL connection
psql -U taskmanager -d taskmanagerdb -h localhost
```

## 📄 License

This project is open source and available under the MIT License.

## 👥 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📞 Support

For support, email support@taskflow.app or open an issue on GitHub.

## 🎓 Learning Resources

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [JWT Authentication](https://jwt.io)

---

**Built with ❤️ for task management excellence**
