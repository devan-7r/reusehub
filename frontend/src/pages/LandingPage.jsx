import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpenCheck,
  Camera,
  Leaf,
  Recycle,
  ShieldCheck,
  Sparkles,
  Trees,
} from 'lucide-react';
import Footer from '../components/Footer';
import ReelmarkHero from '../components/ReelmarkHero';
import ScrollReveal from '../components/ScrollReveal';
import ScrollTrainTrack from '../components/ScrollTrainTrack';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    title: 'AI Vision & Condition Intelligence',
    description:
      'Identifies objects and materials from photos while factoring cracks, stains, rust, or missing parts into every suggestion.',
    Icon: Camera,
    badge: 'Vision AI',
    span: 'lg:col-span-7',
    accent: 'from-[#DAE7C7]/50 via-white to-white',
  },
  {
    title: 'Five Custom Reuse Ideas',
    description:
      'Receive five distinct, realistic projects complete with difficulty rating, time estimate, cost range, and tools needed.',
    Icon: Recycle,
    badge: '5 Concepts',
    span: 'lg:col-span-5',
    accent: 'from-white via-white to-[#F5F8EF]',
  },
  {
    title: 'Interactive DIY Tutorials',
    description:
      'Step-by-step guided instructions with tickable materials lists, progress tracking, and relevant YouTube video tutorials.',
    Icon: BookOpenCheck,
    badge: 'Guided Build',
    span: 'lg:col-span-5',
    accent: 'from-white via-white to-[#F5F8EF]',
  },
  {
    title: 'Safety-First Guardrails',
    description:
      'Automatically blocks unsafe DIY instructions for lithium-ion batteries, damaged electronics, chemicals, and sharp hazards.',
    Icon: ShieldCheck,
    badge: 'Hazard Guard',
    span: 'lg:col-span-7',
    accent: 'from-[#DAE7C7]/45 via-white to-white',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    eyebrow: 'Input',
    title: 'Capture or Describe',
    description:
      'Upload a photo of any discarded household item or describe it in plain words along with its real physical condition.',
    Icon: Camera,
  },
  {
    step: '02',
    eyebrow: 'Intelligence',
    title: 'Safety & Idea Matching',
    description:
      'Gemini AI screens for hazardous materials first, then crafts five practical upcycling projects tailored to the item.',
    Icon: ShieldCheck,
  },
  {
    step: '03',
    eyebrow: 'Execution',
    title: 'Build & Track Impact',
    description:
      'Follow interactive step-by-step tutorials with YouTube guides and log every kilogram diverted from landfill.',
    Icon: Sparkles,
  },
];

