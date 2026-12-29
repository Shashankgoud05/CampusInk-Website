import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { MainLayout } from '@/layouts/MainLayout';

const HomePage = lazy(() => import('@/pages/HomePage').then((m) => ({ default: m.HomePage })));
const DownloadPage = lazy(() => import('@/pages/DownloadPage').then((m) => ({ default: m.DownloadPage })));
const DemoPage = lazy(() => import('@/pages/DemoPage').then((m) => ({ default: m.DemoPage })));
const FeaturesPage = lazy(() => import('@/pages/FeaturesPage').then((m) => ({ default: m.FeaturesPage })));
const CompatibilityPage = lazy(() =>
  import('@/pages/CompatibilityPage').then((m) => ({ default: m.CompatibilityPage }))
);
const InstallationGuidePage = lazy(() =>
  import('@/pages/InstallationGuidePage').then((m) => ({ default: m.InstallationGuidePage }))
);
const TroubleshootingPage = lazy(() =>
  import('@/pages/TroubleshootingPage').then((m) => ({ default: m.TroubleshootingPage }))
);
const DocumentationPage = lazy(() =>
  import('@/pages/DocumentationPage').then((m) => ({ default: m.DocumentationPage }))
);
const ReleaseNotesPage = lazy(() =>
  import('@/pages/ReleaseNotesPage').then((m) => ({ default: m.ReleaseNotesPage }))
);
const AboutPage = lazy(() => import('@/pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('@/pages/ContactPage').then((m) => ({ default: m.ContactPage })));
const PrivacyPage = lazy(() => import('@/pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('@/pages/TermsPage').then((m) => ({ default: m.TermsPage })));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <MainLayout>
          <Suspense
            fallback={
              <div className="flex min-h-screen items-center justify-center bg-[#05070D] text-xs text-[#00E5FF]">
                Loading CampusInk...
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/download" element={<DownloadPage />} />
              <Route path="/demo" element={<DemoPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/compatibility" element={<CompatibilityPage />} />
              <Route path="/installation-guide" element={<InstallationGuidePage />} />
              <Route path="/troubleshooting" element={<TroubleshootingPage />} />
              <Route path="/documentation" element={<DocumentationPage />} />
              <Route path="/release-notes" element={<ReleaseNotesPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </MainLayout>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;
