import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  IndianRupee,
  Languages,
  Lightbulb,
  Loader2,
  Play,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
  Youtube,
} from 'lucide-react';
import EcoBackground from '../components/EcoBackground';
import ItemChatPanel from '../components/ItemChatPanel';
import { IdeaProductVisual } from '../components/ProductVisuals';
import RecycleLoadingView from '../components/RecycleLoadingView';
import { useReuse } from '../context/ReuseContext';
import {
  fetchReferenceImage,
  generateTutorial,
  searchYouTubeTutorials,
  translateTutorial,
} from '../lib/api';
import {
  formatCostInRupees,
  getSelectedIdeaVisual,
} from '../lib/ideaImages';

const TUTORIAL_LANGUAGES = [
  { code: 'en', name: 'English', nativeLabel: 'English' },
  { code: 'ta', name: 'Tamil', nativeLabel: 'தமிழ் (Tamil)' },
  { code: 'hi', name: 'Hindi', nativeLabel: 'हिन्दी (Hindi)' },
  { code: 'ml', name: 'Malayalam', nativeLabel: 'മലയാളം (Malayalam)' },
  { code: 'kn', name: 'Kannada', nativeLabel: 'ಕನ್ನಡ (Kannada)' },
  { code: 'te', name: 'Telugu', nativeLabel: 'తెలుగు (Telugu)' },
  { code: 'mr', name: 'Marathi', nativeLabel: 'मराठी (Marathi)' },
  { code: 'bn', name: 'Bengali', nativeLabel: 'বাংলা (Bengali)' },
  { code: 'gu', name: 'Gujarati', nativeLabel: 'ગુજરાતી (Gujarati)' },
  { code: 'pa', name: 'Punjabi', nativeLabel: 'ਪੰਜਾਬੀ (Punjabi)' },
];

const DEFAULT_UI_LABELS = {
  back_to_suggestions: 'Back to 5 Suggestions',
  dashboard: 'Dashboard',
  source_item: 'Source Item',
  safety_warning_title: 'Safety Warning — Hazardous Material Detected',
  safety_precautions_title: 'Safety Precautions Before You Begin',
  diy_project_overview: 'DIY Project Overview',
  difficulty_label: 'Difficulty',
  est_cost_label: 'Est. Cost',
  time_label: 'Time',
  mark_completed: 'Mark Project as Completed',
  completed_recorded: 'Completed & Recorded in Impact',
  step_by_step_instructions: 'Step-by-Step Instructions',
  step_label: 'Step',
  of_label: 'of',
  tools_for_step: 'Tools / Materials for This Step',
  precaution_label: 'Precaution',
  previous_step: 'Previous Step',
  next_step: 'Next Step',
  finish_mark_complete: 'Finish & Mark Complete',
  project_completed: 'Project Completed',
  pro_tips_title: 'Pro Tips to Upgrade Your Finished Project',
  required_materials: 'Required Materials',
  essential_label: 'Essential',
  optional_label: 'Optional',
  qty_label: 'Qty',
  est_label: 'Est.',
  video_guides: 'Video Guides',
  related_youtube: 'Related YouTube DIY Tutorials',
  open_youtube_search: 'Open YouTube Search',
  play_tutorial: 'Play Tutorial',
};

