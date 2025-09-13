# Technical Architecture Diagram

## 🏗️ **High-Level Architecture**

```mermaid
graph TB
    subgraph "Client Layer"
        A[Web Browser]
        B[Mobile App - Future]
    end
    
    subgraph "Frontend Layer"
        C[React App - Port 3000]
        D[Vite Dev Server]
        E[Material-UI Components]
        F[Context API State]
    end
    
    subgraph "API Gateway Layer"
        G[Load Balancer - Nginx]
        H[Rate Limiting]
        I[CORS Middleware]
    end
    
    subgraph "Backend Layer - Port 5000"
        J[Express.js Server]
        K[JWT Authentication]
        L[Request Validation]
        M[Error Handling]
    end
    
    subgraph "Service Layer"
        N[Auth Service]
        O[Appointment Service]
        P[Chat Service]
        Q[Admin Service]
        R[Therapist Service]
    end
    
    subgraph "Data Layer"
        S[MongoDB - Port 27017]
        T[User Collection]
        U[Appointment Collection]
        V[Chat Collection]
        W[Therapist Collection]
    end
    
    subgraph "Real-time Layer"
        X[WebSocket Server]
        Y[Socket.IO]
        Z[Event Broadcasting]
    end
    
    A --> G
    B --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
    L --> M
    M --> N
    M --> O
    M --> P
    M --> Q
    M --> R
    N --> S
    O --> S
    P --> S
    Q --> S
    R --> S
    P --> X
    X --> Y
    Y --> Z
    Z --> A
```

## 🔄 **Data Flow Architecture**

### **1. Authentication Flow**
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Auth Service
    participant D as Database
    participant J as JWT Service
    
    U->>F: Login Credentials
    F->>A: POST /api/auth/login
    A->>D: Query User
    D->>A: User Data
    A->>J: Generate JWT
    J->>A: JWT Token
    A->>F: Token + User Data
    F->>U: Success Response
```

### **2. Appointment Booking Flow**
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant T as Therapist Service
    participant A as Appointment Service
    participant D as Database
    participant W as WebSocket
    
    U->>F: Select Therapist & Slot
    F->>T: GET /api/therapist/slots
    T->>D: Query Available Slots
    D->>T: Slot Data
    T->>F: Available Slots
    F->>U: Display Slots
    U->>F: Book Appointment
    F->>A: POST /api/appointments
    A->>D: Create Appointment
    A->>D: Update Therapist Slots
    D->>A: Success
    A->>W: Broadcast Update
    W->>F: Real-time Update
    A->>F: Confirmation
    F->>U: Booking Success
```

### **3. Chat System Flow**
```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant C as Chat Service
    participant D as Database
    participant W as WebSocket
    participant TH as Therapist
    
    U->>F: Send Message
    F->>W: Emit Message
    W->>C: Process Message
    C->>D: Store Message
    D->>C: Success
    C->>W: Broadcast to Therapist
    W->>TH: Real-time Message
    TH->>F: Send Response
    F->>W: Emit Response
    W->>C: Process Response
    C->>D: Store Response
    D->>C: Success
    C->>W: Broadcast to User
    W->>U: Real-time Response
```

## 🧩 **Component Architecture**

### **Frontend Components Structure**
```
src/
├── App.tsx                 # Main Application Component
├── main.tsx               # Application Entry Point
├── context/
│   ├── AuthContext.tsx    # Authentication State
│   └── ThemeContext.tsx   # Theme Management
├── pages/
│   ├── HomePage.tsx       # Landing Page
│   ├── Login.tsx          # Login Form
│   └── Register.tsx       # Registration Form
├── panels/
│   ├── UserPanel.tsx      # User Dashboard
│   ├── TherapistPanel.tsx # Therapist Dashboard
│   └── AdminPanel.tsx     # Admin Dashboard
└── utils/
    ├── api.ts             # API Utilities
    └── helpers.ts         # Helper Functions
```

### **Backend Services Structure**
```
backend/
├── index.ts              # Server Entry Point
├── routes/
│   ├── auth.ts           # Authentication Routes
│   ├── therapist.ts      # Therapist Routes
│   ├── appointments.ts   # Appointment Routes
│   ├── chatbot.ts        # Chat Routes
│   ├── admin.ts          # Admin Routes
│   └── therapistCollab.ts # Collaboration Routes
├── models/
│   ├── User.ts           # User Model
│   ├── Appointment.ts    # Appointment Model
│   ├── Chat.ts           # Chat Model
│   ├── CollabThread.ts   # Collaboration Model
│   └── EscalatedChat.ts  # Escalation Model
├── middleware/
│   ├── auth.ts           # Authentication Middleware
│   └── validation.ts     # Input Validation
└── utils/
    ├── database.ts       # Database Connection
    └── jwt.ts            # JWT Utilities
```

## 🔐 **Security Architecture**

### **Authentication Layers**
```
┌─────────────────────────────────────┐
│           Client Layer              │
│  ┌─────────────────────────────┐    │
│  │     JWT Token Storage       │    │
│  │   (localStorage/session)    │    │
│  └─────────────────────────────┘    │
└─────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────┐
│         API Gateway Layer           │
│  ┌─────────────────────────────┐    │
│  │      CORS Protection        │    │
│  │    Rate Limiting            │    │
│  └─────────────────────────────┘    │
└─────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────┐
│         Backend Layer               │
│  ┌─────────────────────────────┐    │
│  │    JWT Verification         │    │
│  │   Role-based Access         │    │
│  │   Input Validation          │    │
│  └─────────────────────────────┘    │
└─────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────┐
│         Database Layer              │
│  ┌─────────────────────────────┐    │
│  │   Password Hashing          │    │
│  │   Data Encryption           │    │
│  │   Access Control            │    │
│  └─────────────────────────────┘    │
└─────────────────────────────────────┘
```

