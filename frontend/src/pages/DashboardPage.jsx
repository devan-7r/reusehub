import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Award,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  HelpCircle,
  History,
  Info,
  Leaf,
  Package,
  RefreshCw,
  Scale,
  ShieldAlert,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import EcoBackground from '../components/EcoBackground';
import TrainLoadingOverlay from '../components/TrainLoadingOverlay';
import { useAuth } from '../context/AuthContext';
import { useReuse } from '../context/ReuseContext';
import {
  analyzeWasteImage,
  analyzeWasteText,
  getHealthStatus,
  identifyWasteImage,
} from '../lib/api';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

const CONDITION_ISSUES = [
  'Physical damage or cracks',
  'Dirt, stains or rust',
  'Broken or missing parts',
  'Wear and tear',
  'Other defects',
];

export default function DashboardPage() {
  const { displayName, isDemoMode } = useAuth();
  const {
    impactMetrics,
    history,
    recordAnalysis,
    openFromHistory,
  } = useReuse();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState('image'); // 'image' | 'text'
  const [backendHealth, setBackendHealth] = useState(null);
  const [healthError, setHealthError] = useState(false);

  // Option A (Image Upload)
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [identifying, setIdentifying] = useState(false);
  const [identifiedInfo, setIdentifiedInfo] = useState(null);
  const [selectedIssues, setSelectedIssues] = useState([]);
  const [imageConditionText, setImageConditionText] = useState('');

  // Option B (Text Description)
  const [productName, setProductName] = useState('');
  const [textCondition, setTextCondition] = useState('');

  // Shared analysis state
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeCompleted, setAnalyzeCompleted] = useState(false);
  const [analyzingLabel, setAnalyzingLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [showFormula, setShowFormula] = useState(false);
  const analyzeLockRef = useRef(false);
  const identifyAbortRef = useRef(null);

  const cancelPendingIdentification = () => {
    if (identifyAbortRef.current) {
      identifyAbortRef.current.abort();
      identifyAbortRef.current = null;
    }
    setIdentifying(false);
  };

  useEffect(() => {
    getHealthStatus()
      .then((data) => {
        setBackendHealth(data);
        setHealthError(false);
      })
      .catch(() => {
        setHealthError(true);
      });
  }, []);

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Could not read file preview.'));
      reader.readAsDataURL(file);
    });

  const handleFileSelect = async (file) => {
    setErrorMsg('');
    if (!file || analyzeLockRef.current) return;

    if (!ALLOWED_MIME_TYPES.includes(file.type.toLowerCase())) {
      setErrorMsg('Invalid file format. Please upload a JPG, JPEG, PNG, or WEBP image.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setErrorMsg('Image exceeds 10 MB limit. Please choose a smaller image.');
      return;
    }

    cancelPendingIdentification();
    const controller = new AbortController();
    identifyAbortRef.current = controller;

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setSelectedFile(file);
      setPreviewUrl(dataUrl);
      setIdentifiedInfo(null);
      setSelectedIssues([]);
      setImageConditionText('');

      // Automatically run Phase 1 initial Gemini identification after upload
      setIdentifying(true);
      const idResult = await identifyWasteImage(file, controller.signal);
      if (!controller.signal.aborted) {
        setIdentifiedInfo(idResult);
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        setErrorMsg(err.message || 'Could not identify the uploaded image.');
      }
    } finally {
      if (identifyAbortRef.current === controller) {
        identifyAbortRef.current = null;
        setIdentifying(false);
      }
    }
  };

  const handleRemoveImage = () => {
    cancelPendingIdentification();
    setSelectedFile(null);
    setPreviewUrl(null);
    setIdentifiedInfo(null);
    setSelectedIssues([]);
    setImageConditionText('');
    setErrorMsg('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const toggleIssue = (issue) => {
    setSelectedIssues((prev) =>
      prev.includes(issue) ? prev.filter((item) => item !== issue) : [...prev, issue]
    );
  };

  const handleAnalyzeImage = async (e) => {
    e.preventDefault();
    if (analyzeLockRef.current) return;
    setErrorMsg('');

    if (!selectedFile) {
      setErrorMsg('Please upload an image first.');
      return;
    }
    const trimmedNotes = imageConditionText.trim();
    if (trimmedNotes.length < 5) {
      setErrorMsg(
        'Condition description is mandatory. Please explain the item condition in your own words (at least 5 characters).'
      );
      return;
    }

    const combinedCondition =
      selectedIssues.length > 0
        ? `Observed issues: ${selectedIssues.join('; ')}. User notes: ${trimmedNotes}`
        : trimmedNotes;

    cancelPendingIdentification();
    analyzeLockRef.current = true;
    setAnalyzingLabel(identifiedInfo?.object_name || selectedFile.name);
    setAnalyzeCompleted(false);
    setAnalyzing(true);

    try {
      const result = await analyzeWasteImage({
        file: selectedFile,
        conditionDescription: combinedCondition,
        identifiedObject: identifiedInfo?.object_name,
        identifiedCategory: identifiedInfo?.category,
        identifiedMaterial: identifiedInfo?.material,
      });
      await recordAnalysis(result, previewUrl);
      setAnalyzeCompleted(true);
      await new Promise((resolve) => setTimeout(resolve, 450));
      navigate('/results');
    } catch (err) {
      setErrorMsg(err.message || 'Gemini AI analysis failed. Please try again.');
    } finally {
      analyzeLockRef.current = false;
      setAnalyzing(false);
      setAnalyzeCompleted(false);
    }
  };

  const handleAnalyzeText = async (e) => {
    e.preventDefault();
    if (analyzeLockRef.current) return;
    setErrorMsg('');

    const cleanName = productName.trim();
    const cleanCond = textCondition.trim();

    if (cleanName.length < 2) {
      setErrorMsg('Please enter the discarded product name.');
      return;
    }
    if (cleanCond.length < 5) {
      setErrorMsg(
        'Please describe the product condition (damaged, dirty, rusty, broken, partially working, or good condition).'
      );
      return;
    }

    cancelPendingIdentification();
    analyzeLockRef.current = true;
    setAnalyzingLabel(cleanName);
    setAnalyzeCompleted(false);
    setAnalyzing(true);

    try {
      const result = await analyzeWasteText({
        productName: cleanName,
        conditionDescription: cleanCond,
      });
      await recordAnalysis(result, null);
      setAnalyzeCompleted(true);
      await new Promise((resolve) => setTimeout(resolve, 450));
      navigate('/results');
    } catch (err) {
      setErrorMsg(err.message || 'Gemini AI analysis failed. Please try again.');
    } finally {
      analyzeLockRef.current = false;
      setAnalyzing(false);
      setAnalyzeCompleted(false);
    }
  };

  const handleReopenHistory = (entry) => {
    openFromHistory(entry);
    navigate('/results');
  };

  return (
    <div className="relative min-h-[calc(100vh-140px)] overflow-hidden bg-transparent pb-16 pt-8 text-emerald-950">
      <TrainLoadingOverlay
        visible={analyzing}
        completed={analyzeCompleted}
        itemName={analyzingLabel}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Welcome Header */}
        <div className="flex flex-col justify-between gap-4 rounded-3xl glass-card p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
              <Leaf className="h-3.5 w-3.5" />
              Welcome back, {displayName}
              {isDemoMode && ' (Demo Mode)'}
            </div>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl">
              What Would You Like to Reuse Today?
            </h1>
            <p className="mt-1 text-sm text-emerald-900/70">
              Upload a photo or describe your item and its real condition to unlock 5 AI-tailored
              DIY reuse projects.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {healthError ? (
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-red-700">
                <AlertCircle className="h-4 w-4" />
                Backend Offline
              </span>
            ) : backendHealth ? (
              <>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 ${
                    backendHealth.gemini_configured
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'border border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {backendHealth.gemini_configured
                    ? 'Gemini AI Ready'
                    : 'Gemini Key Missing'}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 ${
                    backendHealth.youtube_configured
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'bg-emerald-50/70 text-emerald-700'
                  }`}
                >
                  {backendHealth.youtube_configured
                    ? 'YouTube API Ready'
                    : 'YouTube Fallback Link'}
                </span>
              </>
            ) : null}
          </div>
        </div>

        {/* Backend configuration notice if Gemini key not yet configured */}
        {backendHealth && !backendHealth.gemini_configured && (
          <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">Gemini API key required for live AI analysis</p>
              <p className="mt-0.5 text-xs leading-relaxed">
                Add your <code>GEMINI_API_KEY</code> to <code>backend/.env</code> and restart the
                FastAPI server. ReUseHub AI never shows fake AI recommendations.
              </p>
            </div>
          </div>
        )}

        {/* Environmental Impact Dashboard */}
        <section className="mt-6 rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-extrabold text-emerald-950">
                Your Environmental Impact
              </h2>
              {isDemoMode && (
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                  Demo Session Tracking
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowFormula((s) => !s)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              How metrics are calculated
            </button>
          </div>

          {showFormula && (
            <div className="mt-3 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3.5 text-xs leading-relaxed text-emerald-900">
              Metrics update strictly from your recorded actions: opening a tutorial increments{' '}
              <strong>Projects Explored</strong>, and clicking{' '}
              <strong>Mark Project as Completed</strong> on a tutorial adds that project, its
              estimated item weight (kg), and the number of reused materials. Zero fabricated
              statistics are added.
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
              <div className="flex items-center justify-between text-emerald-700">
                <span className="text-xs font-bold uppercase tracking-wider">Completed</span>
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-950">
                {impactMetrics.projectsCompleted}
              </p>
              <p className="text-xs text-emerald-900/65">Reuse projects finished</p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
              <div className="flex items-center justify-between text-emerald-700">
                <span className="text-xs font-bold uppercase tracking-wider">Diverted</span>
                <Scale className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-950">
                {impactMetrics.wasteDivertedKg} kg
              </p>
              <p className="text-xs text-emerald-900/65">Estimated waste kept out</p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
              <div className="flex items-center justify-between text-emerald-700">
                <span className="text-xs font-bold uppercase tracking-wider">Materials</span>
                <Package className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-950">
                {impactMetrics.materialsReused}
              </p>
              <p className="text-xs text-emerald-900/65">Items &amp; supplies reused</p>
            </div>

            <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4">
              <div className="flex items-center justify-between text-emerald-700">
                <span className="text-xs font-bold uppercase tracking-wider">Explored</span>
                <Compass className="h-4 w-4" />
              </div>
              <p className="mt-2 text-2xl font-extrabold text-emerald-950">
                {impactMetrics.projectsExplored}
              </p>
              <p className="text-xs text-emerald-900/65">DIY tutorials opened</p>
            </div>
          </div>
        </section>

        {/* Main Input Workspace + Sidebar Guide */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Input Methods Card */}
          <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-soft sm:p-8 lg:col-span-8">
            {/* Mode Switcher */}
            <div className="grid grid-cols-1 gap-2 rounded-2xl bg-emerald-50 p-1.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('image');
                  setErrorMsg('');
                }}
                className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                  activeTab === 'image'
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-emerald-700 hover:text-emerald-900'
                }`}
              >
                <Camera className="h-4 w-4" />
                Option A — Upload an Image
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelPendingIdentification();
                  setActiveTab('text');
                  setErrorMsg('');
                }}
                className={`flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                  activeTab === 'text'
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-emerald-700 hover:text-emerald-900'
                }`}
              >
                <FileText className="h-4 w-4" />
                Option B — Describe Your Waste
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-5 flex items-start justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setErrorMsg('')}
                  className="text-xs font-bold underline"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* OPTION A: IMAGE UPLOAD */}
            {activeTab === 'image' && (
              <form onSubmit={handleAnalyzeImage} className="mt-6 space-y-6">
                {!previewUrl ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      handleFileSelect(e.dataTransfer.files?.[0]);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        fileInputRef.current?.click();
                      }
                    }}
                    className={`flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-12 text-center transition ${
                      dragActive
                        ? 'border-emerald-600 bg-emerald-50'
                        : 'border-emerald-200 bg-emerald-50/30 hover:border-emerald-400 hover:bg-emerald-50/70'
                    }`}
                  >
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                      <UploadCloud className="h-8 w-8" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-emerald-950">
                      Drag &amp; drop an image of your waste item
                    </h3>
                    <p className="mt-1 text-xs text-emerald-900/65">
                      Supports JPG, JPEG, PNG, and WEBP up to 10 MB
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm">
                      Browse Files
                    </span>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="grid gap-5 rounded-3xl border border-emerald-100 bg-emerald-50/40 p-4 sm:grid-cols-12 sm:p-5">
                      {/* Original uploaded image preserved unmodified */}
                      <div className="sm:col-span-5">
                        <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white">
                          <img
                            src={previewUrl}
                            alt="Uploaded waste item preview"
                            className="h-52 w-full object-contain"
                          />
                        </div>
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-white py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={handleRemoveImage}
                            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white py-2 text-xs font-bold text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>

                      {/* Initial Gemini Identification Result */}
                      <div className="flex flex-col justify-center sm:col-span-7">
                        {identifying ? (
                          <div className="space-y-3 rounded-2xl bg-white p-4">
                            <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                              <RefreshCw className="h-4 w-4 animate-spin text-emerald-600" />
                              Identifying object with Gemini Vision...
                            </div>
                            <div className="h-3 w-3/4 animate-pulse rounded bg-emerald-100" />
                            <div className="h-3 w-1/2 animate-pulse rounded bg-emerald-100" />
                          </div>
                        ) : identifiedInfo ? (
                          <div className="space-y-3 rounded-2xl border border-emerald-100 bg-white p-4">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">
                                Identified by Gemini AI
                              </span>
                              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                                {identifiedInfo.category}
                              </span>
                            </div>
                            <h3 className="text-lg font-extrabold text-emerald-950">
                              {identifiedInfo.object_name}
                            </h3>
                            <p className="text-xs font-semibold text-emerald-800">
                              Material: <span className="font-normal">{identifiedInfo.material}</span>
                            </p>
                            <p className="text-xs leading-relaxed text-emerald-900/75">
                              {identifiedInfo.initial_observations}
                            </p>
                            {identifiedInfo.is_potentially_hazardous && (
                              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-900">
                                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                                <span>
                                  {identifiedInfo.hazard_reason ||
                                    'Potentially hazardous material detected. Unsafe DIY modifications will be restricted.'}
                                </span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="rounded-2xl border border-emerald-100 bg-white p-4 text-xs text-emerald-900/75">
                            <p className="font-bold text-emerald-950">Image ready</p>
                            <p className="mt-1">
                              Complete the mandatory condition details below before running the full
                              reuse analysis.
                            </p>
                            <button
                              type="button"
                              onClick={() => handleFileSelect(selectedFile)}
                              className="mt-2.5 inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline"
                            >
                              <RefreshCw className="h-3.5 w-3.5" /> Retry object identification
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Mandatory Condition Section */}
                    <div className="rounded-3xl border border-emerald-200 bg-white p-5">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-extrabold text-emerald-950">
                          Describe the Object&apos;s Condition{' '}
                          <span className="text-red-600">*</span>
                        </h4>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          Mandatory before analysis
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-emerald-900/70">
                        Select any visible defects and explain the item&apos;s condition in your own
                        words:
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {CONDITION_ISSUES.map((issue) => {
                          const checked = selectedIssues.includes(issue);
                          return (
                            <button
                              key={issue}
                              type="button"
                              onClick={() => toggleIssue(issue)}
                              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                                checked
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : 'border-emerald-200 bg-emerald-50/50 text-emerald-900 hover:bg-emerald-50'
                              }`}
                            >
                              {checked ? '✓ ' : ''}
                              {issue}
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-4">
                        <label
                          htmlFor="image-condition-notes"
                          className="mb-1.5 block text-xs font-bold text-emerald-900"
                        >
                          Condition Details (Required)
                        </label>
                        <textarea
                          id="image-condition-notes"
                          rows={3}
                          required
                          value={imageConditionText}
                          onChange={(e) => setImageConditionText(e.target.value)}
                          placeholder="Example: Clean, no cracks, slight label residue on the side, cap is intact..."
                          className="w-full rounded-2xl border border-emerald-200 p-3.5 text-sm text-emerald-950 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={analyzing}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-card transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <Sparkles className="h-4 w-4" />
                        Analyze My Waste
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                />
              </form>
            )}

            {/* OPTION B: TEXT DESCRIPTION */}
            {activeTab === 'text' && (
              <form onSubmit={handleAnalyzeText} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="product-name"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-emerald-900"
                  >
                    1. Product Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="product-name"
                    type="text"
                    required
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    placeholder="What is the discarded object? (e.g., Empty 2L PET Plastic Bottle, Wooden Dining Chair, Tin Coffee Can)"
                    className="w-full rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm text-emerald-950 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                  />
                </div>

                <div>
                  <label
                    htmlFor="product-condition"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-emerald-900"
                  >
                    2. Product Condition <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id="product-condition"
                    rows={4}
                    required
                    value={textCondition}
                    onChange={(e) => setTextCondition(e.target.value)}
                    placeholder="Describe whether it is damaged, dirty, rusty, broken, partially working, or in good condition..."
                    className="w-full rounded-2xl border border-emerald-200 bg-white p-4 text-sm text-emerald-950 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[
                      'Clean and good condition',
                      'Minor scratches and wear',
                      'Rust spots on surface',
                      'Cracked or missing one part',
                    ].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() =>
                          setTextCondition((prev) =>
                            prev.trim() ? `${prev.trim()}; ${preset.toLowerCase()}` : preset
                          )
                        }
                        className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        + {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={analyzing}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-card transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Sparkles className="h-4 w-4" />
                  Analyze My Waste
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>

          {/* Right Sidebar: Quick Guide + Recent History */}
          <div className="space-y-6 lg:col-span-4">
            <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-950">
                <Info className="h-4 w-4 text-emerald-600" />
                Quick Guide for Best Results
              </div>
              <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-emerald-900/75">
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-800">
                    1
                  </span>
                  Take photos in clear lighting showing the full object.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-800">
                    2
                  </span>
                  Mention cracks, rust, food/chemical residue, or broken parts honestly.
                </li>
                <li className="flex items-start gap-2">
                  <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-800">
                    3
                  </span>
                  Hazardous items (batteries, damaged electronics, sharp glass) receive safe
                  recycling guidance instead of risky DIY steps.
                </li>
              </ul>
            </div>

            <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-950">
                  <History className="h-4 w-4 text-emerald-600" />
                  Recent Analyses
                </div>
                <span className="text-[11px] font-semibold text-emerald-700">
                  {history.length} saved
                </span>
              </div>

              {history.length === 0 ? (
                <div className="mt-4 rounded-2xl border border-dashed border-emerald-200 bg-emerald-50/40 p-5 text-center">
                  <p className="text-xs font-semibold text-emerald-900">No analyses yet</p>
                  <p className="mt-1 text-[11px] text-emerald-900/65">
                    Your analyzed waste items will appear here so you can revisit suggestions anytime.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-2.5">
                  {history.slice(0, 5).map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => handleReopenHistory(entry)}
                      className="flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-3 text-left transition hover:border-emerald-300 hover:bg-emerald-50"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-emerald-950">
                          {entry.analysis?.object_name}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-emerald-800/70">
                          <Clock className="h-3 w-3" />
                          {entry.analysis?.category}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-emerald-600" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
