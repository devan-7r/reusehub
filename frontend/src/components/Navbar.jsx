import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, displayName, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isLanding = location.pathname === '/';

  const handleLogout = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 px-3 py-3 sm:px-6 sm:py-4">
      <div className="mx-auto flex w-full max-w-[1380px] items-center justify-between rounded-full border border-black/10 bg-white/75 px-5 py-3 shadow-[0_10px_35px_-10px_rgba(0,0,0,0.08)] backdrop-blur-xl sm:px-8 sm:py-3.5">
        {/* Left: Brand Logo + Letter Wordmark */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <img
            src="/logo.png"
            alt="ReUseHub AI"
            className="h-8 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.04] sm:h-9"
          />
          <span className="font-display text-xl font-bold tracking-[-0.025em] text-[#000000] sm:text-[22px]">
            ReUseHub <span className="text-[#08482D]">AI</span>
          </span>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden items-center gap-2 md:flex lg:gap-4">
          <Link
            to="/"
            className={`rounded-full px-4 py-1.5 text-[15px] font-medium transition-all ${
              isLanding
                ? 'bg-black/[0.06] text-[#000000]'
                : 'text-[#6F6F6F] hover:bg-black/[0.04] hover:text-[#000000]'
            }`}
          >
            Home
          </Link>
          <a
            href="/#how-it-works"
            className="rounded-full px-4 py-1.5 text-[15px] font-medium text-[#6F6F6F] transition-all hover:bg-black/[0.04] hover:text-[#000000]"
          >
            How It Works
          </a>
          <a
            href="/#features"
            className="rounded-full px-4 py-1.5 text-[15px] font-medium text-[#6F6F6F] transition-all hover:bg-black/[0.04] hover:text-[#000000]"
          >
            Features
          </a>
          <a
            href="/#about"
            className="rounded-full px-4 py-1.5 text-[15px] font-medium text-[#6F6F6F] transition-all hover:bg-black/[0.04] hover:text-[#000000]"
          >
            Impact
          </a>
          {user && (
            <Link
              to="/dashboard"
              className={`rounded-full px-4 py-1.5 text-[15px] font-medium transition-all ${
                location.pathname === '/dashboard'
                  ? 'bg-black/[0.06] text-[#000000]'
                  : 'text-[#6F6F6F] hover:bg-black/[0.04] hover:text-[#000000]'
              }`}
            >
              Dashboard
            </Link>
          )}
        </nav>

        {/* Right: Sign Up / Login Pills */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/80 px-5 py-2.5 text-[15px] font-medium text-[#000000] transition hover:bg-black/[0.04]"
              >
                <LayoutDashboard className="h-4 w-4 text-[#08482D]" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center gap-2 rounded-full bg-[#000000] px-6 py-2.5 text-[15px] font-medium text-white transition hover:scale-[1.03]"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/auth?mode=signup"
                className="rounded-full px-5 py-2.5 text-[15px] font-medium text-[#6F6F6F] transition hover:bg-black/[0.04] hover:text-[#000000]"
              >
                Sign Up
              </Link>
              <Link
                to="/auth"
                className="rounded-full bg-[#000000] px-7 py-2.5 text-[15px] font-semibold text-white transition hover:scale-[1.03]"
              >
                Login
              </Link>
            </>
          )}
        </div>

        {/* Mobile Right: Login pill + Menu */}
        <div className="flex items-center gap-2 md:hidden">
          {!user && (
            <Link
              to="/auth"
              className="inline-flex h-8 items-center justify-center rounded-full bg-[#000000] px-4 text-xs font-medium text-white"
            >
              Login
            </Link>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white/80 text-[#000000]"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-[1380px] rounded-3xl border border-black/10 bg-white/90 px-5 pb-5 pt-3 shadow-soft backdrop-blur-xl md:hidden">
          <div className="flex flex-col space-y-1.5">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#000000] hover:bg-black/5"
            >
              Home
            </Link>
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#6F6F6F] hover:bg-black/5"
            >
              How It Works
            </a>
            <a
              href="/#features"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#6F6F6F] hover:bg-black/5"
            >
              Features
            </a>
            <a
              href="/#about"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#6F6F6F] hover:bg-black/5"
            >
              Impact
            </a>
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-black/5 px-3 py-2.5 text-sm font-semibold text-[#000000]"
                >
                  Dashboard ({displayName})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-xl border border-black/10 bg-white px-3 py-2.5 text-left text-sm font-medium text-[#000000]"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to="/auth"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-black/15 bg-white py-2.5 text-center text-sm font-medium text-[#000000]"
                >
                  Login
                </Link>
                <Link
                  to="/auth?mode=signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-[#000000] py-2.5 text-center text-sm font-semibold text-white"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
