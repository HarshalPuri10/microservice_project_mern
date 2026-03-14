# AI Sleep Tracker – ReactJS

## Objective

### The AI Sleep Tracker aims to provide a smart sleep monitoring and improvement platform with integrated features like:
1. Sleep tracking & sound recording
2. AI-based sleep analysis
3. Smart mask and wearable integrations
4. Provider-patient appointments
5. Real-time communication (chat, audio, video)
6. Content delivery (music, articles)
7. Subscription-based model with admin control
8. Offline sync support

## Project Flow
### User/Patient (Mobile App)
   - Onboarding & Profile Setup
   - Questionnaires
   - Subscription Plans
   - Sleep Reports & AI Insights
   - Consult Experts
  
### Provider (Web)
    - Login/OTP/Password
    - Manage Appointments
    - Patient Management
  
### Admin (Web)
    - Plan & Subscription Control
    - User & Provider Management
    - Appointment Assignment
    - Content Management
    - AI Data Oversight
    - Feedback System

# Tech Stack & Dependencies
- Node : 20.17.0
- React: 19.1.0
- Stripe for payments
- Realm DB for offline sync (mobile side)
- Video Calling - Open Talk 
- Chat - Socket.io
- AWS S3 SDK for media storage

# How to Start Project
- git clone Repo URL
- cd sleep-tracker
- npm install
- npm start
- npm run build

# Credentials (Local/Staging)
  # Local: 
  - Provider: http://localhost:3000/ 
  - Admin: http://localhost:3000/admin-login
  # Staging:
  - Provider: https://meanstack.smartdatainc.com:9314/
  - Admin: https://meanstack.smartdatainc.com:9314/admin-login

# Project Structure
PremiereHealthcareSleepFrontend/
├── build/                   # build output (auto-generated)
├── node_modules/            # Node dependencies
├── public/                  # Static assets (index.html, favicon, etc.)
├── src/                     # Main source code directory
│   ├── Features/            # Core feature modules (components, pages)
│   ├── Interceptors/        # Axios or API request interceptors
│   ├── Redux/               # Redux slices, store setup
│   ├── Utils/               # Reusable utility functions
│   ├── App.css              # App-specific CSS
│   ├── App.js               # Main App component
│   ├── App.test.js          # Unit test for App
│   ├── index.css            # Global styles
│   ├── index.js             # App entry point
│   ├── logo.svg             # Default React logo
│   ├── reportWebVitals.js   # Performance tracking (optional)
│   └── setupTests.js        # Test setup file (Jest)
├── .env                     # Environment variables
├── .eslintignore            # ESLint ignore rules
├── .eslintrc.json           # ESLint configuration
├── .gitignore               # Git ignore rules
├── package.json             # Project metadata and scripts
├── package-lock.json        # Dependency lock file
└── README.md                # Project overview and documentation

