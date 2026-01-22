import React from 'react';
import { GitHubIcon } from '@/components/icons/GitHubIcon';
import { XIcon } from '@/components/icons/XIcon';
import { LinkedinIcon } from '@/components/icons/LinkedinIcon';
import { GlobeIcon } from '@/components/icons/GlobeIcon';

interface FooterProps {
  onNavigate: (page: 'home' | 'privacy' | 'terms') => void;
}

const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="relative bg-slate-900 text-slate-300 mt-20 overflow-hidden">
        {/* Decorative top border */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600"></div>
        <div className="absolute top-0 inset-x-0 h-24 bg-gradient-to-b from-slate-900 to-transparent opacity-50 pointer-events-none"></div>

      <div className="container mx-auto px-6 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-left">
          <div className="md:col-span-2 space-y-6">
             <div className="flex items-center gap-3 mb-6">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-900/50">V</div>
                <div>
                   <h3 className="text-xl font-bold text-white tracking-wide">About the Creator</h3>
                   <p className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">vickyiitp</p>
                </div>
            </div>
            
            <p className="text-sm leading-relaxed text-slate-400 max-w-2xl">
              I am currently pursuing a B.Sc. at the <span className="text-white font-medium">Indian Institute of Technology, Patna</span> (2nd year). My academic journey is complemented by hands-on experience in full-stack web development, backend engineering, and AI-driven applications.
            </p>
            
            <div className="bg-slate-800/50 rounded-2xl p-6 border border-slate-700/50 backdrop-blur-sm shadow-xl">
                <p className="text-sm font-semibold text-indigo-300 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                    Recent Capstone Project Highlights
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-400">
                    <li className="flex items-center gap-2 transition-colors hover:text-slate-200"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Backend with Flask & MongoDB</li>
                    <li className="flex items-center gap-2 transition-colors hover:text-slate-200"><span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>Secure Authentication (JWT)</li>
                    <li className="flex items-center gap-2 transition-colors hover:text-slate-200"><span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span>Real-time Chat Systems</li>
                    <li className="flex items-center gap-2 transition-colors hover:text-slate-200"><span className="w-1.5 h-1.5 rounded-full bg-pink-500"></span>AI Matching Algorithms</li>
                </ul>
            </div>

            <p className="text-sm leading-relaxed text-slate-400 max-w-2xl">
               I am committed to leveraging my technical expertise, creativity, and entrepreneurial mindset to build impactful solutions at the intersection of technology, AI, and innovation.
            </p>
          </div>

          <div className="md:text-left space-y-6">
            <div>
                 <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                    Connect
                    <div className="h-px flex-gro bg-slate-800"></div>
                 </h3>
                <div className="flex flex-col space-y-4">
                  <a href="https://www.vickyiitp.tech" target="_blank" rel="noopener noreferrer" className="group flex items-center p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-indigo-500/50 transition-all duration-300">
                    <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:text-indigo-300 group-hover:bg-indigo-500/20 transition-colors">
                        <GlobeIcon className="w-5 h-5" />
                    </div>
                    <div className="ml-3">
                        <p className="text-sm font-medium text-white group-hover:text-indigo-300">Website</p>
                        <p className="text-xs text-slate-500 group-hover:text-slate-400">www.vickyiitp.tech</p>
                    </div>
                  </a>

                  <div className="flex gap-3">
                      <a href="https://github.com/vickyiitp" target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all duration-300 group" aria-label="GitHub">
                        <GitHubIcon className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
                      </a>
                      <a href="https://x.com/indigolens_in" target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all duration-300 group" aria-label="X (Twitter)">
                        <XIcon className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
                      </a>
                      <a href="https://www.linkedin.com/in/vicky-kumar-557166193/" target="_blank" rel="noopener noreferrer" className="flex-1 flex items-center justify-center p-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 border border-slate-700 hover:border-slate-600 transition-all duration-300 group" aria-label="LinkedIn">
                         <LinkedinIcon className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
                      </a>
                  </div>
                </div>
            </div>
          </div>
        </div>
        <div className="mt-12 border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-slate-500 gap-4">
            <p>&copy; {new Date().getFullYear()} AI Resume Architect. Built with ❤️ by vickyiitp.</p>
            <div className="flex gap-6">
                <button onClick={() => onNavigate('privacy')} className="hover:text-slate-300 transition-colors">Privacy Policy</button>
                <button onClick={() => onNavigate('terms')} className="hover:text-slate-300 transition-colors">Terms of Service</button>
            </div>
        </div>
      </div>
    </footer>
  );

};

export default Footer;
