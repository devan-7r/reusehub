import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

const ReuseContext = createContext(null);

const SESSION_STATE_KEY = 'reusehub_active_session_v1';

function storageKeyForUser(userId, suffix) {
  return `reusehub_${userId || 'guest'}_${suffix}`;
}

export function ReuseProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.id || 'guest';

  const [analysisResult, setAnalysisResult] = useState(null);
  const [uploadedImagePreview, setUploadedImagePreview] = useState(null);
  const [selectedIdea, setSelectedIdea] = useState(null);
  const [tutorialCache, setTutorialCache] = useState({});
  const [checkedMaterials, setCheckedMaterials] = useState({});
  const [chatHistories, setChatHistories] = useState({});
  const [history, setHistory] = useState([]);
  const [completedProjects, setCompletedProjects] = useState([]);
  const [exploredProjects, setExploredProjects] = useState([]);

  // Restore active navigation session so page refreshes keep current analysis & project
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.analysisResult) setAnalysisResult(parsed.analysisResult);
        if (parsed.uploadedImagePreview) setUploadedImagePreview(parsed.uploadedImagePreview);
        if (parsed.selectedIdea) setSelectedIdea(parsed.selectedIdea);
        if (parsed.tutorialCache) setTutorialCache(parsed.tutorialCache);
        if (parsed.checkedMaterials) setCheckedMaterials(parsed.checkedMaterials);
        if (parsed.chatHistories) setChatHistories(parsed.chatHistories);
      }
    } catch {
      // ignore invalid session cache
    }
  }, []);

  // Persist active navigation session
  useEffect(() => {
    try {
      sessionStorage.setItem(
        SESSION_STATE_KEY,
        JSON.stringify({
          analysisResult,
          uploadedImagePreview,
          selectedIdea,
          tutorialCache,
          checkedMaterials,
          chatHistories,
        })
      );
    } catch {
      // ignore storage quota errors for large previews
    }
  }, [
    analysisResult,
    uploadedImagePreview,
    selectedIdea,
    tutorialCache,
    checkedMaterials,
    chatHistories,
  ]);

  // Load user history and impact records (Supabase if configured + table exists, else localStorage)
  useEffect(() => {
    let active = true;

    async function loadUserRecords() {
      try {
        const localHist = JSON.parse(
          localStorage.getItem(storageKeyForUser(userId, 'history')) || '[]'
        );
        const localCompleted = JSON.parse(
          localStorage.getItem(storageKeyForUser(userId, 'completed')) || '[]'
        );
        const localExplored = JSON.parse(
          localStorage.getItem(storageKeyForUser(userId, 'explored')) || '[]'
        );
        if (active) {
          setHistory(localHist);
          setCompletedProjects(localCompleted);
          setExploredProjects(localExplored);
        }
      } catch {
        if (active) {
          setHistory([]);
          setCompletedProjects([]);
          setExploredProjects([]);
        }
      }

      if (isSupabaseConfigured && supabase && user && !user.isDemo) {
        try {
          const { data, error } = await supabase
            .from('waste_analyses')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(12);
          if (!error && Array.isArray(data) && active && data.length > 0) {
            const mapped = data.map((row) => ({
              id: row.id,
              createdAt: row.created_at,
              analysis: row.analysis_payload,
            }));
            setHistory(mapped);
          }
        } catch {
          // Optional Supabase table may not be provisioned yet; local storage remains active
        }
      }
    }

    loadUserRecords();
    return () => {
      active = false;
    };
  }, [userId, user]);

  const recordAnalysis = useCallback(
    async (result, imageDataUrl = null) => {
      setAnalysisResult(result);
      setUploadedImagePreview(imageDataUrl);
      setSelectedIdea(null);

      const entry = {
        id: `analysis-${Date.now()}`,
        createdAt: new Date().toISOString(),
        analysis: result,
      };

      setHistory((prev) => {
        const next = [entry, ...prev].slice(0, 12);
        try {
          localStorage.setItem(storageKeyForUser(userId, 'history'), JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });

      if (isSupabaseConfigured && supabase && user && !user.isDemo) {
        try {
          await supabase.from('waste_analyses').insert({
            user_id: user.id,
            object_name: result.object_name,
            category: result.category,
            analysis_payload: result,
          });
        } catch {
          // Optional persistence
        }
      }
    },
    [userId, user]
  );

  const openFromHistory = useCallback((entry) => {
    if (!entry?.analysis) return;
    setAnalysisResult(entry.analysis);
    setUploadedImagePreview(null);
    setSelectedIdea(null);
  }, []);

  const selectProjectIdea = useCallback(
    (idea) => {
      setSelectedIdea(idea);
      if (!analysisResult || !idea) return;
      const key = `${analysisResult.object_name}::${idea.title}`;
      setExploredProjects((prev) => {
        if (prev.some((p) => p.key === key)) return prev;
        const next = [
          {
            key,
            projectName: idea.title,
            objectName: analysisResult.object_name,
            exploredAt: new Date().toISOString(),
          },
          ...prev,
        ];
        try {
          localStorage.setItem(storageKeyForUser(userId, 'explored'), JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [analysisResult, userId]
  );

  const cacheTutorial = useCallback((cacheKey, tutorialData) => {
    setTutorialCache((prev) => ({ ...prev, [cacheKey]: tutorialData }));
  }, []);

  const toggleMaterialChecked = useCallback((projectKey, materialName) => {
    setCheckedMaterials((prev) => {
      const current = prev[projectKey] || {};
      return {
        ...prev,
        [projectKey]: {
          ...current,
          [materialName]: !current[materialName],
        },
      };
    });
  }, []);

  const markProjectCompleted = useCallback(
    (tutorial) => {
      if (!analysisResult || !tutorial) return false;
      const key = `${analysisResult.object_name}::${tutorial.project_name}`;
      let added = false;

      setCompletedProjects((prev) => {
        if (prev.some((p) => p.key === key)) return prev;
        added = true;
        const weightKg = Number(analysisResult.estimated_weight_kg || 0.35);
        const materialCount = Math.max(1, tutorial.materials?.length || 1);
        const next = [
          {
            key,
            projectName: tutorial.project_name,
            objectName: analysisResult.object_name,
            weightKg,
            materialsReused: materialCount,
            completedAt: new Date().toISOString(),
          },
          ...prev,
        ];
        try {
          localStorage.setItem(storageKeyForUser(userId, 'completed'), JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });

      return added;
    },
    [analysisResult, userId]
  );

  const isProjectCompleted = useCallback(
    (projectName) => {
      if (!analysisResult || !projectName) return false;
      const key = `${analysisResult.object_name}::${projectName}`;
      return completedProjects.some((p) => p.key === key);
    },
    [analysisResult, completedProjects]
  );

  const activeChatKey = analysisResult
    ? `${analysisResult.object_name}::${analysisResult.condition_summary}`
    : '';

  const getChatHistory = useCallback(() => {
    if (!activeChatKey) return [];
    return chatHistories[activeChatKey] || [];
  }, [activeChatKey, chatHistories]);

  const appendChatMessage = useCallback(
    (msg) => {
      if (!activeChatKey) return;
      setChatHistories((prev) => ({
        ...prev,
        [activeChatKey]: [...(prev[activeChatKey] || []), msg],
      }));
    },
    [activeChatKey]
  );

  const impactMetrics = {
    projectsCompleted: completedProjects.length,
    wasteDivertedKg: Number(
      completedProjects.reduce((sum, item) => sum + Number(item.weightKg || 0), 0).toFixed(2)
    ),
    materialsReused: completedProjects.reduce(
      (sum, item) => sum + Number(item.materialsReused || 0),
      0
    ),
    projectsExplored: exploredProjects.length,
  };

  return (
    <ReuseContext.Provider
      value={{
        analysisResult,
        uploadedImagePreview,
        selectedIdea,
        tutorialCache,
        checkedMaterials,
        history,
        completedProjects,
        exploredProjects,
        impactMetrics,
        recordAnalysis,
        openFromHistory,
        selectProjectIdea,
        cacheTutorial,
        toggleMaterialChecked,
        markProjectCompleted,
        isProjectCompleted,
        getChatHistory,
        appendChatMessage,
      }}
    >
      {children}
    </ReuseContext.Provider>
  );
}

export function useReuse() {
  const ctx = useContext(ReuseContext);
  if (!ctx) {
    throw new Error('useReuse must be used inside ReuseProvider');
  }
  return ctx;
}
