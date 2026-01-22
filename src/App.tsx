import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ResumeBuilder from '@/components/ResumeBuilder';
import ResumeTips from '@/components/ResumeTips';
import PrivacyPolicy from '@/components/PrivacyPolicy';
import TermsOfService from '@/components/TermsOfService';
import { Toast } from '@/components/ui/Toast';
import { warmUpAPI } from '@/services/geminiService';

export type ToastData = {
  message: string;
  type: 'success' | 'error';
}

type Page = 'home' | 'privacy' | 'terms';

const App: React.FC = () => {
  const [mobileView, setMobileView] = useState<'editor' | 'preview'>('editor');
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [toast, setToast] = useState<ToastData | null>(null);

  // Warm up the API when the app loads to prevent cold starts
  useEffect(() => {
    warmUpAPI();
  }, []);

  const handleNavigate = (page: Page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 relative overflow-x-hidden selection:bg-indigo-300 selection:text-indigo-900">
      {/* Creative Background Elements */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-0 -left-4 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-0 -right-4 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      <Header 
        mobileView={mobileView} 
        setMobileView={setMobileView} 
        onNavigate={() => handleNavigate('home')}
      />
      <main className="container mx-auto px-4 py-8 flex-grow z-10 relative">
        {currentPage === 'home' && (
          <>
            <ResumeBuilder mobileView={mobileView} setToast={setToast} />
            {/* Expanded tips are now integrated inside ResumeBuilder for context awareness */}
          </>
        )}
        {currentPage === 'privacy' && (
          <PrivacyPolicy onBack={() => handleNavigate('home')} />
        )}
        {currentPage === 'terms' && (
          <TermsOfService onBack={() => handleNavigate('home')} />
        )}
      </main>
      <Footer onNavigate={handleNavigate} />
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default App;
