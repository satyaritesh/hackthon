import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
    ChevronLeft, Calendar, Clock, BookOpen, Loader2, AlertCircle, Sparkles
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { format, formatDistanceToNow, isPast } from 'date-fns'
import api from '../lib/api'

function DueSoon() {
    const navigate = useNavigate()

    // Fetch assignments due soon (within 48 hours)
    const { data: assignments, isLoading } = useQuery({
        queryKey: ['assignments-due-soon'],
        queryFn: async () => {
            const twoDaysFromNow = new Date()
            twoDaysFromNow.setHours(twoDaysFromNow.getHours() + 48)

            const response = await api.get('/assignments')
            const allAssignments = response.data.assignments

            // Filter assignments due within 48 hours
            return allAssignments.filter(assignment => {
                if (!assignment.dueDate) return false
                const dueDate = new Date(assignment.dueDate)
                const now = new Date()
                return dueDate >= now && dueDate <= twoDaysFromNow
            }).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        }
    })

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-30">
                <div className="container mx-auto px-4 py-4">
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 mb-4"
                    >
                        <ChevronLeft className="w-5 h-5" />
                        <span>Back to Dashboard</span>
                    </button>

                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold mb-2">Due Soon</h1>
                            <p className="text-gray-600 dark:text-gray-400">
                                Assignments due within the next 48 hours
                            </p>
                        </div>
                        <div className="bg-purple-100 dark:bg-purple-900/30 p-4 rounded-xl">
                            <Clock className="w-8 h-8 text-purple-600" />
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8">
                {assignments && assignments.length > 0 ? (
                    <div className="grid gap-4">
                        {assignments.map((assignment) => {
                            const dueDate = new Date(assignment.dueDate)
                            const isOverdue = isPast(dueDate)
                            const hoursUntilDue = Math.floor((dueDate - new Date()) / (1000 * 60 * 60))

                            return (
                                <motion.div
                                    key={assignment._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    whileHover={{ scale: 1.01 }}
                                    onClick={() => navigate(`/assignments/${assignment._id}`)}
                                    className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg cursor-pointer hover:shadow-xl transition-all border-l-4 border-purple-600"
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <span className="px-3 py-1 text-sm font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600">
                                                    {assignment.courseName || 'Unknown Course'}
                                                </span>
                                                {assignment.aiGenerated && (
                                                    <span className="px-3 py-1 text-sm font-medium rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center gap-1">
                                                        <Sparkles className="w-3 h-3" />
                                                        AI Generated
                                                    </span>
                                                )}
                                                {hoursUntilDue <= 24 && (
                                                    <span className="px-3 py-1 text-sm font-bold rounded-full bg-red-100 dark:bg-red-900/30 text-red-600">
                                                        URGENT
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="text-xl font-bold mb-2">{assignment.title}</h3>

                                            {assignment.description && (
                                                <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                                                    {assignment.description}
                                                </p>
                                            )}

                                            <div className="flex items-center gap-6 text-sm flex-wrap">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="w-4 h-4 text-gray-400" />
                                                    <span className="font-medium">
                                                        Due: {format(dueDate, 'MMM d, yyyy h:mm a')}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Clock className="w-4 h-4 text-gray-400" />
                                                    <span className={hoursUntilDue <= 24 ? 'text-red-600 font-bold' : 'font-medium'}>
                                                        {formatDistanceToNow(dueDate, { addSuffix: true })}
                                                    </span>
                                                </div>
                                                {assignment.maxPoints && (
                                                    <span className="font-medium">{assignment.maxPoints} points</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="text-right">
                                            <div className={`text-3xl font-bold ${hoursUntilDue <= 24 ? 'text-red-600' : 'text-purple-600'}`}>
                                                {hoursUntilDue}h
                                            </div>
                                            <div className="text-sm text-gray-500">remaining</div>
                                        </div>
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-12 max-w-md mx-auto">
                            <div className="bg-purple-100 dark:bg-purple-900/30 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Clock className="w-10 h-10 text-purple-600" />
                            </div>
                            <h2 className="text-2xl font-bold mb-2">All Caught Up!</h2>
                            <p className="text-gray-600 dark:text-gray-400 mb-6">
                                You don't have any assignments due in the next 48 hours.
                            </p>
                            <button
                                onClick={() => navigate('/dashboard')}
                                className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium"
                            >
                                Back to Dashboard
                            </button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    )
}

export default DueSoon