## 📊 **Database Schema Architecture**

### **Collections Relationship**
```mermaid
erDiagram
    USERS {
        ObjectId _id
        String name
        String email
        String password
        String role
        Date lastLogin
        Date lastActivity
        Date createdAt
        Date updatedAt
    }
    
    APPOINTMENTS {
        ObjectId _id
        ObjectId userId
        ObjectId therapistId
        String slot
        String status
        String notes
        Date createdAt
        Date updatedAt
    }
    
    CHATS {
        ObjectId _id
        ObjectId userId
        ObjectId therapistId
        Array messages
        String status
        Date createdAt
        Date updatedAt
    }
    
    COLLAB_THREADS {
        ObjectId _id
        ObjectId therapistId
        String title
        String content
        Date createdAt
        Date updatedAt
    }
    
    ESCALATED_CHATS {
        ObjectId _id
        ObjectId chatId
        String reason
        String priority
        Date escalatedAt
        Date resolvedAt
    }
    
    USERS ||--o{ APPOINTMENTS : "books"
    USERS ||--o{ CHATS : "participates"
    USERS ||--o{ COLLAB_THREADS : "creates"
    CHATS ||--o| ESCALATED_CHATS : "escalates"
```

## 🚀 **Deployment Architecture**

### **Development Environment**
```
┌─────────────────────────────────────────────────────────┐
│                    Development                          │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │
│  │   Frontend  │    │   Backend   │    │  MongoDB    │  │
│  │  Port 3000  │◄──►│  Port 5000  │◄──►│ Port 27017  │  │
│  │             │    │             │    │             │  │
│  │  React App  │    │ Express.js  │    │   Local     │  │
│  │   + Vite    │    │  + Bun      │    │  Database   │  │
│  └─────────────┘    └─────────────┘    └─────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### **Production Environment**
```
┌─────────────────────────────────────────────────────────┐
│                    Production                           │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │
│  │     CDN     │    │ Load Balancer│    │ Application │  │
│  │   (Cloud)   │    │   (Nginx)   │    │   Servers   │  │
│  │             │    │             │    │             │  │
│  │ Static Files│    │ Port 80/443 │    │ Auto-scaling│  │
│  └─────────────┘    └─────────────┘    └─────────────┘  │
│           │                   │                   │      │
│           ▼                   ▼                   ▼      │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │
│  │ API Gateway │    │   Caching   │    │  Database   │  │
│  │ (Rate Limit)│    │   (Redis)   │    │   Cluster   │  │
│  │             │    │             │    │             │  │
│  │ Auth/Throttle│   │ Session Mgmt│    │ Replica Set │  │
│  └─────────────┘    └─────────────┘    └─────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## 🔄 **State Management Architecture**

### **Frontend State Flow**
```
┌─────────────────────────────────────────────────────────┐
│                 State Management                       │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │
│  │   Context   │    │   Local     │    │   Server    │  │
│  │    API      │    │   State     │    │   State     │  │
│  │             │    │             │    │             │  │
│  │ AuthContext │    │ Form State  │    │ User Data   │  │
│  │ ThemeContext│    │ UI State    │    │ Appointments│  │
│  └─────────────┘    └─────────────┘    └─────────────┘  │
│           │                   │                   │      │
│           ▼                   ▼                   ▼      │
│  ┌─────────────────────────────────────────────────────┐  │
│  │              Component Tree                        │  │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐            │  │
│  │  │   App   │  │  Pages  │  │ Panels  │            │  │
│  │  └─────────┘  └─────────┘  └─────────┘            │  │
│  └─────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

## 📈 **Performance Architecture**

### **Caching Strategy**
```
┌─────────────────────────────────────────────────────────┐
│                   Caching Layers                       │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │
│  │   Browser   │    │   CDN       │    │   Server    │  │
│  │   Cache     │    │   Cache     │    │   Cache     │  │
│  │             │    │             │    │             │  │
│  │ Static Assets│   │ Global CDN  │    │ Redis Cache │  │
│  │ Local Storage│   │ API Response│    │ Session Data│  │
│  └─────────────┘    └─────────────┘    └─────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### **Load Balancing Strategy**
```
┌─────────────────────────────────────────────────────────┐
│                 Load Balancing                         │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │
│  │   Client    │    │ Load Balancer│    │   Server 1  │  │
│  │   Request   │───►│   (Nginx)   │───►│  Port 5000  │  │
│  │             │    │             │    │             │  │
│  └─────────────┘    └─────────────┘    └─────────────┘  │
│                              │                          │
│                              ▼                          │
│                       ┌─────────────┐                  │
│                       │   Server 2  │                  │
│                       │  Port 5000  │                  │
│                       │             │                  │
│                       └─────────────┘                  │
└─────────────────────────────────────────────────────────┘
```

---

*This architecture diagram provides a comprehensive view of the system's technical structure, data flow, and component relationships for the mental wellness application.* 