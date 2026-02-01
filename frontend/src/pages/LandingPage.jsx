import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Sparkles, Brain, Clock, FileCheck, Zap, Shield, CheckCircle, TrendingUp, Bell, Settings } from 'lucide-react'

function LandingPage() {
    const navigate = useNavigate()

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 overflow-hidden">
            {/* Animated Background Orbs */}
            <div className="fixed inset-0 overflow-hidden pointer-events-none">
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.5, 0.3],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "easeInOut"
                    }}
                    className="absolute top-0 left-0 w-96 h-96 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl"
                />
                <motion.div
                    animate={{
                        scale: [1.2, 1, 1.2],
                        opacity: [0.3, 0.5, 0.3],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 1
                    }}
                    className="absolute top-0 right-0 w-96 h-96 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.3, 0.5, 0.3],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: 2
                    }}
                    className="absolute bottom-0 left-1/2 w-96 h-96 bg-pink-400 rounded-full mix-blend-multiply filter blur-3xl"
                />
            </div>

            {/* Hero Section */}
            <div className="relative container mx-auto px-4 py-20">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    {/* Left Side - Content */}
                    <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8 }}
                        className="space-y-8"
                    >
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-full backdrop-blur-sm">
                            <Sparkles className="w-4 h-4 text-blue-600" />
                            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">Powered by Google Gemini AI</span>
                        </div>

                        <h1 className="text-6xl lg:text-7xl font-bold leading-tight">
                            Manage Your{' '}
                            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600">
                                Assignments
                            </span>
                            <span className="block text-blue-600">Effortlessly</span>
                        </h1>

                        <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
                            Stay on top of your coursework with smart reminders, auto-submit features,
                            and real-time sync with Google Classroom.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={() => navigate('/login')}
                                className="group relative px-8 py-4 bg-white dark:bg-gray-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all transform hover:scale-105 flex items-center justify-center gap-3 border border-gray-200 dark:border-gray-700"
                            >
                                <svg className="w-6 h-6" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                <span className="font-semibold text-gray-700 dark:text-gray-200">Sign in with Google Classroom</span>
                            </button>
                        </div>

                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Login using your Google Classroom credentials
                        </p>
                    </motion.div>

                    {/* Right Side - Mockup Cards */}
                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="relative"
                    >
                        <div className="relative space-y-4">
                            {/* Assignment Card 1 */}
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                                className="bg-blue-100 dark:bg-blue-900/30 backdrop-blur-lg rounded-2xl p-6 shadow-xl"
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 bg-blue-600 rounded-full" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-3 bg-blue-300 dark:bg-blue-700 rounded w-3/4" />
                                        <div className="h-2 bg-blue-200 dark:bg-blue-800 rounded w-1/2" />
                                    </div>
                                </div>
                            </motion.div>

                            {/* Assignment Card 2 */}
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                                className="bg-green-100 dark:bg-green-900/30 backdrop-blur-lg rounded-2xl p-6 shadow-xl"
                            >
                                <div className="space-y-2">
                                    <div className="h-3 bg-green-300 dark:bg-green-700 rounded w-2/3" />
                                    <div className="h-2 bg-green-200 dark:bg-green-800 rounded w-1/2" />
                                </div>
                            </motion.div>

                            {/* Assignment Card 3 */}
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                                className="bg-orange-100 dark:bg-orange-900/30 backdrop-blur-lg rounded-2xl p-6 shadow-xl"
                            >
                                <div className="space-y-2">
                                    <div className="h-3 bg-orange-300 dark:bg-orange-700 rounded w-3/4" />
                                    <div className="h-2 bg-orange-200 dark:bg-orange-800 rounded w-1/3" />
                                </div>
                            </motion.div>

                            {/* Mini Stats */}
                            <div className="grid grid-cols-3 gap-4">
                                {[
                                    { color: 'blue', icon: CheckCircle },
                                    { color: 'green', icon: TrendingUp },
                                    { color: 'orange', icon: Bell }
                                ].map((stat, idx) => (
                                    <motion.div
                                        key={idx}
                                        animate={{ y: [0, -5, 0] }}
                                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut", delay: idx * 0.3 }}
                                        className={`bg-${stat.color}-100 dark:bg-${stat.color}-900/30 backdrop-blur-lg rounded-xl p-4 shadow-lg flex items-center justify-center`}
                                    >
                                        <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Features Section */}
            <div className="relative container mx-auto px-4 py-20">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-16"
                >
                    <h2 className="text-5xl font-bold mb-4">Everything You Need</h2>
                    <p className="text-xl text-gray-600 dark:text-gray-400">Powerful features to help you succeed</p>
                </motion.div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ y: -10, scale: 1.02 }}
                            className="group relative bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl p-8 rounded-3xl shadow-xl hover:shadow-2xl transition-all border border-gray-200/50 dark:border-gray-700/50"
                        >
                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${feature.bgColor} group-hover:scale-110 transition-transform`}>
                                <feature.icon className={`w-7 h-7 ${feature.iconColor}`} />
                            </div>
                            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">{feature.description}</p>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* How It Works Section */}
            <div className="relative bg-gradient-to-r from-blue-600 to-purple-600 py-20">
                <div className="container mx-auto px-4">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-5xl font-bold text-white mb-4">How It Works</h2>
                        <p className="text-xl text-blue-100">Get started in 4 simple steps</p>
                    </motion.div>

                    <div className="grid md:grid-cols-4 gap-8">
                        {steps.map((step, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ delay: index * 0.2 }}
                                className="relative text-center"
                            >
                                <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-full bg-white text-blue-600 text-3xl font-bold mb-6 shadow-2xl">
                                    {index + 1}
                                    {index < steps.length - 1 && (
                                        <div className="hidden md:block absolute left-full top-1/2 w-full h-1 bg-white/30" />
                                    )}
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                                <p className="text-blue-100">{step.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="relative bg-white/50 dark:bg-gray-800/50 backdrop-blur-xl border-t border-gray-200 dark:border-gray-700 py-12">
                <div className="container mx-auto px-4">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                        <div className="flex items-center gap-3">
                            <div className="bg-blue-600 text-white p-3 rounded-xl">
                                <Sparkles className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-xl">AssignMate</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">AI-Powered Assignment Assistant</p>
                            </div>
                        </div>
                        <div className="flex gap-6 text-sm">
                            <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 transition-colors">Privacy Policy</a>
                            <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 transition-colors">Terms of Service</a>
                            <a href="#" className="text-gray-600 dark:text-gray-400 hover:text-blue-600 transition-colors">Contact</a>
                        </div>
                    </div>
                    <div className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400">
                        © 2026 AssignMate. All rights reserved. Powered by Google Gemini AI
                    </div>
                </div>
            </footer>
        </div>
    )
}

const features = [
    {
        icon: Brain,
        title: 'Track Progress',
        description: 'Monitor all assignments in one place with real-time updates',
        bgColor: 'bg-blue-100 dark:bg-blue-900',
        iconColor: 'text-blue-600'
    },
    {
        icon: Bell,
        title: 'Smart Reminders',
        description: 'Never miss a deadline again with intelligent notifications',
        bgColor: 'bg-green-100 dark:bg-green-900',
        iconColor: 'text-green-600'
    },
    {
        icon: Zap,
        title: 'Auto-Submit',
        description: 'Automated submission management for peace of mind',
        bgColor: 'bg-orange-100 dark:bg-orange-900',
        iconColor: 'text-orange-600'
    },
    {
        icon: TrendingUp,
        title: 'Real-time Sync',
        description: 'Always up to date with Google Classroom integration',
        bgColor: 'bg-purple-100 dark:bg-purple-900',
        iconColor: 'text-purple-600'
    }
]

const steps = [
    {
        title: 'Connect',
        description: 'Sign in with your Google Classroom account'
    },
    {
        title: 'Select',
        description: 'Choose an assignment to work on'
    },
    {
        title: 'Generate',
        description: 'AI creates your assignment content'
    },
    {
        title: 'Submit',
        description: 'Review and submit with one click'
    }
]

export default LandingPage
