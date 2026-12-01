import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Leaf,
  Lock,
  Mail,
  Sparkles,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';

  const [mode, setMode] = useState(initialMode); // 'signin' | 'signup' | 'forgot'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const {
    user,
    isSupabaseConfigured,
    signIn,
    signUp,
    signInDemoGuest,
    resetPassword,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTarget = location.state?.from || '/dashboard';

  useEffect(() => {
    if (user) {
      navigate(redirectTarget, { replace: true });
    }
  }, [user, navigate, redirectTarget]);

  useEffect(() => {
    setMode(searchParams.get('mode') === 'signup' ? 'signup' : 'signin');
    setError('');
    setSuccessMsg('');
  }, [searchParams]);

  const validate = () => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (mode === 'signup' && fullName.trim().length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    if (!emailPattern.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (mode !== 'forgot' && password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signup') {
        const res = await signUp({ fullName, email, password });
        if (res.needsEmailConfirm) {
          setSuccessMsg(
            'Account created! Please check your email to confirm your address before signing in.'
          );
          setMode('signin');
        } else {
          navigate('/dashboard', { replace: true });
        }
      } else if (mode === 'signin') {
        await signIn({ email, password });
        navigate('/dashboard', { replace: true });
      } else {
        const res = await resetPassword(email);
        setSuccessMsg(res.message);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = () => {
    signInDemoGuest();
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="min-h-[calc(100vh-140px)] bg-gradient-to-br from-emerald-50 via-white to-emerald-100/50 px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-soft lg:grid-cols-12">
        {/* Left brand panel */}
        <div className="flex flex-col justify-between bg-emerald-900 p-8 text-white lg:col-span-5 lg:p-10">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-800 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-200">
              <Leaf className="h-3.5 w-3.5" />
              ReUseHub AI
            </div>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight">
              Don&apos;t Throw It. Transform It.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-emerald-100/85">
              Sign in to analyze discarded objects with Gemini AI, save your sustainability
              history, and follow interactive DIY tutorials.
            </p>
          </div>

          <div className="mt-8 space-y-3 rounded-2xl border border-emerald-700/80 bg-emerald-800/60 p-4 text-xs text-emerald-100">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
              <span>Real-time image &amp; text waste analysis powered by Google Gemini.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
              <span>Track projects completed and estimated waste diverted.</span>
            </div>
          </div>
        </div>

        {/* Right form panel */}
        <div className="p-6 sm:p-10 lg:col-span-7">
          {!isSupabaseConfigured && (
            <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <div>
                  <p className="font-bold text-emerald-950">
                    Development / Demo Mode Active
                  </p>
                  <p className="mt-1 leading-relaxed text-emerald-800">
                    Supabase credentials are not configured in frontend environment variables.
                    You can create a local demo account below or enter immediately as a demo guest.
                  </p>
                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-800"
                  >
                    Continue in Demo Mode
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Mode Tabs */}
          {mode !== 'forgot' && (
            <div className="mb-6 grid grid-cols-2 rounded-2xl bg-emerald-50 p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                  setSuccessMsg('');
                }}
                className={`rounded-xl py-2.5 text-sm font-bold transition ${
                  mode === 'signin'
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-emerald-700 hover:text-emerald-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                  setSuccessMsg('');
                }}
                className={`rounded-xl py-2.5 text-sm font-bold transition ${
                  mode === 'signup'
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-emerald-700 hover:text-emerald-900'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          <h2 className="text-2xl font-extrabold text-emerald-950">
            {mode === 'signin' && 'Welcome back'}
            {mode === 'signup' && 'Create your free account'}
            {mode === 'forgot' && 'Reset your password'}
          </h2>
          <p className="mt-1 text-sm text-emerald-900/65">
            {mode === 'signin' && 'Enter your email and password to open your dashboard.'}
            {mode === 'signup' && 'Start turning discarded items into practical projects.'}
            {mode === 'forgot' && 'Enter your email address to receive password reset guidance.'}
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="full-name"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-emerald-900"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
                  <input
                    id="full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Rivera"
                    required
                    className="w-full rounded-xl border border-emerald-200 bg-white py-3 pl-10 pr-4 text-sm text-emerald-950 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-emerald-900"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-xl border border-emerald-200 bg-white py-3 pl-10 pr-4 text-sm text-emerald-950 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-bold uppercase tracking-wider text-emerald-900"
                  >
                    Password
                  </label>
                  {mode === 'signin' && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setError('');
                        setSuccessMsg('');
                      }}
                      className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    required
                    className="w-full rounded-xl border border-emerald-200 bg-white py-3 pl-10 pr-11 text-sm text-emerald-950 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-emerald-700 hover:bg-emerald-50"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'signin'
                ? 'Sign In to Dashboard'
                : mode === 'signup'
                ? 'Create Account'
                : 'Send Reset Instructions'}
              <ArrowRight className="h-4 w-4" />
            </button>

            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                  setSuccessMsg('');
                }}
                className="w-full rounded-xl border border-emerald-200 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50"
              >
                Back to Sign In
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
