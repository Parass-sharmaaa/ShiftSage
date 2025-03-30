
import { useEffect } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useNavigate } from "react-router-dom"
import { LoginForm } from "@/components/auth/LoginForm"

const Login = () => {
  const { isAuthenticated } = useAuth()
  const navigate = useNavigate()
  
  // Automatically redirect to dashboard when component mounts
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/')
    } else {
      // This is a fallback in case the auto-login in AuthContext hasn't completed yet
      const timer = setTimeout(() => {
        navigate('/')
      }, 500)
      
      return () => clearTimeout(timer)
    }
  }, [isAuthenticated, navigate])

  return (
    <div className="h-screen flex items-center justify-center bg-slate-50">
      <div className="w-full max-w-md px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-shiftsage-blue">ShiftSage</h1>
          <p className="text-slate-600 mt-2">Overtime Management System</p>
        </div>
        <div className="text-center text-slate-600">
          Redirecting to app...
        </div>
      </div>
    </div>
  )
}

export default Login
