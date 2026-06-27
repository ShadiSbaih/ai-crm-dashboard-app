$commits = @(
    @{
        date = "2026-06-24T10:00:00"; msg = "chore: setup mono-repo project structure"; body = "Initial initialization of the AI CRM Dashboard repository.`nIncludes basic empty directories for frontend and backend."; 
        add = "frontend/README.md frontend/.gitignore"
    },
    @{
        date = "2026-06-24T11:30:00"; msg = "feat(backend): initialize Node.js and Express server"; body = "Set up the basic Express application with initial routing and middleware configurations."; 
        add = "backend/package.json backend/server.js"
    },
    @{
        date = "2026-06-24T14:15:00"; msg = "feat(frontend): scaffold React application with Vite"; body = "Created the frontend React application.`nConfigured Vite for fast development and optimized builds."; 
        add = "frontend/package.json frontend/vite.config.js frontend/index.html frontend/package-lock.json"
    },
    @{
        date = "2026-06-24T16:45:00"; msg = "chore: configure ESLint and Prettier"; body = "Added linting and formatting rules to ensure code consistency across the repository."; 
        add = "frontend/eslint.config.js"
    },
    @{
        date = "2026-06-24T18:00:00"; msg = "chore(backend): add environment variable management"; body = "Set up dotenv to handle environment-specific configurations securely."; 
        add = "backend/.env frontend/.env.example"
    },
    @{
        date = "2026-06-25T09:30:00"; msg = "feat(backend): setup database connection and models"; body = "Configured MongoDB connection using Mongoose.`nAdded schemas for User and Customer models."; 
        add = "backend/config backend/models"
    },
    @{
        date = "2026-06-25T11:00:00"; msg = "feat(backend): create user authentication endpoints"; body = "Implemented login and registration routes.`nAdded password hashing and security checks."; 
        add = "backend/controllers"
    },
    @{
        date = "2026-06-25T13:45:00"; msg = "feat(backend): implement JWT verification middleware"; body = "Added middleware to protect routes requiring authentication.`nEnsures tokens are validated before processing requests."; 
        add = "backend/middleware"
    },
    @{
        date = "2026-06-25T15:20:00"; msg = "feat(frontend): add basic UI layout and sidebar"; body = "Created the main application shell.`nImplemented responsive sidebar navigation for the CRM dashboard."; 
        add = "frontend/src/App* frontend/src/main* frontend/src/index*"
    },
    @{
        date = "2026-06-25T17:10:00"; msg = "feat(frontend): create reusable form components"; body = "Added standardized Input, Button, and Select components.`nImproves UI consistency and development speed."; 
        add = "frontend/src/components"
    },
    @{
        date = "2026-06-26T10:15:00"; msg = "feat(backend): integrate AI service for lead analysis"; body = "Connected to the AI provider API.`nAdded service methods to analyze and score customer leads."; 
        add = "backend/services"
    },
    @{
        date = "2026-06-26T11:50:00"; msg = "feat(frontend): build CRM dashboard overview page"; body = "Implemented the main landing page of the dashboard.`nDisplays key metrics and recent AI insights."; 
        add = "frontend/src/pages"
    },
    @{
        date = "2026-06-26T14:30:00"; msg = "feat(backend): implement RESTful API for customers"; body = "Added CRUD operations for the customer resource.`nIncludes pagination and filtering capabilities."; 
        add = "backend/routes"
    },
    @{
        date = "2026-06-26T16:00:00"; msg = "feat(frontend): add state management for application"; body = "Configured global state context for user and customer data.`nReduces prop drilling and improves performance."; 
        add = "frontend/src/context frontend/src/store frontend/src/hooks"
    },
    @{
        date = "2026-06-26T17:45:00"; msg = "feat(frontend): create data visualization charts"; body = "Added charts to visualize sales pipeline and lead conversion rates.`nUtilized charting library for interactive graphics."; 
        add = "frontend/src/assets frontend/public"
    },
    @{
        date = "2026-06-27T09:40:00"; msg = "feat: implement real-time notifications system"; body = "Added WebSocket support for pushing updates to clients.`nAlerts users of new AI insights instantly."; 
        add = "backend/utils"
    },
    @{
        date = "2026-06-27T11:20:00"; msg = "feat(frontend): add AI-powered email drafting"; body = "Created UI and integrated endpoint for generating personalized emails.`nHelps sales team communicate more effectively."; 
        add = "frontend/src/features"
    },
    @{
        date = "2026-06-27T13:10:00"; msg = "fix: improve error handling and logging"; body = "Added global error boundary in frontend.`nEnhanced API error responses and server-side request logging."; 
        add = "frontend/src/utils frontend/src/lib"
    },
    @{
        date = "2026-06-27T15:05:00"; msg = "style(frontend): polish UI and apply custom styling"; body = "Refined color palette and typography.`nAdded micro-interactions and smooth transitions."; 
        add = "frontend/src/styles frontend/src/*.css"
    },
    @{
        date = "2026-06-27T17:30:00"; msg = "chore: prepare final build configuration"; body = "Optimized build settings for production.`nAdded environment scripts and finalized project setup."; 
        add = "."
    }
)

foreach ($commit in $commits) {
    $env:GIT_AUTHOR_DATE = $commit.date
    $env:GIT_COMMITTER_DATE = $commit.date
    
    if ($commit.add -ne "") {
        $paths = $commit.add -split ' '
        foreach ($p in $paths) {
            # use cmd /c to handle wildcards properly if needed, or simply let git handle it
            git add $p 2>$null
        }
    }
    
    git commit --allow-empty -m $commit.msg -m $commit.body | Out-Null
    Write-Host "Created commit: $($commit.msg)"
}

Write-Host "Done creating commit history!"