const MATERIALS_TICKER = [
  'Glass Jars & Bottles',
  'Cardboard & Packaging',
  'Denim & Textiles',
  'Plastic Containers',
  'Scrap Wood & Pallets',
  'Tin & Aluminum Cans',
  'Ceramic & Pottery',
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="bg-transparent text-[#1D1D1F]">
      {/* Reelmark-style Hero */}
      <ReelmarkHero />

      {/* Circular Materials Ticker */}
      <div className="border-y border-black/10 bg-white/75 py-3.5 backdrop-blur-md">
        <div className="flex overflow-hidden select-none">
          <div className="flex shrink-0 items-center gap-8 pr-8 animate-marquee">
            {[...MATERIALS_TICKER, ...MATERIALS_TICKER].map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-widest text-[#08482D]/80"
              >
                <Leaf className="h-3.5 w-3.5 text-[#08482D]" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* How It Works — Apple Editorial 3-Column Layout */}
      <section id="how-it-works" className="relative py-20 lg:py-28">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <ScrollReveal className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center rounded-full bg-[#DAE7C7] px-4 py-1 text-xs font-semibold tracking-wide text-[#08482D]">
              How It Works
            </span>
            <h2 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-[#000000] sm:text-5xl sm:leading-[1.06]">
              From discarded object to{' '}
              <span className="text-[#08482D]">finished creation.</span>
            </h2>
            <p className="mt-4 text-lg leading-relaxed tracking-[-0.01em] text-[#6F6F6F]">
              Three thoughtful stages designed to make sustainable upcycling effortless, creative,
              and safe.
            </p>
          </ScrollReveal>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map(({ step, eyebrow, title, description, Icon }, index) => (
              <ScrollReveal
                key={step}
                delay={index * 90}
                className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-black/10 bg-white/80 p-8 shadow-soft backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:bg-white/95"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest text-[#08482D]">
                      {step} · {eyebrow}
                    </span>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DAE7C7]/75 text-[#08482D] transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                  <h3 className="mt-7 font-display text-2xl font-bold tracking-[-0.02em] text-[#000000]">
                    {title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#6F6F6F]">{description}</p>
                </div>
                <div className="mt-8 h-1 w-12 rounded-full bg-[#DAE7C7] transition-all duration-300 group-hover:w-20 group-hover:bg-[#08482D]" />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features — Apple Bento Grid */}
      <section
        id="features"
        className="relative border-t border-black/10 bg-white/60 py-20 backdrop-blur-sm lg:py-28"
      >
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <ScrollReveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full bg-[#DAE7C7] px-3.5 py-1 text-xs font-semibold tracking-wide text-[#08482D]">
                Platform Capabilities
              </span>
              <h2 className="mt-4 font-display text-4xl font-bold tracking-[-0.03em] text-[#000000] sm:text-5xl sm:leading-[1.06]">
                Built for practical,{' '}
                <span className="text-[#08482D]">safe upcycling.</span>
              </h2>
            </div>
            <Link
              to={user ? '/dashboard' : '/auth?mode=signup'}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#08482D] transition hover:opacity-80"
            >
              Try ReUseHub AI now
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </ScrollReveal>

          <div className="mt-12 grid gap-6 lg:grid-cols-12">
            {FEATURES.map(({ title, description, Icon, badge, span }, index) => (
              <ScrollReveal
                key={title}
                delay={index * 80}
                className={`${span} group relative overflow-hidden rounded-[28px] border border-black/10 bg-white/85 p-8 sm:p-9 shadow-soft backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:bg-white`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#08482D] text-[#DAE7C7] shadow-sm transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full bg-[#DAE7C7]/80 px-3.5 py-1 text-xs font-semibold text-[#08482D]">
                    {badge}
                  </span>
                </div>
                <h3 className="mt-7 font-display text-2xl font-bold tracking-[-0.02em] text-[#000000]">
                  {title}
                </h3>
                <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#6F6F6F]">
                  {description}
                </p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Environmental Impact & About — Apple Monolith Card */}
      <section id="about" className="py-20 lg:py-24">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-[32px] bg-[#08482D] p-8 text-white shadow-soft sm:p-12 lg:p-16">
              <svg
                viewBox="0 0 400 400"
                className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 text-[#DAE7C7]/10 animate-spin-slow"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="200"
                  cy="200"
                  r="170"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="10 12"
                />
                <circle
                  cx="200"
                  cy="200"
                  r="125"
                  stroke="currentColor"
                  strokeWidth="1"
                  strokeDasharray="4 8"
                />
              </svg>

              <div className="relative z-10 grid items-center gap-10 lg:grid-cols-12">
                <div className="lg:col-span-8">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#DAE7C7]/15 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#DAE7C7] ring-1 ring-[#DAE7C7]/25">
                    <Trees className="h-4 w-4" />
                    Measurable Environmental Impact
                  </div>
                  <h2 className="mt-5 font-display text-3xl font-bold tracking-[-0.03em] sm:text-5xl sm:leading-[1.06]">
                    Track every kilogram you{' '}
                    <span className="text-[#DAE7C7]">divert from disposal.</span>
                  </h2>
                  <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#F5F8EF]/85">
                    Every project you complete inside your dashboard updates your personal
                    sustainability ledger using transparent item-weight estimates—never inflated or
                    fabricated numbers. When an item is hazardous, we guide you straight to
                    certified recycling instead.
                  </p>

                  <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/15 pt-7 max-w-lg">
                    <div>
                      <div className="font-display text-2xl font-bold text-[#DAE7C7] sm:text-3xl">
                        5 Ideas
                      </div>
                      <div className="mt-1 text-xs text-white/70">Per analyzed item</div>
                    </div>
                    <div>
                      <div className="font-display text-2xl font-bold text-[#DAE7C7] sm:text-3xl">
                        Safety
                      </div>
                      <div className="mt-1 text-xs text-white/70">Hazard-first checks</div>
                    </div>
                    <div>
                      <div className="font-display text-2xl font-bold text-[#DAE7C7] sm:text-3xl">
                        100%
                      </div>
                      <div className="mt-1 text-xs text-white/70">Guided DIY steps</div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:justify-end">
                  <Link
                    to={user ? '/dashboard' : '/auth?mode=signup'}
                    className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#DAE7C7] px-7 py-4 text-sm font-bold text-[#08482D] shadow-lg transition duration-300 hover:-translate-y-0.5 hover:bg-white"
                  >
                    Start Transforming Waste
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Sticky Curvy Zigzag Train Track that follows scroll at the bottom */}
      <ScrollTrainTrack />

      <Footer />
    </div>
  );
}
