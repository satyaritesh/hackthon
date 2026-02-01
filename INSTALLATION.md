# AssignMate - Final Installation & Testing Guide

## 🎯 Complete Installation Steps

### Step 1: Install Dependencies

```bash
# Install concurrently for running both servers
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Return to root
cd ..
```

### Step 2: Verify Installation

```bash
# Run pre-flight check
node scripts/preflight-check.js
```

This will verify:
- ✅ Environment files exist
- ✅ All dependencies installed
- ✅ Critical files present
- ✅ Required packages available

---

## 🔐 Environment Configuration

### Root `.env` (Already created)
Located at: `c:\Users\rites\OneDrive\Documents\hackthon\.env`

**Verify these are set:**
```env
MONGODB_URI=your_mongodb_uri
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback
GEMINI_API_KEY=your_gemini_key
ADOBE_PDF_CLIENT_ID=your_adobe_id
ADOBE_PDF_CLIENT_SECRET=your_adobe_secret
JWT_SECRET=your_jwt_secret
PORT=5000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend `.env`
Create: `c:\Users\rites\OneDrive\Documents\hackthon\frontend\.env`

```env
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

---

## 🚀 Running the Application

### Option 1: Both Servers Together (Recommended)
```bash
npm run dev
```

### Option 2: Separate Terminals

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Expected Output

**Backend (Port 5000):**
```
✅ MongoDB Connected
✅ Auto-submit scheduler initialized
✅ Reminder scheduler initialized
🚀 Server running on port 5000
📌 Environment: development
```

**Frontend (Port 5173):**
```
VITE v5.x.x ready in xxx ms
➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

---

## ✅ Testing Checklist

### 1. Basic Connectivity Test

- [ ] Visit http://localhost:5000/health
  - Expected: `{"status":"OK",...}`
- [ ] Visit http://localhost:5173
  - Expected: Landing page with "Sign in with Google Classroom" button

### 2. Authentication Flow

- [ ] Click "Sign in with Google Classroom"
- [ ] Complete Google OAuth (requires Google Cloud Console setup)
- [ ] Redirect to dashboard
- [ ] User profile shows in sidebar

### 3. Google Classroom Integration (Requires real Google Classroom account)

- [ ] Click "Sync Classroom" button
- [ ] Assignments populate in dashboard
- [ ] Navigate to "Pending Assignments"
- [ ] Click on an assignment to view details

### 4. AI Generation

- [ ] Open any assignment
- [ ] Click "Generate with AI"
- [ ] Wait for generation (15-30 seconds)
- [ ] Verify content appears
- [ ] Test "Regenerate" with feedback

### 5. Document Export

- [ ] From generated assignment, click "Review & Edit"
- [ ] Click "Download as PDF"
- [ ] Click "Download as DOCX"
- [ ] Verify both download successfully

### 6. Auto-Submit

- [ ] On assignment details page
- [ ] Scroll to "Auto-Submit" card
- [ ] Toggle "Enable Auto-Submit"
- [ ] Verify scheduled time displays

### 7. Notifications

- [ ] Click bell icon in header
- [ ] Check notification dropdown
- [ ] Click "Create Test Notification" (if available)
- [ ] Verify notification appears
- [ ] Test "Mark as read"
- [ ] Test "Delete"

---

## 🐛 Common Issues & Quick Fixes

### Issue: "Cannot connect to MongoDB"
```bash
# Start MongoDB
mongod

# OR use MongoDB Atlas connection string
# Update MONGODB_URI in .env
```

### Issue: "Port 5000 already in use"
```bash
# Windows - Find and kill process
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# OR change port in .env
PORT=5001
```

### Issue: "Google OAuth Error"
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. APIs & Services > Credentials
3. Add authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
4. Add authorized JavaScript origin: `http://localhost:5173`

### Issue: Frontend can't connect to backend
```bash
# Check backend is running on port 5000
# Verify VITE_API_URL in frontend/.env
VITE_API_URL=http://localhost:5000/api
```

### Issue: "Module not found" errors
```bash
# Reinstall all dependencies
cd backend && npm install
cd ../frontend && npm install
```

