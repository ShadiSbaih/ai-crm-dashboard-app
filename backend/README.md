# AI CRM Backend

This is the backend service for the AI-Powered CRM Dashboard. It provides a RESTful API built with Node.js, Express, and MongoDB.

## Features

- **Authentication:** JWT-based user registration and login.
- **RESTful Endpoints:** Full CRUD operations for Leads, Contacts, Notes, and Tasks.
- **AI Integration:** Specialized endpoints to communicate with AI providers for lead summaries, email drafting, and sales insights.
- **Data Validation:** Robust error handling and input validation.

## Prerequisites

- Node.js (v16+)
- MongoDB (Local instance or MongoDB Atlas)

## Setup & Installation

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Environment Variables:**
   Create a `.env` file in the root of the `backend` directory.
   ```env
   PORT=8000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret_key
   AI_PROVIDER_API_KEY=your_ai_api_key
   ```

3. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   The server will start on `http://localhost:8000`.

## Directory Structure

- `/config`: Database and server configurations.
- `/controllers`: Request handlers for different routes.
- `/middleware`: Custom middleware (authentication, error handling).
- `/models`: Mongoose database schemas.
- `/routes`: Express route definitions.
- `/services`: Business logic and external API integrations (e.g., AI service).
- `/utils`: Helper functions and utilities.
