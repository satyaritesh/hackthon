import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
    ChevronLeft, Calendar, Clock, BookOpen, FileText, Sparkles,
    Download, Send, RefreshCw, Loader2, CheckCircle2, AlertCircle,
    Edit3, MessageSquare, Zap
} from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import api from '../lib/api'
import { format, formatDistanceToNow, isPast } from 'date-fns'

function AssignmentDetails() {
    const { id } = useParams()
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [customPrompt, setCustomPrompt] = useState('')
    const [showPromptInput, setShowPromptInput] = useState(false)
    const [regenerateFeedback, setRegenerateFeedback] = useState('')
    const [showFeedbackInput, setShowFeedbackInput] = useState(false)

    // Fetch assignment details
    const { data: assignment, isLoading: assignmentLoading } = useQuery({
        queryKey: ['assignment', id],
        queryFn: async () => {
            const response = await api.get(`/assignments/${id}`)
            return response.data.assignment
        }
    })

    // Fetch generated documents
    const { data: documents, isLoading: documentsLoading } = useQuery({
        queryKey: ['documents', id],
        queryFn: async () => {
            const response = await api.get(`/ai/documents/${id}`)
            return response.data.documents
        }
    })

    // Generate content mutation
    const generateMutation = useMutation({
        mutationFn: async () => {
            const response = await api.post(`/ai/generate/${id}`, { customPrompt })
            return response.data
        },
        onSuccess: () => {
            toast.success('Content generated successfully!')
            queryClient.invalidateQueries(['documents', id])
            queryClient.invalidateQueries(['assignment', id])
            setCustomPrompt('')
            setShowPromptInput(false)
        },
        onError: (error) => {
            toast.error(error.response?.data?.error || 'Failed to generate content')
        }
    })

    // Regenerate content mutation
    const regenerateMutation = useMutation({
        mutationFn: async (documentId) => {
            const response = await api.post(`/ai/regenerate/${documentId}`, {
                feedback: regenerateFeedback
            })
            return response.data
        },
        onSuccess: () => {
            toast.success('Content regenerated successfully!')
            queryClient.invalidateQueries(['documents', id])
            setRegenerateFeedback('')
            setShowFeedbackInput(false)
        },
        onError: (error) => {
            toast.error(error.response?.data?.error || 'Failed to regenerate content')
        }
    })

    const latestDocument = documents?.[0]
    const isOverdue = assignment?.dueDate && isPast(new Date(assignment.dueDate))

    if (assignmentLoading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            </div>
        )
    }

    if (!assignment) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Assignment Not Found</h2>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700"
                    >
                        Back to Dashboard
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
                    <button
                        onClick={() => navigate('/assignments/pending')}
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 mb-4"
                    >
                        <ChevronLeft className="w-5 h-5" />
                        <span>Back to Assignments</span>
                    </button>

                    <div className="flex items-start justify-between">
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2 flex-wrap">
                                <span className="px-3 py-1 text-sm font-medium rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600">
                                    {assignment.courseName || 'Unknown Course'}
                                </span>
                                {isOverdue && (
                                    <span className="px-3 py-1 text-sm font-bold rounded-full bg-red-100 dark:bg-red-900/30 text-red-600">
                                        OVERDUE
                                    </span>
                                )}
                                {assignment.aiGenerated && (
                                    <span className="px-3 py-1 text-sm font-medium rounded-full bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center gap-1">
                                        <Sparkles className="w-3 h-3" />
                                        AI Generated
                                    </span>
                                )}
                            </div>
                            <h1 className="text-3xl font-bold mb-4">{assignment.title}</h1>

                            <div className="flex items-center gap-6 text-sm flex-wrap">
                                {assignment.dueDate && (
                                    <>
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4 text-gray-400" />
                                            <span className="font-medium">
                                                Due: {format(new Date(assignment.dueDate), 'MMM d, yyyy h:mm a')}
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
                                {assignment.maxPoints && (
                                    <div className="flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-gray-400" />
                                        <span className="font-medium">{assignment.maxPoints} points</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Left Column - Assignment Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Description */}
                        {assignment.description && (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                    <BookOpen className="w-5 h-5 text-blue-600" />
                                    Assignment Description
                                </h2>
                                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
                                    {assignment.description}
                                </p>
                            </div>
                        )}

                        {/* Materials */}
                        {assignment.materials && assignment.materials.length > 0 && (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-blue-600" />
                                    Materials
                                </h2>
                                <div className="space-y-2">
                                    {assignment.materials.map((material, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                                        >
                                            <FileText className="w-4 h-4 text-gray-400" />
                                            <span>{material.title || `Material ${idx + 1}`}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Generated Content */}
                        {latestDocument && (
                            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-xl font-bold flex items-center gap-2">
                                        <Sparkles className="w-5 h-5 text-purple-600" />
                                        AI Generated Content
                                    </h2>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setShowFeedbackInput(!showFeedbackInput)}
                                            className="px-4 py-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-lg hover:bg-orange-200 dark:hover:bg-orange-900/50 flex items-center gap-2"
                                        >
                                            <RefreshCw className="w-4 h-4" />
                                            Regenerate
                                        </button>
                                        <button
                                            onClick={() => navigate(`/review/${latestDocument._id}`)}
                                            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
                                        >
                                            <Edit3 className="w-4 h-4" />
                                            Review & Edit
                                        </button>
                                    </div>
                                </div>

                                {/* Regenerate Feedback Input */}
                                <AnimatePresence>
                                    {showFeedbackInput && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="mb-4 overflow-hidden"
                                        >
                                            <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
                                                <label className="block text-sm font-medium mb-2">
                                                    What would you like to improve?
                                                </label>
                                                <textarea
                                                    value={regenerateFeedback}
                                                    onChange={(e) => setRegenerateFeedback(e.target.value)}
                                                    placeholder="E.g., Make it more detailed, add examples, change the tone..."
                                                    className="w-full px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 resize-none"
                                                    rows={3}
                                                />
                                                <div className="flex gap-2 mt-3">
                                                    <button
                                                        onClick={() => regenerateMutation.mutate(latestDocument._id)}
                                                        disabled={!regenerateFeedback || regenerateMutation.isPending}
                                                        className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 flex items-center gap-2"
                                                    >
                                                        {regenerateMutation.isPending ? (
                                                            <Loader2 className="w-4 h-4 animate-spin" />
                                                        ) : (
                                                            <RefreshCw className="w-4 h-4" />
                                                        )}
                                                        Regenerate
                                                    </button>
                                                    <button
                                                        onClick={() => {
                                                            setShowFeedbackInput(false)
                                                            setRegenerateFeedback('')
                                                        }}
                                                        className="px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="prose dark:prose-invert max-w-none">
                                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 whitespace-pre-wrap">
                                        {latestDocument.content}
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                                    <div className="flex items-center gap-4">
                                        <span>Generated: {formatDistanceToNow(new Date(latestDocument.createdAt), { addSuffix: true })}</span>
                                        {latestDocument.regenerationCount > 0 && (
                                            <span>Regenerated {latestDocument.regenerationCount} time{latestDocument.regenerationCount > 1 ? 's' : ''}</span>
                                        )}
                                    </div>
                                    <span>{Math.ceil(latestDocument.content.length / 5)} words</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column - Actions */}
                    <div className="space-y-6">
                        {/* AI Generation Card */}
                        {!latestDocument && (
                            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-6 shadow-xl text-white">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                                        <Sparkles className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-xl font-bold">AI Assistant</h3>
                                </div>
                                <p className="mb-6 opacity-90">
                                    Let our AI generate high-quality content for this assignment using Google Gemini.
                                </p>

                                <AnimatePresence>
                                    {showPromptInput && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            className="mb-4 overflow-hidden"
                                        >
                                            <textarea
                                                value={customPrompt}
                                                onChange={(e) => setCustomPrompt(e.target.value)}
                                                placeholder="Add specific instructions (optional)..."
                                                className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg focus:outline-none focus:ring-2 focus:ring-white/50 text-white placeholder-white/60 resize-none"
                                                rows={3}
                                            />
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                <div className="space-y-2">
                                    <button
                                        onClick={() => setShowPromptInput(!showPromptInput)}
                                        className="w-full px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-all flex items-center justify-center gap-2"
                                    >
                                        <MessageSquare className="w-4 h-4" />
                                        {showPromptInput ? 'Hide' : 'Add'} Custom Instructions
                                    </button>

                                    <button
                                        onClick={() => generateMutation.mutate()}
                                        disabled={generateMutation.isPending}
                                        className="w-full px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-gray-100 font-bold shadow-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                                    >
                                        {generateMutation.isPending ? (
                                            <>
                                                <Loader2 className="w-5 h-5 animate-spin" />
                                                Generating...
                                            </>
                                        ) : (
                                            <>
                                                <Zap className="w-5 h-5" />
                                                Generate with AI
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Quick Actions */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                            <h3 className="text-lg font-bold mb-4">Quick Actions</h3>
                            <div className="space-y-3">
                                {latestDocument && (
                                    <>
                                        <button
                                            onClick={() => navigate(`/review/${latestDocument._id}`)}
                                            className="w-full px-4 py-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 flex items-center justify-center gap-2 font-medium"
                                        >
                                            <Edit3 className="w-4 h-4" />
                                            Review & Edit
                                        </button>
                                        <button className="w-full px-4 py-3 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-lg hover:bg-green-200 dark:hover:bg-green-900/50 flex items-center justify-center gap-2 font-medium">
                                            <Download className="w-4 h-4" />
                                            Download PDF
                                        </button>
                                        <button className="w-full px-4 py-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-lg hover:bg-purple-200 dark:hover:bg-purple-900/50 flex items-center justify-center gap-2 font-medium">
                                            <Send className="w-4 h-4" />
                                            Submit to Classroom
                                        </button>
                                    </>
                                )}
                                <button
                                    onClick={() => navigate('/assignments/pending')}
                                    className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 flex items-center justify-center gap-2 font-medium"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                    Back to Assignments
                                </button>
                            </div>
                        </div>

                        {/* Assignment Stats */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                            <h3 className="text-lg font-bold mb-4">Assignment Info</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Status:</span>
                                    <span className="font-medium capitalize">{assignment.status.replace('-', ' ')}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Course:</span>
                                    <span className="font-medium">{assignment.courseName}</span>
                                </div>
                                {assignment.maxPoints && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600 dark:text-gray-400">Max Points:</span>
                                        <span className="font-medium">{assignment.maxPoints}</span>
                                    </div>
                                )}
                                {documents && documents.length > 0 && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600 dark:text-gray-400">Versions:</span>
                                        <span className="font-medium">{documents.length}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </main >
        </div >
    )
}

export default AssignmentDetails
