# AI CRM Frontend

This is the user interface for the AI-Powered CRM Dashboard, built using React and Vite for a lightning-fast development experience.

## Features

- **Modern UI:** Clean, responsive design with interactive components.
- **State Management:** Utilizes React Context and hooks for efficient state handling.
- **Data Visualization:** Charts and metrics on the dashboard to track sales performance.
- **AI Features UI:** Modals and sidebars to interact with AI-generated email drafts and lead insights.
- **Mock Mode:** Can run independently using local mock data (configured in `src/lib/services.js`) before the backend is fully wired.

## Prerequisites

- Node.js (v16+)

## Setup & Installation

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Environment Variables:**
   Create a `.env` file in the root of the `frontend` directory based on `.env.example`.
   ```env
   VITE_API_URL=http://localhost:8000/api
   ```

3. **Start the Development Server:**
   ```bash
   npm run dev
   ```
   The application will start on `http://localhost:5173`.

## Connecting to the Backend

If you are developing UI features without a running backend, the app can use mock data. 
To connect to the real backend API:
1. Ensure your backend server is running on port `8000`.
2. Check `src/lib/api.js` and `src/lib/services.js` to ensure real Axios calls are enabled instead of mock responses.

## Build for Production

To create a production-ready build:
```bash
npm run build
```
The optimized files will be generated in the `dist` directory.
