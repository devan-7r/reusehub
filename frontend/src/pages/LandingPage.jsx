import { Link } from 'react-router-dom';
import ScrollTrainTrack from '../components/ScrollTrainTrack';
import {
  ArrowRight,
  BookOpenCheck,
  Camera,
  Leaf,
  Recycle,
  ShieldCheck,
  Trees,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    title: 'AI Vision & Condition Intelligence',
    description:
      'Identifies objects and materials from photos while factoring cracks, stains, rust, or missing parts into every suggestion.',
    Icon: Camera,
  },
  {
    title: 'Five Custom Reuse Ideas',
    description:
      'Receive five distinct, realistic projects complete with difficulty rating, time estimate, cost range, and tools needed.',
    Icon: Recycle,
  },
  {
    title: 'Interactive DIY Tutorials',
    description:
      'Step-by-step guided instructions with tickable materials lists, progress tracking, and relevant YouTube video tutorials.',
    Icon: BookOpenCheck,
  },
  {
    title: 'Safety-First Guardrails',
    description:
      'Automatically blocks unsafe DIY instructions for lithium-ion batteries, damaged electronics, chemicals, and sharp hazards.',
    Icon: ShieldCheck,
  },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="bg-gradient-to-b from-emerald-50/70 via-white to-emerald-50/40">
      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 lg:px-8 lg:pb-24 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="animate-fade-up lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 shadow-sm">
              <Leaf className="h-3.5 w-3.5 text-emerald-600" />
              Don&apos;t Throw It. Transform It.
            </div>

            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-emerald-950 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
              Give Your Waste a{' '}
              <span className="text-emerald-600">Second Life</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-emerald-900/75 sm:text-lg">
              ReUseHub AI used to identify discarded objects, assess their real-world condition
              safely, and guide you through creative DIY projects that keep useful materials out of
              landfills.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={user ? '/dashboard' : '/auth?mode=signup'}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3.5 text-base font-bold text-white shadow-card transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-700"
              >
                {user ? 'Open Waste Dashboard' : 'Get Started for Free'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <img
              src="/reuse-recycle.jpg"
              alt="Reuse Reduce Recycle"
              className="w-full h-auto rounded-3xl object-contain"
            />
          </div>
        </div>
      </section>

      {/* Scroll-driven Train Track */}
      <ScrollTrainTrack />

      {/* Key Features */}
      <section id="features" className="py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                Platform Features
              </span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl">
                Built for Practical, Safe Upcycling
              </h2>
            </div>
            <Link
              to={user ? '/dashboard' : '/auth?mode=signup'}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 hover:text-emerald-800"
            >
              Try ReUseHub AI now <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ title, description, Icon }) => (
              <div
                key={title}
                className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-soft"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-emerald-950">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-900/70">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Environmental Impact & About */}
      <section id="about" className="pb-20 pt-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-3xl bg-emerald-900 p-8 text-white shadow-soft sm:p-12">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-800 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-200">
                  <Trees className="h-4 w-4" />
                  Measurable Environmental Impact
                </div>
                <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  Track Every Kilogram You Divert From Disposal
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100/85 sm:text-base">
                  Every project you complete inside your dashboard updates your personal
                  sustainability ledger using transparent item-weight estimates—never inflated or
                  fabricated numbers. When an item is hazardous, we guide you straight to certified
                  recycling instead.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
                <Link
                  to={user ? '/dashboard' : '/auth?mode=signup'}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-bold text-emerald-900 shadow-sm transition hover:bg-emerald-50"
                >
                  Start Transforming Waste
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
