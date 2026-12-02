import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  IndianRupee,
  Layers,
  ListChecks,
  Recycle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import EcoBackground from '../components/EcoBackground';
import IdeasBinReveal from '../components/IdeasBinReveal';
import ItemChatPanel from '../components/ItemChatPanel';
import { IdeaProductVisual } from '../components/ProductVisuals';
import { useReuse } from '../context/ReuseContext';
import { assignIdeaVisuals, formatCostInRupees } from '../lib/ideaImages';

const DIFFICULTY_STYLES = {
  Easy: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  Medium: 'bg-teal-100 text-teal-800 border-teal-200',
  Hard: 'bg-emerald-900 text-white border-emerald-900',
};

function getCommonUsePoints(commonUses) {
  if (Array.isArray(commonUses)) {
    return commonUses.map((s) => String(s).trim()).filter(Boolean).slice(0, 2);
  }
  const text = String(commonUses || '').trim();
  if (!text) return [];

  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length >= 2) {
    return sentences.slice(0, 2);
  }

  const clauses = text
    .split(/;\s*|,\s+and\s+|\s+and\s+(?=[a-z])/i)
    .map((s) => s.trim())
    .filter(Boolean);
  if (clauses.length >= 2) {
    return clauses.slice(0, 2);
  }

  return [text];
}