---

## 📊 API Endpoints Reference

### Authentication
- `GET /api/auth/google` - Start OAuth flow
- `GET /api/auth/google/callback` - OAuth callback
- `GET /api/auth/me` - Get current user (Protected)
- `POST /api/auth/logout` - Logout (Protected)

### Assignments
- `POST /api/assignments/sync` - Sync from Google Classroom (Protected)
- `GET /api/assignments` - Get all assignments (Protected)
- `GET /api/assignments/pending` - Get pending (Protected)
- `GET /api/assignments/:id` - Get single assignment (Protected)
- `POST /api/assignments/:id/auto-submit/enable` - Enable auto-submit (Protected)

### AI Generation
- `POST /api/ai/generate/:assignmentId` - Generate content (Protected)
- `POST /api/ai/regenerate/:documentId` - Regenerate (Protected)
- `GET /api/ai/documents/:assignmentId` - Get all versions (Protected)
- `POST /api/ai/generate-pdf/:documentId` - Generate PDF (Protected)
- `POST /api/ai/generate-docx/:documentId` - Generate DOCX (Protected)

### Notifications
- `GET /api/notifications` - Get all notifications (Protected)
- `GET /api/notifications/unread-count` - Get unread count (Protected)
- `PUT /api/notifications/:id/read` - Mark as read (Protected)
- `POST /api/notifications/test` - Create test notification (Protected)

---

## 🎨 Project Structure Overview

```
hackthon/
├── backend/
│   ├── config/          # Database, Google, Gemini configs
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   ├── services/        # Business logic
│   ├── middleware/      # Auth & error handling
│   └── server.js        # Express app entry
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   ├── lib/         # Utilities & API client
│   │   └── App.jsx      # Router setup
│   └── index.html
├── scripts/
│   └── preflight-check.js  # Installation verification
├── .env                 # Backend environment
├── QUICKSTART.md        # Quick start guide
├── DEBUGGING.md         # Troubleshooting guide
└── README.md            # Project overview
```

---

## 🎓 Features Summary

### Core Features (100% Complete)
- ✅ **Google OAuth 2.0** - Secure authentication
- ✅ **Google Classroom Sync** - Auto-fetch assignments
- ✅ **AI Content Generation** - Gemini-powered writing
- ✅ **PDF/DOCX Export** - Professional documents
- ✅ **Auto-Submit** - Schedule submissions
- ✅ **Smart Notifications** - Due date reminders
- ✅ **Dark Mode** - Theme toggle
- ✅ **Responsive Design** - Mobile-friendly

### Under the Hood
- ✅ **Cron Jobs** - Auto-submit & reminder schedulers
- ✅ **JWT Authentication** - Secure sessions
- ✅ **MongoDB** - Data persistence
- ✅ **React Query** - Smart caching
- ✅ **Framer Motion** - Smooth animations
- ✅ **Error Handling** - Comprehensive error boundaries

---

## 📈 Performance Notes

- **AI Generation**: 15-30 seconds per assignment
- **PDF Generation**: 2-5 seconds
- **Google Classroom Sync**: 5-10 seconds (depends on # of courses)
- **Page Load**: < 1 second (after build)

---

## 🚀 Deployment (When Ready)

### Frontend → Vercel
```bash
cd frontend
npm run build
vercel --prod
```

### Backend → Railway/Render
1. Push code to GitHub
2. Connect to Railway or Render
3. Set environment variables
4. Deploy

### Production Checklist
- [ ] Update Google OAuth redirect URIs
- [ ] Use MongoDB Atlas for production
- [ ] Set NODE_ENV=production
- [ ] Update CORS allowed origins
- [ ] Enable rate limiting
- [ ] Set up monitoring (Sentry, LogRocket)

---

## 🎉 You're Ready!

Your AssignMate application is fully built and ready to test. Follow the steps above to get started!

**Questions? Check:**
- [DEBUGGING.md](./DEBUGGING.md) for troubleshooting
- [README.md](./README.md) for project overview
- [QUICKSTART.md](./QUICKSTART.md) for quick reference

**Good luck with your hackathon! 🚀**
