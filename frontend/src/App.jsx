import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import Lenis from 'lenis';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import SkeletonLoader from './components/SkeletonLoader';
import HomePage from './pages/HomePage';

const AuthModal = lazy(() => import('./components/AuthModal'));
const HelpSheet = lazy(() => import('./components/HelpSheet'));
const CoachTour = lazy(() => import('./components/CoachTour'));
const SectionChooserPage = lazy(() => import('./pages/SectionChooserPage'));
const UploadPage = lazy(() => import('./pages/UploadPage'));
const AgentRunPage = lazy(() => import('./pages/AgentRunPage'));
const ReportPage = lazy(() => import('./pages/ReportPage'));
const HistoryPage = lazy(() => import('./pages/HistoryPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

function AppRoutes() {
  const location = useLocation();
  const { reduceMotion } = useApp();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
        transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <Suspense fallback={<SkeletonLoader />}>
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/choose" element={<SectionChooserPage />} />
            <Route path="/upload" element={<SectionChooserPage />} />
            <Route path="/upload/:section" element={<UploadPage />} />
            <Route path="/run/:section" element={<AgentRunPage />} />
            <Route path="/report/:id" element={<ReportPage />} />
            <Route path="/history" element={<HistoryPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

function AppShell() {
  const { reduceMotion } = useApp();

  useEffect(() => {
    if (reduceMotion) return undefined;

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });

    let rafId = 0;
    function raf(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [reduceMotion]);

  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>
      <div className="flex min-h-screen flex-col bg-[var(--rs-ink)] text-[var(--rs-text-on-dark)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--rs-radius-pill)] focus:bg-[var(--rs-saffron)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[var(--rs-on-saffron)]"
        >
          Skip to main content
        </a>
        <Navbar />
        <div className="flex-1">
          <AppRoutes />
        </div>
        <Footer />
        <Suspense fallback={null}>
          <AuthModal />
          <HelpSheet />
          <CoachTour />
        </Suspense>
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
