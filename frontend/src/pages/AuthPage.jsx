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
    <div className="relative flex min-h-[calc(100vh-80px)] items-center justify-center overflow-hidden bg-transparent px-4 py-8 sm:px-6 lg:py-12">
      <div className="relative z-10 mx-auto grid w-full max-w-5xl overflow-hidden rounded-[32px] border border-black/10 bg-white/85 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.14)] backdrop-blur-2xl lg:grid-cols-12">
        {/* Left brand panel */}
        <div className="relative flex flex-col justify-between overflow-hidden bg-[#08482D] p-8 text-white lg:col-span-5 lg:p-11">
          <svg
            viewBox="0 0 300 300"
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 text-[#DAE7C7]/10 animate-spin-slow"
            fill="none"
            aria-hidden="true"
          >
            <circle
              cx="150"
              cy="150"
              r="120"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeDasharray="8 10"
            />
          </svg>
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2.5 rounded-2xl bg-[#F5F8EF] px-3.5 py-2 shadow-sm">
              <img
                src="/logo.png"
                alt="ReUseHub AI"
                className="h-7 w-auto object-contain mix-blend-multiply"
              />
              <span className="font-display text-lg font-bold tracking-[-0.025em] text-[#000000]">
                ReUseHub <span className="text-[#08482D]">AI</span>
              </span>
            </div>
            <h1 className="mt-7 font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl sm:leading-[1.08]">
              Don&apos;t Throw It.{' '}
              <span className="block text-[#DAE7C7]">Transform It.</span>
            </h1>
            <p className="mt-3.5 text-[15px] leading-relaxed text-white/80">
              Sign in to analyze discarded objects with Gemini AI, save your sustainability
              history, and follow interactive DIY tutorials.
            </p>
          </div>

          <div className="relative z-10 mt-8 space-y-3 rounded-2xl border border-white/15 bg-white/10 p-4 text-xs text-white/90 backdrop-blur-md">
            <div className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#DAE7C7]" />
              <span>Real-time image &amp; text waste analysis powered by Google Gemini.</span>
            </div>
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#DAE7C7]" />
              <span>Track projects completed and estimated waste diverted.</span>
            </div>
          </div>
        </div>

        {/* Right form panel */}
        <div className="p-7 text-[#1D1D1F] sm:p-11 lg:col-span-7">
          {!isSupabaseConfigured && (
            <div className="mb-6 rounded-2xl border border-[#08482D]/15 bg-[#F5F8EF]/90 p-4 text-xs text-[#1D1D1F]">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#08482D]" />
                <div>
                  <p className="font-semibold text-[#000000]">
                    Development / Demo Mode Active
                  </p>
                  <p className="mt-1 leading-relaxed text-[#6F6F6F]">
                    Supabase credentials are not configured in frontend environment variables.
                    You can create a local demo account below or enter immediately as a demo guest.
                  </p>
                  <button
                    type="button"
                    onClick={handleDemoLogin}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#08482D] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#063a24]"
                  >
                    Continue in Demo Mode
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Apple-style Segmented Control */}
          {mode !== 'forgot' && (
            <div className="mb-7 grid grid-cols-2 rounded-full border border-black/10 bg-black/[0.04] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError('');
                  setSuccessMsg('');
                }}
                className={`rounded-full py-2 text-sm font-semibold tracking-tight transition ${
                  mode === 'signin'
                    ? 'bg-white text-[#000000] shadow-sm'
                    : 'text-[#6F6F6F] hover:text-[#000000]'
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
                className={`rounded-full py-2 text-sm font-semibold tracking-tight transition ${
                  mode === 'signup'
                    ? 'bg-white text-[#000000] shadow-sm'
                    : 'text-[#6F6F6F] hover:text-[#000000]'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          <h2 className="font-display text-2xl font-bold tracking-[-0.025em] text-[#000000] sm:text-3xl">
            {mode === 'signin' && 'Welcome back'}
            {mode === 'signup' && 'Create your free account'}
            {mode === 'forgot' && 'Reset your password'}
          </h2>
          <p className="mt-1.5 text-sm text-[#6F6F6F]">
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
              className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#08482D]/20 bg-[#DAE7C7]/40 px-4 py-3 text-sm text-[#08482D]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#08482D]" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="full-name"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#1D1D1F]"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F6F6F]" />
                  <input
                    id="full-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Rivera"
                    required
                    className="w-full rounded-2xl border border-black/10 bg-white/90 py-3 pl-10 pr-4 text-sm text-[#000000] placeholder:text-[#6F6F6F]/60 outline-none transition focus:border-[#08482D] focus:ring-2 focus:ring-[#DAE7C7]"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#1D1D1F]"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F6F6F]" />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-2xl border border-black/10 bg-white/90 py-3 pl-10 pr-4 text-sm text-[#000000] placeholder:text-[#6F6F6F]/60 outline-none transition focus:border-[#08482D] focus:ring-2 focus:ring-[#DAE7C7]"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#1D1D1F]"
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
                      className="text-xs font-medium text-[#08482D] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6F6F6F]" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    required
                    className="w-full rounded-2xl border border-black/10 bg-white/90 py-3 pl-10 pr-11 text-sm text-[#000000] placeholder:text-[#6F6F6F]/60 outline-none transition focus:border-[#08482D] focus:ring-2 focus:ring-[#DAE7C7]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#6F6F6F] hover:bg-black/5 hover:text-[#000000]"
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
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#000000] py-3.5 text-sm font-semibold text-white shadow-sm transition hover:scale-[1.01] hover:bg-[#1D1D1F] disabled:cursor-not-allowed disabled:opacity-60"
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
                className="w-full rounded-full border border-black/10 bg-white py-2.5 text-sm font-semibold text-[#1D1D1F] hover:bg-black/5"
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
