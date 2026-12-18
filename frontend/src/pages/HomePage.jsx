import { lazy, Suspense, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import HeroSection from '../components/home/HeroSection';
import SkeletonLoader from '../components/SkeletonLoader';

const HowItWorksSection = lazy(() => import('../components/home/HowItWorksSection'));
const SectionsShowcase = lazy(() => import('../components/home/SectionsShowcase'));
const PriyaDemoSection = lazy(() => import('../components/home/PriyaDemoSection'));
const TrustFaqSection = lazy(() => import('../components/home/TrustFaqSection'));

export default function HomePage() {
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const timer = setTimeout(() => {
      const target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }, 120);
    return () => clearTimeout(timer);
  }, [hash]);

  return (
    <main id="main-content" tabIndex={-1} className="focus:outline-none">
      <HeroSection />
      <Suspense fallback={<SkeletonLoader />}>
        <HowItWorksSection />
        <SectionsShowcase />
        <PriyaDemoSection />
        <TrustFaqSection />
      </Suspense>
    </main>
  );
}
