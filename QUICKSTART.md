# AssignMate - Quick Start Guide

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- Google Cloud Console project with APIs enabled
- Adobe PDF Services credentials
- Google Gemini API key

---

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Ensure `.env` file in the root directory has all required values:

```env
# Database
MONGODB_URI=your_mongodb_connection_string

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Adobe PDF Services
ADOBE_PDF_CLIENT_ID=your_adobe_client_id
ADOBE_PDF_CLIENT_SECRET=your_adobe_client_secret

# JWT
JWT_SECRET=your_random_secret_key

# Server
PORT=5000
NODE_ENV=development

# Frontend
FRONTEND_URL=http://localhost:5173
```

Frontend `.env` file (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

### 3. Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable APIs:
   - Google Classroom API
   - Google Drive API
   - Google+ API
3. Create OAuth 2.0 credentials
4. Add authorized redirect URI: `http://localhost:5000/api/auth/google/callback`
5. Add authorized JavaScript origin: `http://localhost:5173`

---

## 🏃 Running the Application

### Option 1: Run Both Servers Separately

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

### Option 2: Run from Root (if configured)
```bash
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000

---

## ✅ Testing Checklist

### 1. Authentication Flow
- [ ] Visit http://localhost:5173
- [ ] Click "Sign in with Google Classroom"
- [ ] Complete Google OAuth flow
- [ ] Verify redirect to dashboard
- [ ] Check JWT token in localStorage

### 2. Google Classroom Integration
- [ ] Click "Sync Classroom" button
- [ ] Verify assignments appear in dashboard
- [ ] Check pending assignments page
- [ ] Check completed assignments page
- [ ] Verify assignment details page loads

### 3. AI Generation
- [ ] Open an assignment
- [ ] Click "Generate with AI"
- [ ] Optional: Add custom instructions
- [ ] Wait for generation (should see loading state)
- [ ] Verify generated content appears
- [ ] Test regenerate with feedback

### 4. Document Export
- [ ] From Assignment Details, click "Review & Edit"
- [ ] Click "Download as PDF"
- [ ] Verify PDF downloads correctly
- [ ] Click "Download as DOCX"
- [ ] Verify DOCX downloads correctly
- [ ] Test edit mode and save changes

### 5. Auto-Submit Feature
- [ ] Open assignment with due date
- [ ] Toggle "Enable Auto-Submit"
- [ ] Verify scheduled time displays
- [ ] Check assignment model updated in database

### 6. Notifications
- [ ] Check notification center (bell icon)
- [ ] Verify unread badge shows count
- [ ] Click notification
- [ ] Verify navigation works
- [ ] Test "Mark all read" button
- [ ] Test delete notification

---

## 🐛 Common Issues & Solutions

### Issue: MongoDB Connection Error
**Solution**: 
- Ensure MongoDB is running locally: `mongod`
- Or use MongoDB Atlas connection string

### Issue: Google OAuth Error
**Solution**:
- Verify redirect URI in Google Cloud Console
- Check GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET
- Ensure APIs are enabled

### Issue: Port Already in Use
**Solution**:
```bash
# Kill process on port 5000 (backend)
npx kill-port 5000

# Kill process on port 5173 (frontend)
npx kill-port 5173
```

### Issue: CORS Errors
**Solution**:
- Check FRONTEND_URL in backend .env
- Verify CORS configuration in server.js

### Issue: Scheduler Not Running
**Solution**:
- Check MongoDB connection
- Verify cron job initialized in server logs
- Should see: "✅ Auto-submit scheduler initialized"

---

## 📊 Monitoring

### Backend Logs
Watch for these success messages:
```
✅ MongoDB Connected
✅ Auto-submit scheduler initialized
✅ Reminder scheduler initialized
🚀 Server running on port 5000
```

### Database Verification
```bash
# Connect to MongoDB
mongo

# Or with MongoDB Compass
# View collections: users, assignments, generateddocuments, notifications
```

---

## 🧪 API Testing with Postman/ThunderClient

### Test Endpoints

1. **Health Check**
   - GET http://localhost:5000/health
   - Should return: `{"status": "OK"}`

2. **Get User Info** (Protected)
   - GET http://localhost:5000/api/auth/me
   - Headers: `Authorization: Bearer <your_jwt_token>`

3. **Sync Assignments** (Protected)
   - POST http://localhost:5000/api/assignments/sync
   - Headers: `Authorization: Bearer <your_jwt_token>`

4. **Create Test Notification** (Protected)
   - POST http://localhost:5000/api/notifications/test
   - Headers: `Authorization: Bearer <your_jwt_token>`

---

## 🎯 Next Steps After Testing

1. **Fix any bugs** found during testing
2. **Add error boundaries** in React components
3. **Optimize performance** (lazy loading, code splitting)
4. **Add loading skeletons** for better UX
5. **Prepare for deployment**

---

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd frontend
npm run build
# Deploy to Vercel
vercel --prod
```

### Backend (Railway/Render)
1. Push code to GitHub
2. Connect repository to Railway/Render
3. Set environment variables
4. Deploy

### Environment Variables for Production
- Update redirect URIs in Google Cloud Console
- Use MongoDB Atlas for production database
- Update FRONTEND_URL and GOOGLE_REDIRECT_URI

---

## 📞 Support

If you encounter issues:
1. Check the console logs (browser and terminal)
2. Verify all environment variables are set
3. Ensure all dependencies are installed
4. Check MongoDB connection

---

**Happy Coding! 🎉**
