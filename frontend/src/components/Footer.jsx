import { Link } from 'react-router-dom';
import { Leaf, ShieldCheck, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-emerald-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <Leaf className="h-5 w-5" />
              </span>
              <span className="text-lg font-extrabold text-emerald-950">
                ReUseHub <span className="text-emerald-600">AI</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-emerald-900/70">
              Don&apos;t Throw It. Transform It. Turn everyday discarded items into safe, practical,
              creative projects guided by Gemini AI.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <h4 className="font-bold text-emerald-950">Platform</h4>
              <ul className="mt-3 space-y-2 text-emerald-900/70">
                <li>
                  <a href="/#how-it-works" className="hover:text-emerald-700">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="/#features" className="hover:text-emerald-700">
                    AI Features
                  </a>
                </li>
                <li>
                  <a href="/#about" className="hover:text-emerald-700">
                    Environmental Impact
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-emerald-950">Get Started</h4>
              <ul className="mt-3 space-y-2 text-emerald-900/70">
                <li>
                  <Link to="/auth" className="hover:text-emerald-700">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/auth?mode=signup" className="hover:text-emerald-700">
                    Create Free Account
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="hover:text-emerald-700">
                    Waste Dashboard
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <ShieldCheck className="h-4 w-4" />
              Safety-First Sustainability
            </div>
            <p className="mt-2 text-xs leading-relaxed text-emerald-900/75">
              ReUseHub AI flags lithium-ion batteries, electronics, chemicals, and sharp materials
              for authorized recycling instead of unsafe DIY modifications.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-emerald-100 pt-6 text-xs text-emerald-900/60 sm:flex-row">
          <p>© {new Date().getFullYear()} ReUseHub AI. Built for circular living.</p>
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
            <Sparkles className="h-3.5 w-3.5" />
            Powered by Google Gemini &amp; Responsible Upcycling
          </span>
        </div>
      </div>
    </footer>
  );
}
