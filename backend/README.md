# Backend - AI Mental Wellness Appointment System

## Setup

1. Install dependencies:
   ```sh
bun install
```
2. Create a `.env` file in the backend directory with the following:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/mental_wellness
   JWT_SECRET=your_jwt_secret
   ```
3. Start the server:
   ```sh
bun run index.ts
```

## Features
- Express.js API
- MongoDB (Mongoose)
- JWT Auth
- CORS
- AI Chatbot endpoint (coming soon)

This project was created using `bun init` in bun v1.2.15. [Bun](https://bun.sh) is a fast all-in-one JavaScript runtime.
