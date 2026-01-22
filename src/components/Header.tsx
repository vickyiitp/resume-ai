import React from 'react';

interface HeaderProps {
  mobileView: 'editor' | 'preview';
  setMobileView: (view: 'editor' | 'preview') => void;
  onNavigate: (page: 'home') => void;
}

const Header: React.FC<HeaderProps> = ({ mobileView, setMobileView, onNavigate }) => {
  return (
    <header className="sticky top-4 z-40 mx-4 mt-4 rounded-2xl bg-white/70 backdrop-blur-lg shadow-lg border border-white/20 transition-all duration-300">
      <div className="container mx-auto px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('home')}>
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-lg shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
            </div>
            <div className="flex flex-col items-start leading-none">
                <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 tracking-tight">
                    RESUME ARCHITECT
                </h1>
                <span className="text-xs font-semibold text-slate-500 tracking-widest uppercase">
                    AI Powered
                </span>
            </div>
        </div>
        
        {/* Mobile View Toggle */}
        <div className="lg:hidden">
          <div className="flex space-x-1 rounded-xl bg-slate-100/50 p-1 border border-slate-200">
            <button
              onClick={() => setMobileView('editor')}
              className={`w-full rounded-lg px-4 py-2 text-sm font-bold transition-all duration-300 ${
                mobileView === 'editor'
                  ? 'bg-white shadow-md text-indigo-600'
                  : 'text-slate-500 hover:text-indigo-500'
              }`}
            >
              Editor
            </button>
            <button
              onClick={() => setMobileView('preview')}
              className={`w-full rounded-lg px-4 py-2 text-sm font-bold transition-all duration-300 ${
                mobileView === 'preview'
                  ? 'bg-white shadow-md text-indigo-600'
                  : 'text-slate-500 hover:text-indigo-500'
              }`}
            >
              Preview
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;