import { createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS } from '../data/translations';
import { buildSampleReport } from '../data/mockSections';
import { fetchCurrentUser, TOKEN_STORAGE_KEY } from '../api/client';

const AppContext = createContext(null);

const USER_STORAGE_KEY = 'rs_user';
const TOUR_STORAGE_KEY = 'rs_tour_done';
const SAMPLE_REPORT_KEY = 'rs_sample_report';
const HISTORY_STORAGE_KEY = 'rs_local_history';
const TRANSIENT_REPORT_KEY = 'rs_transient_report';

export function AppProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('rs_lang') || 'en';
  });

  const [reduceMotion, setReduceMotion] = useState(() => {
    const saved = localStorage.getItem('rs_reduce_motion');
    if (saved !== null) return saved === 'true';
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const [optInSaveFields, setOptInSaveFields] = useState(false);

  const [account, setAccount] = useState(() => {
    try {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      const rawUser = localStorage.getItem(USER_STORAGE_KEY);
      if (token && rawUser) {
        return JSON.parse(rawUser);
      }
    } catch {
      // ignore invalid stored state
    }
    return { mode: 'guest', email: null };
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const [tourOpen, setTourOpen] = useState(() => {
    return localStorage.getItem(TOUR_STORAGE_KEY) !== 'true';
  });

  const [savedReports, setSavedReports] = useState(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('rs_lang', language);
    document.documentElement.lang = language === 'hi' ? 'hi' : language === 'or' ? 'or' : 'en';
  }, [language]);

  useEffect(() => {
    localStorage.setItem('rs_reduce_motion', String(reduceMotion));
    if (reduceMotion) {
      document.documentElement.classList.add('reduce-motion');
    } else {
      document.documentElement.classList.remove('reduce-motion');
    }
  }, [reduceMotion]);

  const completeAuthSession = ({ token, user }) => {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
    const nextAccount = {
      mode: 'member',
      email: user?.email || 'demo@rejectshield.org',
      isDemo: Boolean(user?.isDemo),
    };
    setAccount(nextAccount);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextAccount));
    setAuthModalOpen(false);
  };

  const signOut = () => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
    setAccount({ mode: 'guest', email: null });
  };

  const continueAsGuest = () => {
    signOut();
    setAuthModalOpen(false);
  };

  // Validate stored JWT against /auth/me on mount when VITE_API_URL is set
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) return undefined;
    let cancelled = false;
    fetchCurrentUser()
      .then((data) => {
        if (!cancelled && data?.user) {
          const nextAccount = {
            mode: 'member',
            email: data.user.email,
            isDemo: Boolean(data.user.isDemo),
          };
          setAccount(nextAccount);
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextAccount));
        }
      })
      .catch((err) => {
        if (!cancelled && err?.response?.status === 401) {
          signOut();
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const dismissTour = () => {
    setTourOpen(false);
    localStorage.setItem(TOUR_STORAGE_KEY, 'true');
  };

  const restartTour = () => {
    setHelpOpen(false);
    setTourOpen(true);
  };

  const createSampleResult = (sectionId = 'pf') => {
    const sample = buildSampleReport(sectionId);
    localStorage.setItem(SAMPLE_REPORT_KEY, JSON.stringify(sample));
    return sample;
  };

  const cacheTransientReport = (report) => {
    try {
      sessionStorage.setItem(TRANSIENT_REPORT_KEY, JSON.stringify(report));
    } catch {
      // ignore quota errors
    }
  };

  const getReportById = (reportId) => {
    if (reportId?.startsWith('sample-')) {
      try {
        const raw = localStorage.getItem(SAMPLE_REPORT_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.id === reportId) return parsed;
        }
      } catch {
        // fallback below
      }
      const slug = reportId.replace('sample-', '');
      return buildSampleReport(slug);
    }
    const inHistory = savedReports.find((r) => r.id === reportId);
    if (inHistory) return inHistory;
    try {
      const rawTransient = sessionStorage.getItem(TRANSIENT_REPORT_KEY);
      if (rawTransient) {
        const parsed = JSON.parse(rawTransient);
        if (parsed.id === reportId) return parsed;
      }
    } catch {
      // ignore
    }
    return null;
  };

  const saveReportLocally = (report) => {
    setSavedReports((prev) => {
      const next = [report, ...prev.filter((r) => r.id !== report.id)].slice(0, 20);
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const t = (key) => {
    return TRANSLATIONS[language]?.[key] || TRANSLATIONS.en[key] || key;
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        reduceMotion,
        setReduceMotion,
        optInSaveFields,
        setOptInSaveFields,
        account,
        completeAuthSession,
        signOut,
        continueAsGuest,
        authModalOpen,
        setAuthModalOpen,
        helpOpen,
        setHelpOpen,
        tourOpen,
        setTourOpen,
        dismissTour,
        restartTour,
        createSampleResult,
        cacheTransientReport,
        getReportById,
        savedReports,
        saveReportLocally,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
