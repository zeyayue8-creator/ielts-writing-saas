import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { SEED_DATA } from '../data/seedData';
import { apiFetch, getAuthToken, setAuthToken } from '../lib/api';
import type { SitePublicInfo, SubmissionItem, UserProfile, UserProgressData } from '../types';

function createDefaultProgress(): UserProgressData {
  return {
    completedLevels: {},
    drafts: {},
    customModels: {},
    collocations: SEED_DATA.collocations,
    logicChains: SEED_DATA.logicChains,
    examples: SEED_DATA.examples,
    vocab: SEED_DATA.vocab
  };
}

function mergeProgressWithSeed(raw: any): UserProgressData {
  const def = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return def;
  return {
    completedLevels: raw.completedLevels && typeof raw.completedLevels === 'object' ? raw.completedLevels : {},
    drafts: raw.drafts && typeof raw.drafts === 'object' ? raw.drafts : {},
    customModels: raw.customModels && typeof raw.customModels === 'object' ? raw.customModels : {},
    collocations: Array.isArray(raw.collocations) && raw.collocations.length > 0 ? raw.collocations : def.collocations,
    logicChains: Array.isArray(raw.logicChains) && raw.logicChains.length > 0 ? raw.logicChains : def.logicChains,
    examples: Array.isArray(raw.examples) && raw.examples.length > 0 ? raw.examples : def.examples,
    vocab: Array.isArray(raw.vocab) && raw.vocab.length > 0 ? raw.vocab : def.vocab
  };
}

interface AuthContextValue {
  user: UserProfile | null;
  sitePublic: SitePublicInfo | null;
  progress: UserProgressData;
  submissions: SubmissionItem[];
  loading: boolean;
  aiModalOpen: boolean;
  adminModalOpen: boolean;
  toast: { type: 'ok' | 'err'; text: string } | null;
  setAiModalOpen: (open: boolean) => void;
  setAdminModalOpen: (open: boolean) => void;
  showToast: (text: string, type?: 'ok' | 'err') => void;
  loginWithToken: (token: string, user: UserProfile) => Promise<void>;
  refreshMe: () => Promise<UserProfile | null>;
  refreshWorkspace: () => Promise<void>;
  saveProgress: (next: UserProgressData, meta?: { examDate?: string; targetBand?: number }) => Promise<void>;
  setSubmissions: React.Dispatch<React.SetStateAction<SubmissionItem[]>>;
  setProgress: React.Dispatch<React.SetStateAction<UserProgressData>>;
  updateCreditsLocal: (creditsFen: number) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [sitePublic, setSitePublic] = useState<SitePublicInfo | null>(null);
  const [progress, setProgress] = useState<UserProgressData>(createDefaultProgress);
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [aiModalOpen, setAiModalOpen] = useState<boolean>(false);
  const [adminModalOpen, setAdminModalOpen] = useState<boolean>(false);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const showToast = useCallback((text: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ type, text });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 4200);
  }, []);

  const refreshWorkspace = useCallback(async () => {
    try {
      const ws = await apiFetch<{
        examDate: string;
        targetBand: number;
        progress: any;
        submissions: SubmissionItem[];
      }>('/api/workspace');
      setProgress(mergeProgressWithSeed(ws.progress));
      setSubmissions(ws.submissions || []);
    } catch {
      // Unactivated users receive 403 here; keep clean default state.
    }
  }, []);

  const refreshMe = useCallback(async (): Promise<UserProfile | null> => {
    const token = getAuthToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const data = await apiFetch<{ user: UserProfile; sitePublic: SitePublicInfo }>('/api/auth/me');
      setUser(data.user);
      setSitePublic(data.sitePublic);
      if (data.user.isActivated) {
        await refreshWorkspace();
      }
      setLoading(false);
      return data.user;
    } catch {
      setAuthToken('');
      setUser(null);
      setLoading(false);
      return null;
    }
  }, [refreshWorkspace]);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const loginWithToken = useCallback(
    async (token: string, nextUser: UserProfile) => {
      setAuthToken(token);
      setUser(nextUser);
      await refreshMe();
    },
    [refreshMe]
  );

  const saveProgress = useCallback(
    async (next: UserProgressData, meta?: { examDate?: string; targetBand?: number }) => {
      setProgress(next);
      await apiFetch('/api/workspace/progress', {
        method: 'PUT',
        body: JSON.stringify({
          progress: next,
          ...(meta?.examDate ? { examDate: meta.examDate } : {}),
          ...(meta?.targetBand ? { targetBand: meta.targetBand } : {})
        })
      });
      if (meta?.examDate || meta?.targetBand) {
        setUser((prev) =>
          prev
            ? {
                ...prev,
                examDate: meta.examDate || prev.examDate,
                targetBand: meta.targetBand || prev.targetBand
              }
            : prev
        );
      }
    },
    []
  );

  const updateCreditsLocal = useCallback((creditsFen: number) => {
    setUser((prev) => (prev ? { ...prev, creditsFen } : prev));
  }, []);

  const logout = useCallback(() => {
    setAuthToken('');
    setUser(null);
    setProgress(createDefaultProgress());
    setSubmissions([]);
    setAiModalOpen(false);
    setAdminModalOpen(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        sitePublic,
        progress,
        submissions,
        loading,
        aiModalOpen,
        adminModalOpen,
        toast,
        setAiModalOpen,
        setAdminModalOpen,
        showToast,
        loginWithToken,
        refreshMe,
        refreshWorkspace,
        saveProgress,
        setSubmissions,
        setProgress,
        updateCreditsLocal,
        logout
      }}
    >
      {children}
      {toast && (
        <div className="fixed top-16 left-4 right-4 z-[90] mx-auto max-w-sm md:top-auto md:bottom-6 md:left-auto md:right-4">
          <div
            className={`animate-toast-enter flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-medium text-white shadow-[0_14px_34px_-8px_rgba(15,23,42,0.38)] backdrop-blur-md ${
              toast.type === 'err'
                ? 'border-rose-400/30 bg-rose-600/95'
                : 'border-white/15 bg-[#162C49]/95'
            }`}
          >
            {toast.type === 'err' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-100" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2DD4BF]" />
            )}
            <span className="leading-snug">{toast.text}</span>
          </div>
        </div>
      )}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
