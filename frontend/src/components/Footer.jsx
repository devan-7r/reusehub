import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="relative border-t border-black/10 bg-white/85 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <Link to="/" className="group inline-flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="ReUseHub AI"
                className="h-9 w-auto object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.04]"
              />
              <span className="font-display text-xl font-bold tracking-[-0.025em] text-[#000000]">
                ReUseHub <span className="text-[#08482D]">AI</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#6F6F6F]">
              Don&apos;t Throw It. Transform It. Turn everyday discarded items into safe, practical,
              creative projects guided by Gemini AI.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-6 text-sm md:col-span-4">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#000000]">
                Platform
              </h4>
              <ul className="mt-3.5 space-y-2.5 text-[#6F6F6F]">
                <li>
                  <a href="/#how-it-works" className="transition-colors hover:text-[#000000]">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="/#features" className="transition-colors hover:text-[#000000]">
                    AI Features
                  </a>
                </li>
                <li>
                  <a href="/#about" className="transition-colors hover:text-[#000000]">
                    Environmental Impact
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#000000]">
                Get Started
              </h4>
              <ul className="mt-3.5 space-y-2.5 text-[#6F6F6F]">
                <li>
                  <Link to="/auth" className="transition-colors hover:text-[#000000]">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/auth?mode=signup" className="transition-colors hover:text-[#000000]">
                    Create Free Account
                  </Link>
                </li>
                <li>
                  <Link to="/dashboard" className="transition-colors hover:text-[#000000]">
                    Waste Dashboard
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="md:col-span-4">
            <div className="rounded-2xl border border-black/10 bg-[#F5F8EF]/80 p-5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#08482D]">
                <ShieldCheck className="h-4 w-4" />
                Safety-First Sustainability
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-[#6F6F6F]">
                ReUseHub AI flags lithium-ion batteries, electronics, chemicals, and sharp materials
                for authorized recycling instead of unsafe DIY modifications.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-black/10 pt-6 text-xs text-[#6F6F6F] sm:flex-row">
          <p>© {new Date().getFullYear()} ReUseHub AI. Built for circular living.</p>
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#08482D]">
            <Sparkles className="h-3.5 w-3.5" />
            Powered by Google Gemini &amp; Responsible Upcycling
          </span>
        </div>
      </div>
    </footer>
  );
}