export default function ResultsPage() {
  const { analysisResult, uploadedImagePreview, selectProjectIdea } = useReuse();
  const [expandedSteps, setExpandedSteps] = useState({});
  const navigate = useNavigate();

  const ideaVisuals = useMemo(
    () =>
      assignIdeaVisuals(
        analysisResult?.reuse_ideas || [],
        analysisResult?.object_name || '',
        analysisResult?.material || ''
      ),
    [analysisResult]
  );

  const revealKey = analysisResult
    ? `${analysisResult.object_name}::${analysisResult.condition_summary}`
    : 'empty';

  if (!analysisResult) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-emerald-100 bg-white p-10 shadow-soft">
          <Sparkles className="mx-auto h-10 w-10 text-emerald-600" />
          <h1 className="mt-4 text-2xl font-extrabold text-emerald-950">
            No Waste Analysis Selected
          </h1>
          <p className="mt-2 text-sm text-emerald-900/70">
            Upload an image or describe a discarded object on the dashboard to view five
            AI-generated reuse ideas.
          </p>
          <Link
            to="/dashboard"
            className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const handleMakeThis = (idea) => {
    selectProjectIdea(idea);
    navigate('/tutorial');
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] overflow-hidden bg-transparent pb-16 pt-8 text-emerald-950">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Link>
          <span className="rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800">
            Analyzed via {analysisResult.input_mode === 'image' ? 'Image Upload' : 'Text Description'}
          </span>
        </div>

        {/* Item Overview Banner */}
        <section className="mt-6 rounded-3xl border border-emerald-100 bg-white p-6 shadow-soft sm:p-8">
          <div className="grid items-center gap-6 lg:grid-cols-12">
            {analysisResult.input_mode === 'image' && uploadedImagePreview && (
              <div className="lg:col-span-4">
                <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50/40">
                  <img
                    src={uploadedImagePreview}
                    alt={analysisResult.object_name}
                    className="h-60 w-full object-contain"
                  />
                </div>
                <p className="mt-2 text-center text-[11px] font-medium text-emerald-900/60">
                  Original uploaded image
                </p>
              </div>
            )}

            <div
              className={
                analysisResult.input_mode === 'image' && uploadedImagePreview
                  ? 'lg:col-span-8'
                  : 'lg:col-span-12'
              }
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  <Layers className="h-3.5 w-3.5" />
                  {analysisResult.category}
                </span>
                <span className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold text-emerald-900">
                  Material: {analysisResult.material}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                    analysisResult.is_hazardous
                      ? 'bg-red-100 text-red-800'
                      : 'bg-emerald-600 text-white'
                  }`}
                >
                  <Recycle className="h-3.5 w-3.5" />
                  {analysisResult.reusability_status || 'Reusable'}
                </span>
                <span className="rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-semibold text-emerald-900">
                  Est. Weight: {analysisResult.estimated_weight_kg} kg
                </span>
              </div>

              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl">
                {analysisResult.object_name}
              </h1>

              <div className="mt-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Common Uses
                </p>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-emerald-950">
                  {getCommonUsePoints(analysisResult.common_uses).map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Safety Banner */}
          {analysisResult.is_hazardous ? (
            <div className="mt-6 rounded-2xl border-2 border-red-300 bg-red-50 p-5 text-red-950">
              <div className="flex items-start gap-3">
                <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-red-600" />
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-extrabold text-red-900">
                    Hazardous Material Safety Alert
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-red-900">
                    {analysisResult.hazard_warning}
                  </p>
                  <ul className="mt-3 grid gap-x-6 gap-y-2 text-xs font-medium text-red-900 sm:grid-cols-2">
                    {analysisResult.safety_precautions.slice(0, 4).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    Safety Precautions
                  </p>
                  <ul className="mt-2 grid gap-x-6 gap-y-2 text-xs text-emerald-900 sm:grid-cols-2">
                    {analysisResult.safety_precautions.slice(0, 4).map((precaution) => (
                      <li key={precaution} className="flex items-start gap-1.5">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                        <span>{precaution}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Five Reuse Suggestions Grid */}
        <section className="mt-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-600">
                Gemini AI Recommendations
              </span>
              <h2 className="mt-1 text-2xl font-extrabold text-emerald-950">
                {analysisResult.reuse_ideas.length > 0
                  ? `${analysisResult.reuse_ideas.length} Tailored Reuse Ideas for Your ${analysisResult.object_name}`
                  : analysisResult.needs_clarification
                  ? `Clarification Needed for ${analysisResult.object_name}`
                  : `Safe Handling & Recycling Guidance for ${analysisResult.object_name}`}
              </h2>
            </div>
            {analysisResult.reuse_ideas.length > 0 && (
              <p className="text-xs font-medium text-emerald-900/65">
                Click <strong>Make This</strong> on any card to open the step-by-step DIY tutorial.
              </p>
            )}
          </div>

          {analysisResult.needs_clarification ? (
            <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50/70 p-6 text-emerald-950">
              <p className="text-sm font-bold text-amber-900">
                More Detail Needed for Accurate Reuse Ideas
              </p>
              <p className="mt-2 text-sm text-amber-950">
                {analysisResult.clarification_question ||
                  'Please return to the dashboard and specify the exact material and physical condition of this item.'}
              </p>
              <Link
                to="/dashboard"
                className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
              >
                <ArrowLeft className="h-4 w-4" />
                Refine Description
              </Link>
            </div>
          ) : analysisResult.reuse_ideas.length === 0 ? (
            <div className="mt-6 rounded-3xl border border-red-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-red-700">
                Safe Handling &amp; Authorized Recycling Advice
              </p>
              <p className="mt-2 text-sm leading-relaxed text-emerald-950">
                {analysisResult.recycling_advice ||
                  analysisResult.hazard_warning ||
                  'Safe DIY reuse is not recommended for this item. Please take it to an authorized recycling drop-off facility.'}
              </p>
            </div>
          ) : (
          <IdeasBinReveal
            revealKey={revealKey}
            items={analysisResult.reuse_ideas}
            renderCard={(idea, index) => (
              <article
                className="flex w-full flex-col justify-between rounded-3xl border border-emerald-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-soft"
              >
                <div>
                  {/* 1. Final end product image */}
                  <IdeaProductVisual
                    visual={ideaVisuals[index]}
                    title={idea.title}
                    className="h-44 w-full"
                  />

                  {/* 2. Idea #number, Title, Est. cost in Rupees, Est. time */}
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-emerald-600">
                      IDEA #{index + 1}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                        DIFFICULTY_STYLES[idea.difficulty] || DIFFICULTY_STYLES.Easy
                      }`}
                    >
                      {idea.difficulty}
                    </span>
                  </div>

                  <h3 className="mt-2 text-lg font-extrabold text-emerald-950">
                    {idea.title}
                  </h3>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl bg-emerald-50/70 p-3 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-900">
                      <IndianRupee className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{formatCostInRupees(idea.estimated_cost)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-900">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{idea.time_required}</span>
                    </div>
                  </div>

                  {/* 3. Materials required, Quick step, Make This */}
                  <div className="mt-4">
                    <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                      <Wrench className="h-3.5 w-3.5 text-emerald-600" />
                      Materials Required
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {idea.materials_required.map((mat) => (
                        <span
                          key={mat}
                          className="rounded-lg border border-emerald-100 bg-emerald-50/60 px-2.5 py-1 text-[11px] font-medium text-emerald-900"
                        >
                          {mat}
                        </span>
                      ))}
                    </div>
                  </div>

                  {idea.steps_preview?.length > 0 && (
                    <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSteps((prev) => ({
                            ...prev,
                            [idea.id || index]: !prev[idea.id || index],
                          }))
                        }
                        className="flex w-full items-center justify-between text-xs font-bold text-emerald-800"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <ListChecks className="h-3.5 w-3.5 text-emerald-600" />
                          Quick Step-by-Step Outline ({idea.steps_preview.length} steps)
                        </span>
                        {expandedSteps[idea.id || index] ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                      {expandedSteps[idea.id || index] && (
                        <ol className="mt-2 list-decimal space-y-1 pl-4 text-xs text-emerald-900/80">
                          {idea.steps_preview.map((st, sIdx) => (
                            <li key={sIdx}>{st}</li>
                          ))}
                        </ol>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleMakeThis(idea)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  Make This
                  <ArrowRight className="h-4 w-4" />
                </button>
              </article>
            )}
          />
          )}
        </section>

        {/* Follow-up Chat with ReUseHub AI */}
        <div className="mt-8">
          <ItemChatPanel />
        </div>
      </div>
    </div>
  );
}
