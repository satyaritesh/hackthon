import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Search, Filter, ChevronDown, Sparkles, Calendar, Clock,
    BookOpen, TrendingUp, AlertCircle, X, Loader2, RefreshCw,
    ChevronLeft, Menu
} from 'lucide-react'
import { toast } from 'sonner'
import { useQuery } from '@tanstack/react-query'
import api from '../lib/api'
import { formatDistanceToNow, format, isPast } from 'date-fns'

function PendingAssignments() {
    const navigate = useNavigate()
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedSubject, setSelectedSubject] = useState('all')
    const [selectedPriority, setSelectedPriority] = useState('all')
    const [showFilters, setShowFilters] = useState(false)
    const [syncing, setSyncing] = useState(false)

    // Fetch pending assignments
    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['assignments', 'pending'],
        queryFn: async () => {
            const response = await api.get('/assignments/pending')
            return response.data.assignments
        }
    })

    // Fetch stats
    const { data: stats } = useQuery({
        queryKey: ['assignments', 'stats'],
        queryFn: async () => {
            const response = await api.get('/assignments/stats/overview')
            return response.data.stats
        }
    })

    // Sync with Google Classroom
    const handleSync = async () => {
        setSyncing(true)
        try {
            const response = await api.post('/assignments/sync')
            toast.success(`Synced ${response.data.syncedCount} new assignments`)
            refetch()
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to sync assignments')
        } finally {
            setSyncing(false)
        }
    }

    // Filter assignments
    const filteredAssignments = data?.filter(assignment => {
        const matchesSearch = assignment.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            assignment.courseName?.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesSubject = selectedSubject === 'all' || assignment.courseName === selectedSubject
        const matchesPriority = selectedPriority === 'all' || getPriority(assignment.dueDate) === selectedPriority

        return matchesSearch && matchesSubject && matchesPriority
    }) || []

    // Get unique subjects
    const subjects = ['all', ...new Set(data?.map(a => a.courseName) || [])]

    // Get priority based on due date
    function getPriority(dueDate) {
        if (!dueDate) return 'low'
        const hoursUntilDue = (new Date(dueDate) - new Date()) / (1000 * 60 * 60)
        if (hoursUntilDue < 24) return 'high'
        if (hoursUntilDue < 72) return 'medium'
        return 'low'
    }

    // Get priority styling
    function getPriorityStyle(priority) {
        const styles = {
            high: {
                bg: 'bg-red-100 dark:bg-red-900/30',
                text: 'text-red-600',
                border: 'border-red-500'
            },
            medium: {
                bg: 'bg-orange-100 dark:bg-orange-900/30',
                text: 'text-orange-600',
                border: 'border-orange-500'
            },
            low: {
                bg: 'bg-blue-100 dark:bg-blue-900/30',
                text: 'text-blue-600',
                border: 'border-blue-500'
            }
        }
        return styles[priority] || styles.low
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Error Loading Assignments</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">{error.message}</p>
                    <button
                        onClick={() => refetch()}
                        className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                            >
                                <ChevronLeft className="w-5 h-5" />
                            </button>
                            <div>
                                <h1 className="text-3xl font-bold">Pending Assignments</h1>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {filteredAssignments.length} assignment{filteredAssignments.length !== 1 ? 's' : ''} to complete
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={handleSync}
                            disabled={syncing}
                            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-lg disabled:opacity-50"
                        >
                            {syncing ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <RefreshCw className="w-5 h-5" />
                            )}
                            Sync Classroom
                        </button>
                    </div>

                    {/* Stats Mini Cards */}
                    {stats && (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-blue-600">Total</span>
                                    <BookOpen className="w-5 h-5 text-blue-600" />
                                </div>
                                <p className="text-3xl font-bold text-blue-600 mt-2">{stats.total}</p>
                            </div>
                            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-orange-600">Pending</span>
                                    <AlertCircle className="w-5 h-5 text-orange-600" />
                                </div>
                                <p className="text-3xl font-bold text-orange-600 mt-2">{stats.pending}</p>
                            </div>
                            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-green-600">Completed</span>
                                    <TrendingUp className="w-5 h-5 text-green-600" />
                                </div>
                                <p className="text-3xl font-bold text-green-600 mt-2">{stats.completed}</p>
                            </div>
                            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-purple-600">Due Soon</span>
                                    <Clock className="w-5 h-5 text-purple-600" />
                                </div>
                                <p className="text-3xl font-bold text-purple-600 mt-2">{stats.dueSoon}</p>
                            </div>
                        </div>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8">
                {/* Search and Filters */}
                <div className="flex flex-col lg:flex-row gap-4 mb-6">
                    <div className="flex-1 relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search assignments..."
                            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        <Filter className="w-5 h-5" />
                        <span className="font-medium">Filters</span>
                        {(selectedSubject !== 'all' || selectedPriority !== 'all') && (
                            <span className="bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full">
                                {(selectedSubject !== 'all' ? 1 : 0) + (selectedPriority !== 'all' ? 1 : 0)}
                            </span>
                        )}
                    </button>
                </div>

                {/* Filter Panel */}
                <AnimatePresence>
                    {showFilters && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="bg-white dark:bg-gray-800 rounded-xl p-6 mb-6 overflow-hidden border border-gray-200 dark:border-gray-700"
                        >
                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Subject</label>
                                    <select
                                        value={selectedSubject}
                                        onChange={(e) => setSelectedSubject(e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        {subjects.map(subject => (
                                            <option key={subject} value={subject}>
                                                {subject === 'all' ? 'All Subjects' : subject}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Priority</label>
                                    <select
                                        value={selectedPriority}
                                        onChange={(e) => setSelectedPriority(e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="all">All Priorities</option>
                                        <option value="high">High Priority</option>
                                        <option value="medium">Medium Priority</option>
                                        <option value="low">Low Priority</option>
                                    </select>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Loading State */}
                {isLoading && (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                    </div>
                )}

                {/* Assignment Cards */}
                {!isLoading && filteredAssignments.length > 0 && (
                    <div className="space-y-4">
                        {filteredAssignments.map((assignment) => {
                            const priority = getPriority(assignment.dueDate)
                            const style = getPriorityStyle(priority)
                            const isOverdue = assignment.dueDate && isPast(new Date(assignment.dueDate))

                            return (
                                <motion.div
                                    key={assignment._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`bg-white dark:bg-gray-800 rounded-2xl p-6 border-l-4 ${style.border} shadow-lg hover:shadow-xl transition-all group cursor-pointer`}
                                    onClick={() => navigate(`/assignments/${assignment._id}`)}
                                >
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                                                <span className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600">
                                                    {assignment.courseName || 'Unknown Course'}
                                                </span>
                                                <span className={`px-3 py-1 text-xs font-bold rounded-full ${style.bg} ${style.text} uppercase`}>
                                                    {priority}
                                                </span>
                                                {isOverdue && (
                                                    <span className="px-3 py-1 text-xs font-bold rounded-full bg-red-100 dark:bg-red-900/30 text-red-600">
                                                        OVERDUE
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-xl font-bold mb-2 group-hover:text-blue-600 transition-colors">
                                                {assignment.title}
                                            </h3>
                                            {assignment.description && (
                                                <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">
                                                    {assignment.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between flex-wrap gap-4">
                                        <div className="flex items-center gap-6 text-sm">
                                            {assignment.dueDate && (
                                                <>
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="w-4 h-4 text-gray-400" />
                                                        <span className="font-medium">
                                                            {format(new Date(assignment.dueDate), 'MMM d, yyyy')}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Clock className="w-4 h-4 text-gray-400" />
                                                        <span className={isOverdue ? 'text-red-600 font-bold' : 'font-medium'}>
                                                            {isOverdue ? 'Overdue' : formatDistanceToNow(new Date(assignment.dueDate), { addSuffix: true })}
                                                        </span>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                navigate(`/assignments/${assignment._id}`)
                                            }}
                                            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all transform hover:scale-105 flex items-center gap-2"
                                        >
                                            <Sparkles className="w-4 h-4" />
                                            AI Assist
                                        </button>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                )}

                {/* Empty State */}
                {!isLoading && filteredAssignments.length === 0 && (
                    <div className="text-center py-20">
                        <div className="bg-gray-100 dark:bg-gray-800 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4">
                            <BookOpen className="w-12 h-12 text-gray-400" />
                        </div>
                        <h3 className="text-2xl font-bold mb-2">No Pending Assignments</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            {searchQuery || selectedSubject !== 'all' || selectedPriority !== 'all'
                                ? 'No assignments match your filters'
                                : 'Sync with Google Classroom to see your assignments'}
                        </p>
                        {!searchQuery && selectedSubject === 'all' && selectedPriority === 'all' && (
                            <button
                                onClick={handleSync}
                                disabled={syncing}
                                className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all disabled:opacity-50"
                            >
                                {syncing ? 'Syncing...' : 'Sync Now'}
                            </button>
                        )}
                    </div>
                )}
            </main>
        </div>
    )
}

export default PendingAssignments