export default function TutorialPage() {
  const {
    analysisResult,
    uploadedImagePreview,
    selectedIdea,
    tutorialCache,
    cacheTutorial,
    markProjectCompleted,
    isProjectCompleted,
  } = useReuse();

  const cacheKey =
    analysisResult && selectedIdea
      ? `${analysisResult.object_name}::${selectedIdea.title}`
      : '';

  const hasCachedTutorial = Boolean(cacheKey && tutorialCache[cacheKey]);
  const [tutorial, setTutorial] = useState(
    hasCachedTutorial ? tutorialCache[cacheKey] : null
  );
  const [loadingTutorial, setLoadingTutorial] = useState(
    !hasCachedTutorial && Boolean(analysisResult && selectedIdea)
  );
  const [tutorialError, setTutorialError] = useState('');

  const [ytData, setYtData] = useState(null);
  const [loadingYt, setLoadingYt] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);

  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [completionBanner, setCompletionBanner] = useState('');
  const [searchedItemImage, setSearchedItemImage] = useState(null);
  const [stepImgFailed, setStepImgFailed] = useState(false);

  const [selectedLangCode, setSelectedLangCode] = useState('en');
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [translatingLang, setTranslatingLang] = useState(false);
  const [translationError, setTranslationError] = useState('');
  const [translatedCache, setTranslatedCache] = useState({});
  const langMenuRef = useRef(null);

  const loadYouTube = useCallback(async (query) => {
    setLoadingYt(true);
    try {
      const res = await searchYouTubeTutorials(query, 4);
      setYtData(res);
    } catch {
      setYtData({
        configured: false,
        query,
        videos: [],
        fallback_search_url: `https://www.youtube.com/results?search_query=${encodeURIComponent(
          query
        )}`,
        message: 'Unable to fetch YouTube results right now. Use the direct YouTube link below.',
      });
    } finally {
      setLoadingYt(false);
    }
  }, []);

  const fetchTutorialData = useCallback(
    async (forceRefresh = false) => {
      if (!analysisResult || !selectedIdea) return;

      if (!forceRefresh && cacheKey && tutorialCache[cacheKey]) {
        const cached = tutorialCache[cacheKey];
        setTutorial(cached);
        setCurrentStepIdx(0);
        loadYouTube(
          cached.youtube_query ||
            `DIY ${selectedIdea.title} from ${analysisResult.object_name}`
        );
        return;
      }

      setLoadingTutorial(true);
      setTutorialError('');
      try {
        const payload = {
          object_name: analysisResult.object_name,
          category: analysisResult.category,
          material: analysisResult.material,
          condition_summary: analysisResult.condition_summary,
          is_hazardous: analysisResult.is_hazardous,
          selected_idea: {
            id: selectedIdea.id,
            title: selectedIdea.title,
            description: selectedIdea.description,
            difficulty: selectedIdea.difficulty,
            estimated_cost: selectedIdea.estimated_cost,
            time_required: selectedIdea.time_required,
            materials_required: selectedIdea.materials_required || [],
            visual_category: selectedIdea.visual_category || 'craft',
          },
        };

        const generated = await generateTutorial(payload);
        setTutorial(generated);
        setCurrentStepIdx(0);
        if (cacheKey) {
          cacheTutorial(cacheKey, generated);
        }
        loadYouTube(
          generated.youtube_query ||
            `DIY ${selectedIdea.title} from ${analysisResult.object_name}`
        );
      } catch (err) {
        setTutorialError(err.message || 'Could not generate DIY tutorial.');
      } finally {
        setLoadingTutorial(false);
      }
    },
    [analysisResult, selectedIdea, cacheKey, tutorialCache, cacheTutorial, loadYouTube]
  );

  useEffect(() => {
    fetchTutorialData(false);
  }, [fetchTutorialData]);

  useEffect(() => {
    let active = true;
    setStepImgFailed(false);
    setSearchedItemImage(null);

    if (uploadedImagePreview || !analysisResult?.object_name) {
      return () => {
        active = false;
      };
    }

    fetchReferenceImage(analysisResult.object_name)
      .then((url) => {
        if (active && url) {
          setSearchedItemImage(url);
        }
      })
      .catch(() => {
        // Keep step layout clean when offline or unavailable
      });

    return () => {
      active = false;
    };
  }, [uploadedImagePreview, analysisResult?.object_name]);

  useEffect(() => {
    setSelectedLangCode('en');
    setLangMenuOpen(false);
    setTranslationError('');
  }, [cacheKey]);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handleClickOutside = (e) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target)) {
        setLangMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [langMenuOpen]);

  const handleSelectLanguage = async (lang) => {
    setLangMenuOpen(false);
    setTranslationError('');
    if (!tutorial || lang.code === selectedLangCode) return;
    if (lang.code === 'en') {
      setSelectedLangCode('en');
      return;
    }

    const tKey = `${cacheKey}::${lang.code}`;
    if (translatedCache[tKey]) {
      setSelectedLangCode(lang.code);
      return;
    }

    setTranslatingLang(true);
    try {
      const translated = await translateTutorial({
        target_language: lang.name,
        source_item_name: analysisResult?.object_name || '',
        tutorial,
        item_context: {
          category: analysisResult?.category,
          material: analysisResult?.material,
          condition_summary: analysisResult?.condition_summary,
        },
      });
      setTranslatedCache((prev) => ({ ...prev, [tKey]: translated }));
      setSelectedLangCode(lang.code);
    } catch (err) {
      setTranslationError(
        err.message || `Could not translate page to ${lang.name}. Please try again.`
      );
    } finally {
      setTranslatingLang(false);
    }
  };

  if (!analysisResult || !selectedIdea) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-emerald-100 bg-white p-10 shadow-soft">
          <Sparkles className="mx-auto h-10 w-10 text-emerald-600" />
          <h1 className="mt-4 text-2xl font-extrabold text-emerald-950">
            Select a Reuse Idea First
          </h1>
          <p className="mt-2 text-sm text-emerald-900/70">
            Choose one of the five AI suggestions from your analysis results to open its detailed
            DIY tutorial.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/results"
              className="rounded-2xl border border-emerald-200 bg-white px-5 py-3 text-sm font-bold text-emerald-800 hover:bg-emerald-50"
            >
              Back to Suggestions
            </Link>
            <Link
              to="/dashboard"
              className="rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loadingTutorial || (!tutorial && !tutorialError)) {
    return (
      <div className="min-h-[calc(100vh-140px)] bg-emerald-50/40">
        <RecycleLoadingView
          projectTitle={selectedIdea.title}
          objectName={analysisResult.object_name}
        />
      </div>
    );
  }

  const completed = tutorial ? isProjectCompleted(tutorial.project_name) : false;

  const handleMarkCompleted = () => {
    if (!tutorial) return;
    const newlyAdded = markProjectCompleted(tutorial);
    setCompletionBanner(
      newlyAdded
        ? `Project marked complete! Added ${analysisResult.estimated_weight_kg} kg diverted to your Environmental Impact ledger.`
        : 'This project is already recorded in your completed projects.'
    );
  };

  const activeTranslation =
    selectedLangCode !== 'en' && cacheKey
      ? translatedCache[`${cacheKey}::${selectedLangCode}`] || null
      : null;

  const displayTutorial = activeTranslation
    ? {
        ...tutorial,
        project_name: activeTranslation.project_name || tutorial.project_name,
        overview: activeTranslation.overview || tutorial.overview,
        difficulty: activeTranslation.difficulty_label || tutorial.difficulty,
        completion_time: activeTranslation.completion_time || tutorial.completion_time,
        safety_warning: activeTranslation.safety_warning ?? tutorial.safety_warning,
        safety_precautions:
          activeTranslation.safety_precautions?.length > 0
            ? activeTranslation.safety_precautions
            : tutorial.safety_precautions,
        materials:
          activeTranslation.materials?.length > 0
            ? activeTranslation.materials
            : tutorial.materials,
        steps:
          activeTranslation.steps?.length > 0
            ? activeTranslation.steps
            : tutorial.steps,
        improvement_tips:
          activeTranslation.improvement_tips?.length > 0
            ? activeTranslation.improvement_tips
            : tutorial.improvement_tips,
      }
    : tutorial;

  const displaySourceItemName =
    activeTranslation?.source_item_name || analysisResult.object_name;

  const ui = activeTranslation?.ui_labels
    ? { ...DEFAULT_UI_LABELS, ...activeTranslation.ui_labels }
    : DEFAULT_UI_LABELS;

  const activeLanguage =
    TUTORIAL_LANGUAGES.find((l) => l.code === selectedLangCode) || TUTORIAL_LANGUAGES[0];

  const steps = displayTutorial?.steps || [];
  const activeStep = steps[currentStepIdx] || null;
  const stepImageSrc = uploadedImagePreview || (!stepImgFailed ? searchedItemImage : null);
  const progressPercent =
    steps.length > 0 ? Math.round(((currentStepIdx + 1) / steps.length) * 100) : 0;

  return (
    <div className="relative min-h-[calc(100vh-140px)] overflow-hidden bg-transparent pb-16 pt-8 text-emerald-950">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Persistent Navigation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/results"
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-4 py-2 text-sm font-bold text-emerald-800 shadow-sm hover:bg-emerald-50"
            >
              <ArrowLeft className="h-4 w-4" />
              {ui.back_to_suggestions}
            </Link>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-100"
            >
              {ui.dashboard}
            </Link>
          </div>

          <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-emerald-800 shadow-sm">
            {ui.source_item}: {displaySourceItemName}
          </span>
        </div>

        {/* Error State */}
        {!loadingTutorial && tutorialError && (
          <div className="mt-6 rounded-3xl border border-red-200 bg-white p-8 text-center shadow-soft">
            <AlertCircle className="mx-auto h-10 w-10 text-red-600" />
            <h2 className="mt-3 text-xl font-extrabold text-emerald-950">
              Unable to Load DIY Tutorial
            </h2>
            <p className="mt-2 text-sm text-red-700">{tutorialError}</p>
            <button
              type="button"
              onClick={() => fetchTutorialData(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <RefreshCw className="h-4 w-4" />
              Retry Tutorial Generation
            </button>
          </div>
        )}

        {/* Loaded Tutorial Content */}
        {!loadingTutorial && !tutorialError && tutorial && (
          <div className="mt-6 space-y-6">
            {/* Safety First Banner (Always visible before starting) */}
            {displayTutorial.is_hazardous ? (
              <div className="rounded-3xl border-2 border-red-300 bg-red-50 p-6 text-red-950 shadow-sm">
                <div className="flex items-start gap-3.5">
                  <ShieldAlert className="mt-0.5 h-7 w-7 shrink-0 text-red-600" />
                  <div>
                    <h2 className="text-lg font-extrabold text-red-900">
                      {ui.safety_warning_title}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed">
                      {displayTutorial.safety_warning}
                    </p>
                    <ul className="mt-3 list-disc space-y-1 pl-5 text-xs font-semibold">
                      {displayTutorial.safety_precautions.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-emerald-200 bg-white p-5 shadow-sm">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                      {ui.safety_precautions_title}
                    </p>
                    <ul className="mt-2 grid gap-1.5 text-xs text-emerald-900 sm:grid-cols-2">
                      {displayTutorial.safety_precautions.map((p) => (
                        <li key={p} className="flex items-start gap-1.5">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* A. Project Overview */}
            <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-soft sm:p-8">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5">
                  <IdeaProductVisual
                    visual={getSelectedIdeaVisual(
                      analysisResult?.reuse_ideas,
                      selectedIdea,
                      tutorial,
                      analysisResult?.object_name || '',
                      analysisResult?.material || ''
                    )}
                    title={displayTutorial.project_name}
                    className="h-60 w-full shadow-sm sm:h-64"
                  />
                </div>
                <div className="lg:col-span-7">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    <Sparkles className="h-3.5 w-3.5" />
                    {ui.diy_project_overview}
                  </span>
                  <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl">
                    {displayTutorial.project_name}
                  </h1>
                  <p className="mt-3 text-sm leading-relaxed text-emerald-900/80 sm:text-base">
                    {displayTutorial.overview}
                  </p>

                  <div className="mt-5 grid grid-cols-3 gap-3">
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3.5">
                      <p className="text-[11px] font-bold uppercase text-emerald-700">
                        {ui.difficulty_label}
                      </p>
                      <p className="mt-1 text-sm font-extrabold text-emerald-950">
                        {displayTutorial.difficulty}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3.5">
                      <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-emerald-700">
                        <IndianRupee className="h-3.5 w-3.5" />
                        {ui.est_cost_label}
                      </p>
                      <p className="mt-1 text-sm font-extrabold text-emerald-950">
                        {formatCostInRupees(displayTutorial.estimated_cost)}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-3.5">
                      <p className="flex items-center gap-1 text-[11px] font-bold uppercase text-emerald-700">
                        <Clock className="h-3.5 w-3.5" />
                        {ui.time_label}
                      </p>
                      <p className="mt-1 text-sm font-extrabold text-emerald-950">
                        {displayTutorial.completion_time}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleMarkCompleted}
                      disabled={completed}
                      className={`inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold transition ${
                        completed
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                      }`}
                    >
                      <Award className="h-4 w-4" />
                      {completed ? ui.completed_recorded : ui.mark_completed}
                    </button>

                    {/* 10 Indian Languages Selector */}
                    <div ref={langMenuRef} className="relative">
                      <button
                        type="button"
                        onClick={() => setLangMenuOpen((open) => !open)}
                        disabled={translatingLang}
                        aria-haspopup="listbox"
                        aria-expanded={langMenuOpen}
                        className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm font-bold text-emerald-900 shadow-sm transition hover:bg-emerald-50 disabled:cursor-wait disabled:opacity-75"
                      >
                        {translatingLang ? (
                          <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                        ) : (
                          <Languages className="h-4 w-4 text-emerald-600" />
                        )}
                        <span>{activeLanguage.nativeLabel}</span>
                        <ChevronDown
                          className={`h-4 w-4 text-emerald-700 transition-transform ${
                            langMenuOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {langMenuOpen && (
                        <ul
                          role="listbox"
                          aria-label="Select tutorial language"
                          className="absolute left-0 top-full z-30 mt-2 flex max-h-80 w-60 flex-col overflow-y-auto rounded-2xl border border-emerald-200 bg-white p-1.5 shadow-xl"
                        >
                          {TUTORIAL_LANGUAGES.map((lang) => {
                            const isSelected = lang.code === selectedLangCode;
                            return (
                              <li key={lang.code} role="option" aria-selected={isSelected}>
                                <button
                                  type="button"
                                  onClick={() => handleSelectLanguage(lang)}
                                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                                    isSelected
                                      ? 'bg-emerald-600 text-white'
                                      : 'text-emerald-950 hover:bg-emerald-50'
                                  }`}
                                >
                                  <span>{lang.nativeLabel}</span>
                                  {isSelected && <Check className="h-4 w-4 shrink-0" />}
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </div>

                  {translationError && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{translationError}</span>
                    </div>
                  )}

                  {completionBanner && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      {completionBanner}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* B. Step-by-Step Instructions (left) + C. Required Materials (right) */}
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Step-by-Step Instructions */}
              <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8 lg:col-span-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-extrabold text-emerald-950">
                      {ui.step_by_step_instructions}
                    </h2>
                    <p className="text-xs font-semibold text-emerald-700">
                      {ui.step_label} {currentStepIdx + 1} {ui.of_label} {steps.length}
                    </p>
                  </div>

                  {/* Step quick-jump pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {steps.map((st, idx) => (
                      <button
                        key={st.step_number}
                        type="button"
                        onClick={() => setCurrentStepIdx(idx)}
                        className={`h-8 w-8 rounded-xl text-xs font-bold transition ${
                          idx === currentStepIdx
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : idx < currentStepIdx
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'border border-emerald-200 bg-white text-emerald-800 hover:bg-emerald-50'
                        }`}
                      >
                        {st.step_number}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Animated Progress Bar */}
                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                {/* Active Step Card */}
                {activeStep && (
                  <div
                    key={activeStep.step_number}
                    className="mt-6 grid gap-6 md:grid-cols-12 animate-fade-up"
                  >
                    {stepImageSrc && (
                      <div className="md:col-span-5">
                        <div className="flex h-full flex-col justify-between rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-emerald-100/70 p-4 shadow-sm">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-bold text-emerald-800 shadow-sm">
                              <span className="h-2 w-2 rounded-full bg-emerald-600" />
                              {displaySourceItemName}
                            </span>
                            <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                              {ui.step_label} {activeStep.step_number}
                            </span>
                          </div>

                          <div className="my-3 flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl border border-emerald-100 bg-white p-2 shadow-sm">
                            <img
                              src={stepImageSrc}
                              alt={`${displaySourceItemName} — ${ui.step_label} ${activeStep.step_number}`}
                              onError={() => {
                                if (!uploadedImagePreview) setStepImgFailed(true);
                              }}
                              className="h-full w-full rounded-xl object-contain"
                            />
                          </div>

                          <p className="rounded-xl border border-emerald-100 bg-white px-3.5 py-2.5 text-center text-xs font-medium leading-relaxed text-emerald-900">
                            {displaySourceItemName}
                          </p>
                        </div>
                      </div>
                    )}

                    <div
                      className={`flex flex-col justify-between ${
                        stepImageSrc ? 'md:col-span-7' : 'md:col-span-12'
                      }`}
                    >
                      <div>
                        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
                          {ui.step_label} {activeStep.step_number}
                        </span>
                        <h3 className="mt-1 text-xl font-extrabold text-emerald-950">
                          {activeStep.title}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-emerald-900/85 sm:text-base">
                          {activeStep.instruction}
                        </p>

                        {activeStep.tools_needed?.length > 0 && (
                          <div className="mt-4">
                            <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                              <Wrench className="h-3.5 w-3.5 text-emerald-600" />
                              {ui.tools_for_step}
                            </p>
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {activeStep.tools_needed.map((tool) => (
                                <span
                                  key={tool}
                                  className="rounded-lg border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-900"
                                >
                                  {tool}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {activeStep.precaution && (
                          <div className="mt-4 flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
                            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                            <span>
                              <strong>{ui.precaution_label}:</strong> {activeStep.precaution}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Previous / Next Navigation */}
                      <div className="mt-6 flex items-center justify-between gap-3 border-t border-emerald-100 pt-5">
                        <button
                          type="button"
                          onClick={() => setCurrentStepIdx((i) => Math.max(0, i - 1))}
                          disabled={currentStepIdx === 0}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-45"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          {ui.previous_step}
                        </button>

                        {currentStepIdx < steps.length - 1 ? (
                          <button
                            type="button"
                            onClick={() =>
                              setCurrentStepIdx((i) => Math.min(steps.length - 1, i + 1))
                            }
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                          >
                            {ui.next_step}
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={handleMarkCompleted}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            {completed ? ui.project_completed : ui.finish_mark_complete}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {/* Improvement Tips */}
                {displayTutorial.improvement_tips?.length > 0 && (
                  <div className="mt-8 rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                      <Lightbulb className="h-4 w-4 text-emerald-600" />
                      {ui.pro_tips_title}
                    </div>
                    <ul className="mt-2 space-y-1.5 text-xs text-emerald-900">
                      {displayTutorial.improvement_tips.map((tip) => (
                        <li key={tip} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-600" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* Required Materials (Right Side - Point by Point) */}
              <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm lg:col-span-4">
                <h2 className="text-lg font-extrabold text-emerald-950">
                  {ui.required_materials}
                </h2>

                <ol className="mt-4 space-y-2.5">
                  {displayTutorial.materials.map((mat, idx) => (
                    <li
                      key={`${mat.name}-${idx}`}
                      className="flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/35 p-3"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold text-white">
                        {idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="text-sm font-bold text-emerald-950">
                            {mat.name}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              mat.essential
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-white text-emerald-700'
                            }`}
                          >
                            {mat.essential ? ui.essential_label : ui.optional_label}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-emerald-900/70">
                          {ui.qty_label}: {mat.quantity} • {ui.est_label} {formatCostInRupees(mat.estimated_price)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            {/* D. YouTube Video Tutorial Integration */}
            <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-600">
                    <Youtube className="h-4 w-4" />
                    {ui.video_guides}
                  </div>
                  <h2 className="mt-1 text-xl font-extrabold text-emerald-950">
                    {ui.related_youtube}
                  </h2>
                </div>
                {ytData?.fallback_search_url && (
                  <a
                    href={ytData.fallback_search_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    {ui.open_youtube_search}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>

              {loadingYt ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-52 animate-pulse rounded-2xl border border-emerald-100 bg-emerald-50/70"
                    />
                  ))}
                </div>
              ) : ytData?.videos?.length > 0 ? (
                <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {ytData.videos.map((video) => (
                    <div
                      key={video.video_id}
                      className="flex flex-col justify-between overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-soft"
                    >
                      <div>
                        <div className="relative aspect-video bg-emerald-950">
                          <img
                            src={video.thumbnail_url}
                            alt={video.title}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                          {video.duration && (
                            <span className="absolute bottom-2 right-2 rounded-md bg-black/80 px-2 py-0.5 text-[11px] font-bold text-white">
                              {video.duration}
                            </span>
                          )}
                        </div>
                        <div className="p-4">
                          <h3 className="line-clamp-2 text-sm font-bold text-emerald-950">
                            {video.title}
                          </h3>
                          <p className="mt-1 text-xs font-medium text-emerald-700">
                            {video.channel_name}
                          </p>
                        </div>
                      </div>
                      <div className="px-4 pb-4">
                        <button
                          type="button"
                          onClick={() => setActiveVideo(video)}
                          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Play className="h-3.5 w-3.5" />
                          {ui.play_tutorial}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6">
                  <p className="text-sm font-bold text-emerald-950">
                    {ytData?.configured
                      ? 'No embeddable video tutorials returned'
                      : 'YouTube Data API Not Configured (Fallback Search Link)'}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-900/75">
                    {ytData?.message ||
                      'Add YOUTUBE_API_KEY to backend/.env for embedded video cards, or search YouTube directly below.'}
                  </p>
                  {ytData?.fallback_search_url && (
                    <a
                      href={ytData.fallback_search_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      <Youtube className="h-4 w-4" />
                      Search &ldquo;{ytData.query}&rdquo; on YouTube
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}
            </section>

            {/* Follow-up Chat with Item Context */}
            <ItemChatPanel />
          </div>
        )}
      </div>

      {/* Embedded YouTube Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-emerald-950/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
        >
          <div className="w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-emerald-100 px-5 py-4">
              <div className="min-w-0 pr-4">
                <h3 className="truncate text-sm font-extrabold text-emerald-950">
                  {activeVideo.title}
                </h3>
                <p className="text-xs text-emerald-700">{activeVideo.channel_name}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="rounded-xl border border-emerald-200 p-2 text-emerald-800 hover:bg-emerald-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={activeVideo.embed_url}
                title={activeVideo.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="flex items-center justify-between bg-emerald-50 px-5 py-3 text-xs">
              <span className="font-medium text-emerald-900">
                Watching inside ReUseHub AI
              </span>
              <a
                href={activeVideo.watch_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
              >
                Watch on YouTube <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
