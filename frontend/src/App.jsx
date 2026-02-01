import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'

// Pages (we'll create these next)
import LandingPage from './pages/LandingPage'
import LoginPage from './pages/LoginPage'
import Dashboard from './pages/Dashboard'
import PendingAssignments from './pages/PendingAssignments'
import CompletedAssignments from './pages/CompletedAssignments'
import AssignmentDetails from './pages/AssignmentDetails'
import ReviewDocument from './pages/ReviewDocument'
import DueSoon from './pages/DueSoon'

// Create a client
const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 5 * 60 * 1000, // 5 minutes
            cacheTime: 30 * 60 * 1000, // 30 minutes
        },
    },
})

function App() {
    return (
        <QueryClientProvider client={queryClient}>
            <Router>
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/auth/callback" element={<LoginPage />} />
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/assignments/pending" element={<PendingAssignments />} />
                    <Route path="/assignments/completed" element={<CompletedAssignments />} />
                    <Route path="/assignments/due-soon" element={<DueSoon />} />
                    <Route path="/assignments/:id" element={<AssignmentDetails />} />
                    <Route path="/review/:documentId" element={<ReviewDocument />} />
                </Routes>
                <Toaster richColors position="top-right" />
            </Router>
        </QueryClientProvider>
    )
}

export default App
