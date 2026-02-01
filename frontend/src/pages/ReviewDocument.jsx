import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
    ChevronLeft, Download, Send, FileText, Edit3, Eye,
    Loader2, CheckCircle2, Sparkles, RefreshCw, Copy, Check
} from 'lucide-react'
import { useQuery, useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import api from '../lib/api'
import { format } from 'date-fns'

function ReviewDocument() {
    const { documentId } = useParams()
    const navigate = useNavigate()
    const [copied, setCopied] = useState(false)
    const [editMode, setEditMode] = useState(false)
    const [editedContent, setEditedContent] = useState('')

    // Fetch document details
    const { data: document, isLoading } = useQuery({
        queryKey: ['document', documentId],
        queryFn: async () => {
            const response = await api.get(`/ai/document/${documentId}`)
            return response.data.document
        },
        onSuccess: (data) => {
            setEditedContent(data.content)
        }
    })

    // Generate PDF mutation
    const generatePDFMutation = useMutation({
        mutationFn: async () => {
            const response = await api.post(`/ai/generate-pdf/${documentId}`)
            return response.data
        },
        onSuccess: () => {
            toast.success('PDF generated successfully!')
            // Trigger download
            downloadFile('pdf')
        },
        onError: (error) => {
            toast.error(error.response?.data?.error || 'Failed to generate PDF')
        }
    })

    // Generate DOCX mutation
    const generateDOCXMutation = useMutation({
        mutationFn: async () => {
            const response = await api.post(`/ai/generate-docx/${documentId}`)
            return response.data
        },
        onSuccess: () => {
            toast.success('DOCX generated successfully!')
            // Trigger download
            downloadFile('docx')
        },
        onError: (error) => {
            toast.error(error.response?.data?.error || 'Failed to generate DOCX')
        }
    })

    // Update document mutation
    const updateMutation = useMutation({
        mutationFn: async (newContent) => {
            const response = await api.put(`/ai/document/${documentId}`, {
                content: newContent
            })
            return response.data
        },
        onSuccess: () => {
            toast.success('Document updated successfully!')
            setEditMode(false)
        },
        onError: (error) => {
            toast.error(error.response?.data?.error || 'Failed to update document')
        }
    })

    // Download file
    const downloadFile = async (format) => {
        try {
            const response = await api.get(`/ai/download/${documentId}/${format}`, {
                responseType: 'blob'
            })

            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', `assignment.${format}`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        } catch (error) {
            toast.error(`Failed to download ${format.toUpperCase()}`)
        }
    }

    // Copy to clipboard
    const copyToClipboard = () => {
        navigator.clipboard.writeText(document.content)
        setCopied(true)
        toast.success('Copied to clipboard!')
        setTimeout(() => setCopied(false), 2000)
    }

    // Save edited content
    const handleSave = () => {
        if (editedContent !== document.content) {
            updateMutation.mutate(editedContent)
        } else {
            setEditMode(false)
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
            </div>
        )
    }

    if (!document) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                <div className="text-center">
                    <FileText className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold mb-2">Document Not Found</h2>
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
                        onClick={() => navigate(`/assignments/${document.assignment._id}`)}
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-blue-600 mb-4"
                    >
                        <ChevronLeft className="w-5 h-5" />
                        <span>Back to Assignment</span>
                    </button>

                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <Sparkles className="w-6 h-6 text-purple-600" />
                                <h1 className="text-3xl font-bold">Review & Download</h1>
                            </div>
                            <p className="text-gray-600 dark:text-gray-400">
                                {document.assignment.title}
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setEditMode(!editMode)}
                                className={`px-4 py-2 rounded-xl font-medium flex items-center gap-2 ${editMode
                                        ? 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                                        : 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 hover:bg-blue-200'
                                    }`}
                            >
                                {editMode ? <Eye className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
                                {editMode ? 'Preview' : 'Edit'}
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="container mx-auto px-4 py-8">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Document Content */}
                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
                            {/* Document Header */}
                            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
                                <h2 className="text-2xl font-bold mb-2">{document.assignment.title}</h2>
                                <div className="flex items-center gap-4 text-sm opacity-90">
                                    <span>{document.assignment.courseName}</span>
                                    <span>•</span>
                                    <span>Generated {format(new Date(document.createdAt), 'MMM d, yyyy')}</span>
                                    <span>•</span>
                                    <span>{Math.ceil(document.content.length / 5)} words</span>
                                </div>
                            </div>

                            {/* Document Body */}
                            <div className="p-8">
                                {editMode ? (
                                    <div>
                                        <textarea
                                            value={editedContent}
                                            onChange={(e) => setEditedContent(e.target.value)}
                                            className="w-full h-96 px-4 py-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm resize-none"
                                        />
                                        <div className="flex items-center gap-3 mt-4">
                                            <button
                                                onClick={handleSave}
                                                disabled={updateMutation.isPending || editedContent === document.content}
                                                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                                            >
                                                {updateMutation.isPending ? (
                                                    <Loader2 className="w-4 h-4 animate-spin" />
                                                ) : (
                                                    <CheckCircle2 className="w-4 h-4" />
                                                )}
                                                Save Changes
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setEditMode(false)
                                                    setEditedContent(document.content)
                                                }}
                                                className="px-6 py-2 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="prose dark:prose-invert max-w-none">
                                        <div className="whitespace-pre-wrap leading-relaxed">
                                            {document.content}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar Actions */}
                    <div className="space-y-6">
                        {/* Download Options */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <Download className="w-5 h-5 text-blue-600" />
                                Download Options
                            </h3>
                            <div className="space-y-3">
                                <button
                                    onClick={() => generatePDFMutation.mutate()}
                                    disabled={generatePDFMutation.isPending}
                                    className="w-full px-4 py-3 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-xl hover:bg-red-200 dark:hover:bg-red-900/50 font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {generatePDFMutation.isPending ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            <FileText className="w-4 h-4" />
                                            Download as PDF
                                        </>
                                    )}
                                </button>

                                <button
                                    onClick={() => generateDOCXMutation.mutate()}
                                    disabled={generateDOCXMutation.isPending}
                                    className="w-full px-4 py-3 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl hover:bg-blue-200 dark:hover:bg-blue-900/50 font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {generateDOCXMutation.isPending ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Generating...
                                        </>
                                    ) : (
                                        <>
                                            <FileText className="w-4 h-4" />
                                            Download as DOCX
                                        </>
                                    )}
                                </button>

                                <button
                                    onClick={copyToClipboard}
                                    className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 font-medium flex items-center justify-center gap-2"
                                >
                                    {copied ? (
                                        <>
                                            <Check className="w-4 h-4" />
                                            Copied!
                                        </>
                                    ) : (
                                        <>
                                            <Copy className="w-4 h-4" />
                                            Copy to Clipboard
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* Submit */}
                        <div className="bg-gradient-to-br from-green-600 to-emerald-600 rounded-2xl p-6 shadow-xl text-white">
                            <h3 className="text-lg font-bold mb-2">Ready to Submit?</h3>
                            <p className="text-sm opacity-90 mb-4">
                                Submit this assignment directly to Google Classroom
                            </p>
                            <button className="w-full px-4 py-3 bg-white text-green-600 rounded-xl hover:bg-gray-100 font-bold shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2">
                                <Send className="w-4 h-4" />
                                Submit to Classroom
                            </button>
                        </div>

                        {/* Document Info */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
                            <h3 className="text-lg font-bold mb-4">Document Info</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Generated:</span>
                                    <span className="font-medium">
                                        {format(new Date(document.createdAt), 'MMM d, h:mm a')}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Model:</span>
                                    <span className="font-medium capitalize">{document.modelUsed?.replace('-', ' ')}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">Word Count:</span>
                                    <span className="font-medium">{Math.ceil(document.content.length / 5)}</span>
                                </div>
                                {document.generationTime && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600 dark:text-gray-400">Generation Time:</span>
                                        <span className="font-medium">{(document.generationTime / 1000).toFixed(1)}s</span>
                                    </div>
                                )}
                                {document.regenerationCount > 0 && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600 dark:text-gray-400">Regenerations:</span>
                                        <span className="font-medium">{document.regenerationCount}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Regenerate */}
                        <button
                            onClick={() => navigate(`/assignments/${document.assignment._id}`)}
                            className="w-full px-4 py-3 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-xl hover:bg-orange-200 dark:hover:bg-orange-900/50 font-medium flex items-center justify-center gap-2"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Regenerate Content
                        </button>
                    </div>
                </div>
            </main>
        </div>
    )
}

export default ReviewDocument
