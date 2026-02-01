import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
    Search, ChevronLeft, Calendar, Clock, CheckCircle2, TrendingUp,
    BookOpen, Award, Target, Loader2
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import api from '../lib/api'
import { format } from 'date-fns'

function CompletedAssignments() {
    const navigate = useNavigate()
    const [searchQuery, setSearchQuery] = useState('')

    // Fetch completed assignments
    const { data, isLoading, error } = useQuery({
        queryKey: ['assignments', 'completed'],
        queryFn: async () => {
            const response = await api.get('/assignments/completed')
            return response.data.assignments
        }
    })

    // Filter assignments
    const filteredAssignments = data?.filter(assignment =>
        assignment.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        assignment.courseName?.toLowerCase().includes(searchQuery.toLowerCase())
    ) || []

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
                                <h1 className="text-3xl font-bold flex items-center gap-3">
                                    <span>Completed Assignments</span>
                                    <CheckCircle2 className="w-8 h-8 text-green-500" />
                                </h1>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    {filteredAssignments.length} assignment{filteredAssignments.length !== 1 ? 's' : ''} completed
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Stats */}
                    {data && data.length > 0 && (
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-green-600">Total Completed</span>
                                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                                </div>
                                <p className="text-3xl font-bold text-green-600 mt-2">{data.length}</p>
                            </div>
                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-blue-600">This Month</span>
                                    <TrendingUp className="w-5 h-5 text-blue-600" />
                                </div>
                                <p className="text-3xl font-bold text-blue-600 mt-2">
                                    {data.filter(a => {
                                        const completedDate = new Date(a.completedAt || a.submittedAt)
                                        const now = new Date()
                                        return completedDate.getMonth() === now.getMonth() &&
                                            completedDate.getFullYear() === now.getFullYear()
                                    }).length}
                                </p>
                            </div>
                            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-purple-600">Avg Grade</span>
                                    <Award className="w-5 h-5 text-purple-600" />
                                </div>
                                <p className="text-3xl font-bold text-purple-600 mt-2">
                                    {data.filter(a => a.grade).length > 0
                                        ? Math.round(data.reduce((sum, a) => sum + (a.grade || 0), 0) / data.filter(a => a.grade).length)
                                        : '-'}
                                    <span className="text-lg">%</span>
                                </p>
                            </div>
                            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-4">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm text-orange-600">Success Rate</span>
                                    <Target className="w-5 h-5 text-orange-600" />
                                </div>
                                <p className="text-3xl font-bold text-orange-600 mt-2">
                                    {data.filter(a => (a.grade || 0) >= 70).length > 0
                                        ? Math.round((data.filter(a => (a.grade || 0) >= 70).length / data.length) * 100)
                                        : 100}
                                    <span className="text-lg">%</span>
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8">
                {/* Search */}
                <div className="mb-6">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search completed assignments..."
                            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                    </div>
                </div>

                {/* Loading State */}
                {isLoading && (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
                    </div>
                )}

                {/* Assignment Cards */}
                {!isLoading && filteredAssignments.length > 0 && (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredAssignments.map((assignment) => (
                            <motion.div
                                key={assignment._id}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all group cursor-pointer border-l-4 border-green-500"
                                onClick={() => navigate(`/assignments/${assignment._id}`)}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-3">
                                            <span className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600">
                                                {assignment.courseName || 'Unknown Course'}
                                            </span>
                                        </div>
                                        <h3 className="text-lg font-bold mb-2 group-hover:text-green-600 transition-colors line-clamp-2">
                                            {assignment.title}
                                        </h3>
                                    </div>
                                    <CheckCircle2 className="w-6 h-6 text-green-500 flex-shrink-0" />
                                </div>

                                {assignment.description && (
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                                        {assignment.description}
                                    </p>
                                )}

                                <div className="space-y-2 text-sm">
                                    {assignment.completedAt && (
                                        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                                            <Clock className="w-4 h-4" />
                                            <span>Completed {format(new Date(assignment.completedAt), 'MMM d, yyyy')}</span>
                                        </div>
                                    )}

                                    {assignment.grade !== undefined && assignment.grade !== null && (
                                        <div className="flex items-center gap-2">
                                            <Award className="w-4 h-4 text-yellow-500" />
                                            <span className="font-bold text-yellow-600">
                                                Grade: {assignment.grade}%
                                            </span>
                                        </div>
                                    )}

                                    {assignment.aiGenerated && (
                                        <div className="inline-flex items-center gap-1 px-2 py-1  bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-full text-xs font-medium">
                                            <TrendingUp className="w-3 h-3" />
                                            AI Generated
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}

                {/* Empty State */}
                {!isLoading && filteredAssignments.length === 0 && (
                    <div className="text-center py-20">
                        <div className="bg-gray-100 dark:bg-gray-800 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle2 className="w-12 h-12 text-gray-400" />
                        </div>
                        <h3 className="text-2xl font-bold mb-2">No Completed Assignments</h3>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            {searchQuery
                                ? 'No completed assignments match your search'
                                : 'Complete some assignments to see them here'}
                        </p>
                        {!searchQuery && (
                            <button
                                onClick={() => navigate('/assignments/pending')}
                                className="px-6 py-3 bg-blue-600 text-white rounded-xl font-medium shadow-lg hover:shadow-xl transition-all"
                            >
                                View Pending Assignments
                            </button>
                        )}
                    </div>
                )}
            </main>
        </div>
    )
}

export default CompletedAssignments
