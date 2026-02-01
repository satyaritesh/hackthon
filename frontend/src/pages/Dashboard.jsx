import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
    LayoutDashboard, BookOpen, CheckCircle2, Clock, Bell, Search,
    Filter, ChevronDown, Sparkles, TrendingUp, AlertCircle, Calendar,
    LogOut, Settings, User, Menu, X, RefreshCw
} from 'lucide-react'
import { toast } from 'sonner'
import { useQuery } from '@tanstack/react-query'
import { format, formatDistanceToNow } from 'date-fns'
import api from '../lib/api'

function Dashboard() {
    const navigate = useNavigate()
    const [user, setUser] = useState(null)
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [syncing, setSyncing] = useState(false)
    //console.log(syncing)

    useEffect(() => {
        // Get user from localStorage
        const userData = localStorage.getItem('user')
        if (userData) {
            setUser(JSON.parse(userData))
        } else {
            // If no user, redirect to login
            navigate('/login')
        }
    }, [navigate])

    // Fetch real assignments from API
    const { data: assignments = [], isLoading: assignmentsLoading, refetch: refetchAssignments } = useQuery({
        queryKey: ['assignments'],
        queryFn: async () => {
            const response = await api.get('/assignments')
            return response.data.assignments || []
        },
        enabled: !!user
    })

    // Fetch statistics from API
    const { data: stats } = useQuery({
        queryKey: ['assignment-stats'],
        queryFn: async () => {
            const response = await api.get('/assignments/stats/overview')
            return response.data.stats
        },
        enabled: !!user
    })

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        toast.success('Logged out successfully')
        navigate('/')
    }

    const handleSync = async () => {
        setSyncing(true)
        try {
            const response = await api.post('/assignments/sync')
            toast.success(`Synced ${response.data.totalAssignments} assignments!`)
            // Refetch assignments after sync
            refetchAssignments()
        } catch (error) {
            console.error('Sync error:', error)
            toast.error(error.response?.data?.error || 'Failed to sync assignments')
        } finally {
            setSyncing(false)
        }
    }

    if (!user) return null

    // Dynamic menu items with real counts
    const pendingCount = assignments.filter(a => ['pending', 'in-progress', 'generated'].includes(a.status)).length
    const dueSoonCount = stats?.dueSoon || 0

    const menuItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard', active: true },
        { icon: BookOpen, label: 'Pending', badge: pendingCount > 0 ? pendingCount.toString() : null, path: '/assignments/pending' },
        { icon: CheckCircle2, label: 'Completed', path: '/assignments/completed' },
        { icon: Clock, label: 'Due Soon', badge: dueSoonCount > 0 ? dueSoonCount.toString() : null, path: '/assignments/due-soon' },
        { icon: Calendar, label: 'Calendar', path: '/calendar' },
    ]

    // Real stats cards with API data

    // Get pending assignments for display (only future due dates)
    const now = new Date()
    const pendingAssignments = assignments
        .filter(a => {
            if (!a.dueDate) return false // Must have due date
            const dueDate = new Date(a.dueDate)
            return ['pending', 'in-progress', 'generated'].includes(a.status) && dueDate > now  // Only future dates
        })
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 6) // Show only first 6

    console.log(pendingAssignments)

    const statsCards = [
        {
            label: 'Total Assignments',
            value: stats?.total || 0,
            subtitle: 'Active coursework',
            icon: BookOpen,
            bgColor: 'bg-blue-50 dark:bg-blue-900/20',
            textColor: 'text-blue-600',
            valueColor: 'text-blue-600',
            iconColor: 'text-blue-600'
        },
        {
            label: 'Pending',
            value: pendingAssignments.length || 0,
            subtitle: `${stats?.dueSoon || 0} due soon`,
            icon: AlertCircle,
            bgColor: 'bg-orange-50 dark:bg-orange-900/20',
            textColor: 'text-orange-600',
            valueColor: 'text-orange-600',
            iconColor: 'text-orange-600'
        },
        {
            label: 'Completed',
            value: stats?.completed || 0,
            subtitle: 'All time',
            icon: CheckCircle2,
            bgColor: 'bg-green-50 dark:bg-green-900/20',
            textColor: 'text-green-600',
            valueColor: 'text-green-600',
            iconColor: 'text-green-600'
        },
        {
            label: 'Due Soon',
            value: stats?.dueSoon || 0,
            subtitle: 'Next 48 hours',
            icon: Bell,
            bgColor: 'bg-purple-50 dark:bg-purple-900/20',
            textColor: 'text-purple-600',
            valueColor: 'text-purple-600',
            iconColor: 'text-purple-600'
        }
    ]

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Sidebar */}
            <motion.aside
                initial={{ x: -300 }}
                animate={{ x: sidebarOpen ? 0 : -300 }}
                className="fixed left-0 top-0 h-full w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 z-40"
            >
                <div className="p-6">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="bg-blue-600 text-white p-2 rounded-xl">
                            <Sparkles className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="font-bold text-lg">AssignMate</h2>
                            <p className="text-xs text-gray-500">Assignment Dashboard</p>
                        </div>
                    </div>

                    <nav className="space-y-2">
                        {menuItems.map((item, idx) => (
                            <button
                                key={idx}
                                onClick={() => item.path && navigate(item.path)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${item.active
                                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600'
                                    : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                    }`}
                            >
                                <item.icon className="w-5 h-5" />
                                <span className="font-medium">{item.label}</span>
                                {item.badge && (
                                    <span className="ml-auto bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                                        {item.badge}
                                    </span>
                                )}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-3 mb-4">
                        <img
                            src={user.picture || '/default-avatar.png'}
                            alt={user.name}
                            className="w-10 h-10 rounded-full"
                        />
                        <div className="flex-1 min-w-0">
                            <p className="font-medium text-sm truncate">{user.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-xl hover:bg-red-200 dark:hover:bg-red-900/50 transition-all"
                    >
                        <LogOut className="w-4 h-4" />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <div className={`transition-all ${sidebarOpen ? 'ml-64' : 'ml-0'}`}>
                {/* Top Bar */}
                <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
                    <div className="flex items-center justify-between p-4">
                        <div className="flex items-center gap-4">
                            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-gray-600 dark:text-gray-400">
                                {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                            </button>
                            <h1 className="text-2xl font-bold">Dashboard</h1>
                        </div>

                        <div className="flex items-center gap-4">
                            {/* Sync Classroom Button */}
                            <button
                                onClick={handleSync}
                                disabled={syncing}
                                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            >
                                <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                                <span className="font-medium">{syncing ? 'Syncing...' : 'Sync Classroom'}</span>
                            </button>

                            <button className="relative text-gray-600 dark:text-gray-400 hover:text-blue-600">
                                <Bell className="w-6 h-6" />
                                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                                    3
                                </span>
                            </button>

                            <button className="text-gray-600 dark:text-gray-400 hover:text-blue-600">
                                <Settings className="w-6 h-6" />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Dashboard Content */}
                <main className="p-6">
                    {/* Welcome Section */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8"
                    >
                        <h2 className="text-3xl font-bold mb-2">
                            Welcome back, {user.name?.split(' ')[0] || 'User'}! 👋
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                            Here's what you need to focus on today
                        </p>
                    </motion.div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {statsCards.map((stat, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                                className={`${stat.bgColor} backdrop-blur-lg rounded-2xl p-6 border border-gray-200/50 dark:border-gray-700/50 shadow-lg hover:shadow-xl transition-all`}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <span className={`text-sm font-medium ${stat.textColor}`}>{stat.label}</span>
                                    <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                                </div>
                                <p className={`text-4xl font-bold ${stat.valueColor}`}>{stat.value}</p>
                                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">{stat.subtitle}</p>
                            </motion.div>
                        ))}
                    </div>

                    {/* Assignments Section */}
                    {assignmentsLoading ? (
                        <div className="flex items-center justify-center py-20">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                                <p className="text-gray-600 dark:text-gray-400">Loading assignments...</p>
                            </div>
                        </div>
                    ) : pendingAssignments.length > 0 ? (
                        <>
                            <h3 className="text-xl font-bold mb-4">Pending Assignments</h3>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                {pendingAssignments.map((assignment) => {
                                    const dueDate = assignment.dueDate ? new Date(assignment.dueDate) : null
                                    const isPastDue = dueDate && dueDate < new Date()

                                    return (
                                        <motion.div
                                            key={assignment._id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            onClick={() => navigate(`/assignments/${assignment._id}`)}
                                            className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer border-l-4 border-blue-600"
                                        >
                                            <div className="flex items-start justify-between mb-4">
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600">
                                                            {assignment.courseName || 'Unknown Course'}
                                                        </span>
                                                        {isPastDue && (
                                                            <span className="px-3 py-1 text-xs font-bold rounded-full bg-red-100 dark:bg-red-900/30 text-red-600">
                                                                OVERDUE
                                                            </span>
                                                        )}
                                                        {assignment.aiGenerated && (
                                                            <span className="px-3 py-1 text-xs font-medium rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center gap-1">
                                                                <Sparkles className="w-3 h-3" />
                                                                AI
                                                            </span>
                                                        )}
                                                    </div>
                                                    <h3 className="text-lg font-bold mb-2">{assignment.title}</h3>
                                                    {assignment.description && (
                                                        <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-4">
                                                            {assignment.description}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-4 text-sm">
                                                    {dueDate && (
                                                        <>
                                                            <div className="flex items-center gap-1">
                                                                <Calendar className="w-4 h-4 text-gray-400" />
                                                                <span className={isPastDue ? 'text-red-600 font-bold' : ''}>
                                                                    {format(dueDate, 'MMM d, yyyy')}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center gap-1">
                                                                <Clock className="w-4 h-4 text-gray-400" />
                                                                <span className={isPastDue ? 'text-red-600 font-bold' : ''}>
                                                                    {isPastDue ? 'Overdue' : formatDistanceToNow(dueDate, { addSuffix: true })}
                                                                </span>
                                                            </div>
                                                        </>
                                                    )}
                                                </div>
                                                {assignment.maxPoints && (
                                                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                                        {assignment.maxPoints} pts
                                                    </span>
                                                )}
                                            </div>
                                        </motion.div>
                                    )
                                })}
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-20">
                            <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 max-w-md mx-auto">
                                <div className="bg-blue-100 dark:bg-blue-900/30 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <BookOpen className="w-10 h-10 text-blue-600" />
                                </div>
                                <h2 className="text-2xl font-bold mb-2">No Assignments Yet</h2>
                                <p className="text-gray-600 dark:text-gray-400 mb-6">
                                    Click the "Sync Classroom" button to fetch your assignments from Google Classroom
                                </p>
                                <button
                                    onClick={handleSync}
                                    disabled={syncing}
                                    className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 font-medium flex items-center gap-2 mx-auto"
                                >
                                    <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
                                    {syncing ? 'Syncing...' : 'Sync Classroom'}
                                </button>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    )
}

export default Dashboard
