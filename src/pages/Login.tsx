
import { LoginForm } from "@/components/auth/LoginForm"

const Login = () => {
  return (
    <div className="h-screen flex items-center justify-center bg-slate-50">
      <div className="w-full max-w-md px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-shiftsage-blue">ShiftSage</h1>
          <p className="text-slate-600 mt-2">Overtime Management System</p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}

export default Login
