import { useState } from 'react'
import YogaIcon from '../assets/img/yoga-icon.png'
import toast from 'react-hot-toast'
import axiosInstance from '../utils/axios'
import { FaSpinner } from "react-icons/fa";
import { useNavigate } from 'react-router-dom';


function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const navigate = useNavigate()

    const handleSubmit = async () => {
        // Basic validation
        if (!email || !password) {
            toast.error('Please enter both email and password.')
            return
        }
        try {
            setIsLoading(true)
            const res = await axiosInstance.post('/auth/admin/login', { email, password })
            if (res.status === 200) {
                const token = res.data.access_token
                localStorage.setItem('token', token)
                localStorage.setItem('user', JSON.stringify(res.data.user))

                toast.success('Login successful!')
                navigate('/dashboard')
            } else {
                toast.error('Login failed. Please check your credentials.')
            }
        } catch (error) {
            console.error('Login error:', error)
            toast.error('An error occurred during login. Please try again.')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="bg-spa-gradient font-display text-[#131118] min-h-screen overflow-hidden">
            {/* Animated Background Blobs */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-5%] w-[600px] h-[600px] bg-teal-200/40 rounded-full blur-[100px] animate-float"></div>
                <div className="absolute bottom-[-10%] right-[-5%] w-[700px] h-[700px] bg-purple-200/40 rounded-full blur-[100px] animate-float" style={{ animationDelay: '-5s' }}></div>
            </div>

            {/* Main Content */}
            <div className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center px-4">
                {/* Logo */}
                <div className="mb-8 animate-breathe">
                    <div className="flex items-center justify-center w-32 h-32 md:w-40 md:h-40 bg-white rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-white/50">
                        <img src={YogaIcon} alt="Yoga Icon" />
                    </div>
                </div>

                {/* Title */}
                <div className="text-center mb-10">
                    <h1 className="text-5xl md:text-6xl font-serif font-bold tracking-tight text-[#131118] mb-2">
                        Wellness
                    </h1>
                    <p className="text-[#6f6388] text-lg md:text-xl font-serif italic font-light tracking-wide">
                        Sign in to Admin Panel
                    </p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-5">
                    <div className="relative">
                        <input
                            className="w-full px-6 py-4 bg-white/60 backdrop-blur-sm border border-white/80 rounded-full outline-none transition-all duration-300 placeholder:text-[#6f6388]/50 text-[#131118] input-glow focus:bg-white"
                            placeholder="Email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div className="relative">
                        <input
                            className="w-full px-6 py-4 bg-white/60 backdrop-blur-sm border border-white/80 rounded-full outline-none transition-all duration-300 placeholder:text-[#6f6388]/50 text-[#131118] input-glow focus:bg-white"
                            placeholder="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <div className="pt-4">
                        <button
                            className="group relative w-full flex items-center justify-center gap-2 overflow-hidden rounded-full h-14 bg-primaryColor text-white text-base font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-primaryColor/25 disabled:opacity-70 disabled:cursor-not-allowed"
                            type="button"
                            onClick={handleSubmit}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <FaSpinner className="animate-spin text-lg" />
                                    <span>Signing In...</span>
                                </>
                            ) : (
                                <>
                                    <span className="relative z-10 tracking-wide">Sign In</span>
                                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                                </>
                            )}
                        </button>

                    </div>
                    <div className="text-center pt-2">
                        <a
                            className="text-xs font-medium text-[#6f6388]/60 hover:text-primary transition-colors tracking-widest uppercase"
                            href="#"
                        >
                            Forgot Password?
                        </a>
                    </div>
                </form>

                {/* Footer */}
                <footer className="absolute bottom-10 w-full flex justify-center opacity-40">
                    <div className="flex items-center gap-2 text-[10px] font-medium tracking-[0.3em] uppercase">
                        <span className="w-8 h-px bg-current"></span>
                        <span>Experience Pure Balance</span>
                        <span className="w-8 h-px bg-current"></span>
                    </div>
                </footer>
            </div>

            {/* Floating Particles */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-primary/10 rounded-full blur-[1px] animate-float" style={{ animationDuration: '15s' }}></div>
                <div className="absolute top-3/4 left-1/3 w-3 h-3 bg-teal-400/10 rounded-full blur-[2px] animate-float" style={{ animationDuration: '20s', animationDelay: '-3s' }}></div>
                <div className="absolute top-1/2 right-1/4 w-2 h-2 bg-purple-400/10 rounded-full blur-[1px] animate-float" style={{ animationDuration: '18s', animationDelay: '-7s' }}></div>
            </div>
        </div>
    )
}

export default Login
