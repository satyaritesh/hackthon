import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, X, Check, Trash2, CheckCheck } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import api from '../lib/api'
import { formatDistanceToNow } from 'date-fns'
import { useNavigate } from 'react-router-dom'

function NotificationCenter() {
    const [isOpen, setIsOpen] = useState(false)
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const dropdownRef = useRef(null)

    // Fetch notifications
    const { data: notifications = [] } = useQuery({
        queryKey: ['notifications'],
        queryFn: async () => {
            const response = await api.get('/notifications')
            return response.data.notifications
        },
        refetchInterval: 30000 // Refetch every 30 seconds
    })

    // Fetch unread count
    const { data: unreadData } = useQuery({
        queryKey: ['notifications', 'unread-count'],
        queryFn: async () => {
            const response = await api.get('/notifications/unread-count')
            return response.data
        },
        refetchInterval: 30000
    })

    // Mark as read mutation
    const markAsReadMutation = useMutation({
        mutationFn: async (notificationId) => {
            await api.put(`/notifications/${notificationId}/read`)
        },
        onSuccess: () => {
            queryClient.invalidateQueries(['notifications'])
            queryClient.invalidateQueries(['notifications', 'unread-count'])
        }
    })

    // Mark all as read mutation
    const markAllAsReadMutation = useMutation({
        mutationFn: async () => {
            await api.put('/notifications/read-all')
        },
        onSuccess: () => {
            toast.success('All notifications marked as read')
            queryClient.invalidateQueries(['notifications'])
            queryClient.invalidateQueries(['notifications', 'unread-count'])
        }
    })

    // Delete notification mutation
    const deleteNotificationMutation = useMutation({
        mutationFn: async (notificationId) => {
            await api.delete(`/notifications/${notificationId}`)
        },
        onSuccess: () => {
            toast.success('Notification deleted')
            queryClient.invalidateQueries(['notifications'])
            queryClient.invalidateQueries(['notifications', 'unread-count'])
        }
    })

    // Handle click outside
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    // Handle notification click
    const handleNotificationClick = (notification) => {
        if (!notification.read) {
            markAsReadMutation.mutate(notification._id)
        }

        if (notification.actionUrl) {
            navigate(notification.actionUrl)
            setIsOpen(false)
        }
    }

    // Get notification icon and color based on type
    const getNotificationStyle = (type) => {
        const styles = {
            reminder: { color: 'text-blue-600', bg: 'bg-blue-100 dark:bg-blue-900/30' },
            due_soon: { color: 'text-orange-600', bg: 'bg-orange-100 dark:bg-orange-900/30' },
            overdue: { color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30' },
            submitted: { color: 'text-green-600', bg: 'bg-green-100 dark:bg-green-900/30' },
            graded: { color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30' },
            sync: { color: 'text-cyan-600', bg: 'bg-cyan-100 dark:bg-cyan-900/30' },
            error: { color: 'text-red-600', bg: 'bg-red-100 dark:bg-red-900/30' }
        }
        return styles[type] || styles.reminder
    }

    const unreadCount = unreadData?.count || 0

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Bell Icon Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
                <Bell className="w-6 h-6" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 w-96 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                            <h3 className="text-lg font-bold">Notifications</h3>
                            <div className="flex items-center gap-2">
                                {unreadCount > 0 && (
                                    <button
                                        onClick={() => markAllAsReadMutation.mutate()}
                                        className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
                                        disabled={markAllAsReadMutation.isPending}
                                    >
                                        <CheckCheck className="w-4 h-4" />
                                        Mark all read
                                    </button>
                                )}
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                        </div>

                        {/* Notifications List */}
                        <div className="max-h-96 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="p-8 text-center">
                                    <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                                    <p className="text-gray-500">No notifications yet</p>
                                </div>
                            ) : (
                                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {notifications.map((notification) => {
                                        const style = getNotificationStyle(notification.type)

                                        return (
                                            <div
                                                key={notification._id}
                                                className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors ${!notification.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                                                    }`}
                                                onClick={() => handleNotificationClick(notification)}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className={`p-2 rounded-full ${style.bg} flex-shrink-0`}>
                                                        <Bell className={`w-4 h-4 ${style.color}`} />
                                                    </div>

                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-start justify-between gap-2 mb-1">
                                                            <h4 className={`font-semibold text-sm ${!notification.read ? 'text-gray-900 dark:text-white' : 'text-gray-600 dark:text-gray-400'}`}>
                                                                {notification.title}
                                                            </h4>
                                                            {!notification.read && (
                                                                <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1"></div>
                                                            )}
                                                        </div>

                                                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                                                            {notification.message}
                                                        </p>

                                                        <div className="flex items-center justify-between">
                                                            <span className="text-xs text-gray-500">
                                                                {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                                                            </span>

                                                            <div className="flex items-center gap-2">
                                                                {!notification.read && (
                                                                    <button
                                                                        onClick={(e) => {
                                                                            e.stopPropagation()
                                                                            markAsReadMutation.mutate(notification._id)
                                                                        }}
                                                                        className="p-1 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded text-blue-600"
                                                                        title="Mark as read"
                                                                    >
                                                                        <Check className="w-3 h-3" />
                                                                    </button>
                                                                )}
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation()
                                                                        deleteNotificationMutation.mutate(notification._id)
                                                                    }}
                                                                    className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 rounded text-red-600"
                                                                    title="Delete"
                                                                >
                                                                    <Trash2 className="w-3 h-3" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        {notifications.length > 0 && (
                            <div className="p-3 border-t border-gray-200 dark:border-gray-700 text-center">
                                <button
                                    onClick={() => {
                                        navigate('/notifications')
                                        setIsOpen(false)
                                    }}
                                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                                >
                                    View all notifications
                                </button>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export default NotificationCenter
