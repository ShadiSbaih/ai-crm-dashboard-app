# AI-Powered CRM Dashboard

Welcome to the AI-Powered CRM Dashboard project! This is a modern, full-stack Customer Relationship Management (CRM) application that integrates Artificial Intelligence to provide intelligent lead scoring, email drafting, and sales insights.

## Project Structure

This repository is structured as a monorepo containing two main parts:

- **/frontend**: A React application built with Vite, utilizing modern state management and beautiful UI components.
- **/backend**: A Node.js and Express server that handles API requests, database interactions (MongoDB), and integrates with AI services.

## Features

- 🤖 **AI Lead Analysis:** Automatically score and summarize leads to prioritize sales efforts.
- 📧 **AI Email Drafting:** Generate personalized, context-aware emails for leads and contacts.
- 📊 **Interactive Dashboard:** Beautiful charts and metrics to track pipeline value and conversion rates.
- 🔒 **Secure Authentication:** JWT-based user authentication and protected routes.
- ⚡ **Real-Time UI:** Fast and responsive user interface built with React.

## Getting Started

To run this project locally, you will need to start both the frontend and backend servers.

### 1. Backend Setup
Navigate to the `backend` directory and follow the instructions in the [Backend README](./backend/README.md).

```bash
cd backend
npm install
npm run dev
```

### 2. Frontend Setup
Navigate to the `frontend` directory and follow the instructions in the [Frontend README](./frontend/README.md).

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

You will need to set up `.env` files in both the frontend and backend directories. Please refer to `.env.example` inside those directories for the required keys.
