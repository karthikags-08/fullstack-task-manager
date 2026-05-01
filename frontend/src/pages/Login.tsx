// src/pages/Login.tsx
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../hooks/useAuth';
import { Loader } from 'lucide-react';
import toast from 'react-hot-toast';

const loginSchema = z.object({
  usernameOrEmail: z.string().min(1, 'Username or email required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

 const onSubmit = async (data: LoginForm) => {
  console.log("LOGIN DATA SENT:", data);
  console.log("LOGIN CLICKED", data); // 👈 ADD THIS

  setIsLoading(true);
  try {
    const res = await login(data);

    console.log("LOGIN RESPONSE", res); // 👈 ADD THIS

    toast.success('Welcome back!');
    navigate('/dashboard');
  } catch (error) {
    console.error("LOGIN ERROR", error); // 👈 ADD THIS
    toast.error('Login failed');
  } finally {
    setIsLoading(false);
  }
};

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-brand-50 to-blue-50 dark:from-slate-900 dark:to-slate-800">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto mb-4 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-2xl">✓</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">TaskFlow</h1>
          <p className="text-slate-600 dark:text-slate-400">Sign in to your account</p>
        </div>

        {/* Form */}
       <form
  onSubmit={handleSubmit(
    (data) => {
      console.log("LOGIN SUBMIT:", data);
      onSubmit(data);
    },
    (errors) => {
      console.log("VALIDATION ERRORS:", errors);
    }
  )}
  className="card p-6 space-y-5"
>
          {/* Username/Email */}
          <div>
            <label className="label">Username or Email</label>
            <input
              {...register('usernameOrEmail')}
              type="text"
              className="input"
              placeholder="john or john@example.com"
            />
            {errors.usernameOrEmail && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                {errors.usernameOrEmail.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="label">Password</label>
            <input
              {...register('password')}
              type="password"
              className="input"
              placeholder="Enter your password"
            />
            {errors.password && (
              <p className="text-sm text-red-600 dark:text-red-400 mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="btn btn-primary w-full justify-center"
          >
            {isLoading ? (
              <>
                <Loader size={16} className="animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-700" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-white dark:bg-[#11111a] text-slate-600 dark:text-slate-400">
                Don't have an account?
              </span>
            </div>
          </div>

          {/* Register Link */}
          <Link to="/register" className="btn btn-secondary w-full justify-center">
            Create Account
          </Link>
        </form>

        {/* Demo credentials */}
        <div className="mt-6 p-4 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
          <p className="text-sm font-medium text-blue-900 dark:text-blue-300 mb-2">Demo Credentials</p>
          <p className="text-xs text-blue-700 dark:text-blue-400">
            Username: <code className="font-mono">demo</code> | Password: <code className="font-mono">demo123</code>
          </p>
        </div>
      </div>
    </div>
  );
}
