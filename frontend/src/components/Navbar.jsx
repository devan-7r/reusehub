import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Leaf, LogOut, Menu, Sparkles, X, LayoutDashboard } from 'lucide-react';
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
    <header className="sticky top-0 z-40 border-b border-emerald-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group flex items-center gap-2.5 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <Leaf className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-emerald-950">
              ReUseHub <span className="text-emerald-600">AI</span>
            </span>
            <span className="hidden text-[11px] font-medium text-emerald-600 sm:block">
              Don&apos;t Throw It. Transform It.
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          <Link
            to="/"
            className={`text-sm font-semibold transition-colors ${
              isLanding
                ? 'text-emerald-700'
                : 'text-emerald-900/70 hover:text-emerald-700'
            }`}
          >
            Home
          </Link>
          <a
            href="/#about"
            className="text-sm font-semibold text-emerald-900/70 transition-colors hover:text-emerald-700"
          >
            About
          </a>

          {user ? (
            <div className="flex items-center gap-3 pl-2">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
              >
                <LayoutDashboard className="h-4 w-4 text-emerald-600" />
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden lg:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 pl-2">
              <Link
                to="/auth"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                Login
              </Link>
              <Link
                to="/auth?mode=signup"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-700"
              >
                <Sparkles className="h-4 w-4" />
                Get Started
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-xl border border-emerald-100 p-2 text-emerald-900 hover:bg-emerald-50 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-emerald-100 bg-white px-4 pb-5 pt-3 md:hidden">
          <div className="flex flex-col space-y-2">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
            >
              Home
            </Link>
            <a
              href="/#about"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
            >
              About
            </a>
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-emerald-800"
                >
                  Dashboard ({displayName})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-xl border border-emerald-200 px-3 py-2.5 text-left text-sm font-semibold text-emerald-900 hover:bg-emerald-50"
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
                  className="rounded-xl border border-emerald-200 py-2.5 text-center text-sm font-semibold text-emerald-800"
                >
                  Login
                </Link>
                <Link
                  to="/auth?mode=signup"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-emerald-600 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
