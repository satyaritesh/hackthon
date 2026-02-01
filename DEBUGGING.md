# AssignMate - Known Issues & Fixes

## ✅ Fixed Issues

### 1. Missing Imports
- ✅ Added `Assignment` model import to `assignments.routes.js`
- ✅ Added `format` from `date-fns` to `AssignmentDetails.jsx`
- ✅ Fixed field names in `reminderScheduler.js` to match Notification model

### 2. Dependencies
- ✅ Installed `node-cron` for schedulers
- ✅ Installed `docx` for document generation
- ✅ Installed `concurrently` for running both servers

---

## 🔧 Pre-Launch Checklist

### Backend Setup

**1. Install Dependencies**
```bash
cd backend
npm install
```

**Required packages:**
- express
- mongoose
- cors
- helmet
- express-rate-limit
- dotenv
- jsonwebtoken
- bcryptjs
- googleapis
- @google/generative-ai
- @adobe/pdfservices-node-sdk
- node-cron
- docx
- nodemon (dev)

**2. Environment Variables**
Ensure `.env` file has all required values:
```env
MONGODB_URI=mongodb://localhost:27017/assignmate
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback
GEMINI_API_KEY=your_gemini_key
ADOBE_PDF_CLIENT_ID=your_adobe_id
ADOBE_PDF_CLIENT_SECRET=your_adobe_secret
JWT_SECRET=your_secret_key
PORT=5000
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
```

**3. MongoDB Connection**
- Start MongoDB: `mongod`
- Or use MongoDB Atlas connection string

### Frontend Setup

**1. Install Dependencies**
```bash
cd frontend
npm install
```

**Required packages:**
- react
- react-dom
- react-router-dom
- @tanstack/react-query
- axios
- framer-motion
- sonner
- lucide-react
- date-fns
- tailwindcss
- @vitejs/plugin-react

**2. Environment Variables**
Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

---

## 🐛 Common Errors & Solutions

### Error: "Cannot find module 'Assignment'"
**Fix:** Added `const Assignment = require('../models/Assignment')` to routes

### Error: "format is not defined"
**Fix:** Added `import { format } from 'date-fns'` to components using date formatting

### Error: "MongoDB connection failed"
**Solution:**
```bash
# Start MongoDB locally
mongod

# Or use MongoDB Atlas
# Update MONGODB_URI in .env with Atlas connection string
```

### Error: "Google OAuth redirect_uri_mismatch"
**Solution:**
1. Go to Google Cloud Console
2. Navigate to Credentials
3. Add `http://localhost:5000/api/auth/google/callback` to authorized redirect URIs
4. Add `http://localhost:5173` to authorized JavaScript origins

### Error: "Port 5000 already in use"
**Solution:**
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change PORT in .env
PORT=5001
```

### Error: "CORS policy blocked"
**Solution:** Verify FRONTEND_URL in backend `.env` matches your frontend URL

---

## 🧪 Testing Steps

### 1. Backend Health Check
```bash
# Start backend
cd backend && npm run dev

# In another terminal, test health endpoint
curl http://localhost:5000/health
# Expected: {"status":"OK"}
```

### 2. Frontend Build Check
```bash
# Start frontend
cd frontend && npm run dev

# Visit http://localhost:5173
# Should see landing page
```

### 3. Database Check
```bash
# Connect to MongoDB
mongo

# Or use MongoDB Compass
# Verify database "assignmate" exists
```

### 4. API Routes Check
All protected routes require JWT token. Get token by:
1. Login via frontend
2. Check localStorage for 'token'
3. Use in Authorization header: `Bearer <token>`

---

## 📋 Development Workflow

### Start Development
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev

# Terminal 3 - MongoDB (if local)
mongod
```

### Run Both Together
```bash
# From root directory
npm run dev
```

---

## 🚨 Critical Checks Before Testing

- [ ] MongoDB is running
- [ ] All environment variables are set
- [ ] Google OAuth credentials are configured
- [ ] Gemini API key is valid
- [ ] Both servers start without errors
- [ ] No port conflicts (5000, 5173)
- [ ] CORS is properly configured

---

## 📞 Debugging Tips

### Enable Debug Logs
```javascript
// In backend files
console.log('Debug:', variableName);

// In frontend files
console.log('State:', state);
```

### Check Network Requests
1. Open browser DevTools (F12)
2. Go to Network tab
3. Filter by XHR/Fetch
4. Verify API calls are successful

### Monitor Backend Logs
Backend console will show:
- ✅ MongoDB Connected
- ✅ Auto-submit scheduler initialized
- ✅ Reminder scheduler initialized
- 🚀 Server running on port 5000

---

## 🎯 Quick Test Checklist

After starting both servers:

1. **Landing Page**
   - [ ] Visit http://localhost:5173
   - [ ] See landing page properly styled
   - [ ] "Sign in with Google" button visible

2. **Authentication**
   - [ ] Click sign in button
   - [ ] Redirects to Google OAuth
   - [ ] After auth, redirects to dashboard

3. **Dashboard**
   - [ ] See user info in sidebar
   - [ ] Stats cards display
   - [ ] Navigation works

4. **Sync & Assignments**
   - [ ] Click "Sync Classroom"
   - [ ] Assignments appear
   - [ ] Can click on assignment

5. **AI Generation**
   - [ ] Open assignment
   - [ ] Click "Generate with AI"
   - [ ] Content appears

6. **Notifications**
   - [ ] Bell icon shows badge
   - [ ] Click to open dropdown
   - [ ] Notifications display

---

**Note:** Some features require actual Google Classroom enrollment and assignments to fully test.
