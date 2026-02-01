# AssignMate

AI-Powered Google Classroom Assignment Assistant built with React, Node.js, Google Gemini AI, and MongoDB.

## 🌟 Features

- 📚 **Google Classroom Integration** - Auto-sync assignments from your courses
- 🤖 **AI Content Generation** - Generate assignment content using Google Gemini Pro
- 📄 **Document Export** - Download as PDF or DOCX with professional formatting
- ⏰ **Auto-Submit** - Schedule automatic submissions before deadlines
- 🔔 **Smart Notifications** - Get reminded about due assignments
- 🎨 **Premium UI** - Modern design with dark mode support
- 📱 **Responsive** - Works perfectly on desktop and mobile

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Google Cloud Console account
- Google Gemini API key
- Adobe PDF Services credentials

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd hackthon

# Install all dependencies
npm run install-all

# Configure environment variables
cp .env.example .env
# Edit .env with your credentials

# Start development servers
npm run dev
```

Visit http://localhost:5173 to access the application.

## 📚 Documentation

- [Quick Start Guide](./QUICKSTART.md) - Setup and testing instructions
- [Walkthrough](./walkthrough.md) - Complete feature documentation
- [Task List](./task.md) - Development progress

## 🏗️ Tech Stack

**Frontend:**
- React + Vite
- Tailwind CSS + Shadcn UI
- Framer Motion
- TanStack Query
- Axios

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- Google APIs (Classroom, Drive, OAuth)
- Google Gemini AI
- Adobe PDF Services
- Node-cron

## 📂 Project Structure

```
hackthon/
├── frontend/           # React application
│   ├── src/
│   │   ├── components/ # Reusable components
│   │   ├── pages/     # Page components
│   │   ├── lib/       # Utilities and API client
│   │   └── App.jsx    # Main app component
│   └── package.json
├── backend/           # Express server
│   ├── config/        # Configuration files
│   ├── models/        # MongoDB models
│   ├── routes/        # API routes
│   ├── services/      # Business logic
│   ├── middleware/    # Express middleware
│   └── server.js      # Entry point
├── .env              # Environment variables
└── package.json      # Root package file
```

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```env
MONGODB_URI=your_mongodb_connection
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/api/auth/google/callback
GEMINI_API_KEY=your_gemini_api_key
ADOBE_PDF_CLIENT_ID=your_adobe_client_id
ADOBE_PDF_CLIENT_SECRET=your_adobe_client_secret
JWT_SECRET=your_jwt_secret
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_WS_URL=ws://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

## 📖 API Documentation

### Authentication
- `GET /api/auth/google` - Initiate OAuth flow
- `GET /api/auth/google/callback` - OAuth callback
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Assignments
- `POST /api/assignments/sync` - Sync from Google Classroom
- `GET /api/assignments` - Get all assignments
- `GET /api/assignments/pending` - Get pending assignments
- `GET /api/assignments/:id` - Get assignment details

### AI Generation
- `POST /api/ai/generate/:assignmentId` - Generate content
- `POST /api/ai/regenerate/:documentId` - Regenerate with feedback
- `GET /api/ai/documents/:assignmentId` - Get all versions

### Notifications
- `GET /api/notifications` - Get notifications
- `PUT /api/notifications/:id/read` - Mark as read
- `DELETE /api/notifications/:id` - Delete notification

## 🧪 Testing

```bash
# Run backend tests (if configured)
cd backend && npm test

# Run frontend tests (if configured)
cd frontend && npm test

# Manual testing checklist in QUICKSTART.md
```

## 🚀 Deployment

### Frontend (Vercel)
```bash
cd frontend
npm run build
vercel --prod
```

### Backend (Railway/Render)
1. Push to GitHub
2. Connect to Railway/Render
3. Set environment variables
4. Deploy

## 📝 License

MIT License - feel free to use this project for learning and development.

## 🤝 Contributing

Contributions welcome! Please feel free to submit a Pull Request.

## 📞 Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ using React, Node.js, and Google Gemini AI
