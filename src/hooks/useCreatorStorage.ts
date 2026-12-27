import { useCallback, useEffect, useState } from 'react';
import {
  GeneratedResult,
  HistoryItem,
  SavedProject,
  ToolId,
  UserPreferences,
} from '../types/creator';

const KEYS = {
  favorites: 'fvch_favorites_tools',
  history: 'fvch_history',
  projects: 'fvch_projects',
  preferences: 'fvch_preferences',
};

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'dark',
  defaultLanguage: 'English',
  defaultNiche: 'Tech & AI',
  autoSaveHistory: true,
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function useCreatorStorage() {
  const [favoriteTools, setFavoriteTools] = useState<ToolId[]>(() =>
    readStorage<ToolId[]>(KEYS.favorites, ['youtube-script', 'story-generator']),
  );

  const [history, setHistory] = useState<HistoryItem[]>(() =>
    readStorage<HistoryItem[]>(KEYS.history, []),
  );

  const [projects, setProjects] = useState<SavedProject[]>(() =>
    readStorage<SavedProject[]>(KEYS.projects, []),
  );

  const [preferences, setPreferences] = useState<UserPreferences>(() =>
    readStorage<UserPreferences>(KEYS.preferences, DEFAULT_PREFERENCES),
  );

  useEffect(() => {
    writeStorage(KEYS.favorites, favoriteTools);
  }, [favoriteTools]);

  useEffect(() => {
    writeStorage(KEYS.history, history);
  }, [history]);

  useEffect(() => {
    writeStorage(KEYS.projects, projects);
  }, [projects]);

  useEffect(() => {
    writeStorage(KEYS.preferences, preferences);
    if (preferences.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [preferences]);

  const toggleFavoriteTool = useCallback((toolId: ToolId) => {
    setFavoriteTools((prev) =>
      prev.includes(toolId)
        ? prev.filter((id) => id !== toolId)
        : [toolId, ...prev],
    );
  }, []);

  const addHistoryItem = useCallback(
    (result: GeneratedResult) => {
      if (!preferences.autoSaveHistory) return;
      const newItem: HistoryItem = {
        id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        result,
      };
      setHistory((prev) => [newItem, ...prev].slice(0, 50));
    },
    [preferences.autoSaveHistory],
  );

  const deleteHistoryItem = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const saveProject = useCallback(
    (result: GeneratedResult, customTitle?: string, notes = '') => {
      const project: SavedProject = {
        id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        projectTitle: (customTitle || result.title).trim(),
        notes,
        result,
        savedAt: new Date().toISOString(),
      };
      setProjects((prev) => [project, ...prev]);
      return project;
    },
    [],
  );

  const updateProject = useCallback(
    (id: string, updates: Partial<Pick<SavedProject, 'projectTitle' | 'notes'>>) => {
      setProjects((prev) =>
        prev.map((proj) => (proj.id === id ? { ...proj, ...updates } : proj)),
      );
    },
    [],
  );

  const deleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const exportBackupJson = useCallback(() => {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        app: 'ViralBoost Studio',
        favoriteTools,
        history,
        projects,
        preferences,
      },
      null,
      2,
    );
  }, [favoriteTools, history, projects, preferences]);

  const importBackupJson = useCallback((jsonText: string): boolean => {
    try {
      const parsed = JSON.parse(jsonText);
      if (Array.isArray(parsed.favoriteTools)) setFavoriteTools(parsed.favoriteTools);
      if (Array.isArray(parsed.history)) setHistory(parsed.history);
      if (Array.isArray(parsed.projects)) setProjects(parsed.projects);
      if (parsed.preferences && typeof parsed.preferences === 'object') {
        setPreferences({ ...DEFAULT_PREFERENCES, ...parsed.preferences });
      }
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetAllLocalData = useCallback(() => {
    setFavoriteTools([]);
    setHistory([]);
    setProjects([]);
    setPreferences(DEFAULT_PREFERENCES);
  }, []);

  return {
    favoriteTools,
    history,
    projects,
    preferences,
    toggleFavoriteTool,
    addHistoryItem,
    deleteHistoryItem,
    clearHistory,
    saveProject,
    updateProject,
    deleteProject,
    updatePreferences,
    toggleTheme,
    exportBackupJson,
    importBackupJson,
    resetAllLocalData,
  };
}
