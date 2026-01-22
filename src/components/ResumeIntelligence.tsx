import React from 'react';
import { ResumeData } from '@/types';
import { 
  getATSAnalysis, 
  getSkillGapAnalysis, 
  getCompanyFitAnalysis, 
  getResumeHealthAnalysis,
  getJDMatchAnalysis,
  getRecruiterSummary
} from '@/services/geminiService';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { SparklesIcon } from '@/components/icons/SparklesIcon';
import { CheckCircleIcon } from '@/components/icons/CheckCircleIcon';
import { BriefcaseIcon } from '@/components/icons/BriefcaseIcon';

interface DashboardProps {
  resumeData: ResumeData;
  targetRole: string;
}

const ScoreRing: React.FC<{ score: number; label: string }> = ({ score, label }) => {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;
  
  const colorClass = score >= 80 ? 'text-green-500' : score >= 60 ? 'text-yellow-500' : 'text-red-500';

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-28 h-28">
        {/* Background Circle */}
        <svg className="w-full h-full transform -rotate-90 drop-shadow-md">
          <circle
            cx="56"
            cy="56"
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth="8"
            className="text-slate-100"
            strokeLinecap="round"
          />
          {/* Progress Circle */}
          <circle
            cx="56"
            cy="56"
            r={radius}
            fill="transparent"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className={`${colorClass} transition-all duration-1000 ease-out`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-3xl font-black ${colorClass}`}>{score}</span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Score</span>
        </div>
      </div>
      <span className="mt-2 text-sm font-bold text-slate-700">{label}</span>
      <span className="text-xs text-slate-400 font-medium">Out of 100</span>
    </div>
  );
};

const MetricBar: React.FC<{ label: string; current: number; max: number; unit?: string }> = ({ label, current, max, unit = '' }) => {
  const percent = Math.min((current / max) * 100, 100);
  return (
    <div className="w-full">
      <div className="flex justify-between text-xs mb-1.5 px-0.5">
        <span className="font-bold text-slate-700">{label}</span>
        <span className="font-mono text-slate-500">{current}{unit}</span>
      </div>
      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden shadow-inner border border-slate-100/50">
        <div 
          className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full shadow-sm transition-all duration-1000 ease-out"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

export const ResumeIntelligence: React.FC<DashboardProps> = ({ resumeData, targetRole }) => {
  const [loading, setLoading] = React.useState(false);
  const [data, setData] = React.useState<any>(null);

  const runAnalysis = async () => {
    if (!targetRole) return;
    setLoading(true);
    try {
      const [ats, gaps, fit, health, summary] = await Promise.all([
        getATSAnalysis(resumeData, targetRole),
        getSkillGapAnalysis(resumeData, targetRole),
        getCompanyFitAnalysis(resumeData),
        getResumeHealthAnalysis(resumeData),
        getRecruiterSummary(resumeData)
      ]);
      
      setData({ ats, gaps, fit, health, summary });
    } catch (e) {
      console.error(e);
      // Handle error gracefully
    } finally {
      setLoading(false);
    }
  };

  if (!data && !loading) {
    return (
      <Card className="p-8 text-center border-dashed border-2 border-indigo-200 hover:border-indigo-400 bg-indigo-50/50 backdrop-blur-sm">
        <SparklesIcon className="w-14 h-14 text-indigo-600 mx-auto mb-4 animate-bounce-slow" />
        <h3 className="text-2xl font-black text-slate-800 mb-2 tracking-tight">AI Intelligence Engine</h3>
        <p className="text-slate-600 mb-8 max-w-md mx-auto leading-relaxed">
          Unlock recruiter-level insights. Get a deep scan of your resume against 2026 hiring standards.
        </p>
        <Button onClick={runAnalysis} className="w-full sm:w-auto px-10 py-4 text-base rounded-2xl shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/40">
          Run Deep Analysis
        </Button>
      </Card>
    );
  }

  if (loading) {
    return (
      <Card className="p-16 text-center">
        <div className="relative w-20 h-20 mx-auto mb-6">
          <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <p className="text-xl font-bold text-slate-800 animate-pulse">Analyzing Resume DNA...</p>
        <p className="text-sm font-medium text-slate-400 mt-2">Checking 50+ data points against ATS logic</p>
      </Card>
    );
  }

  const { ats, gaps, fit, health, summary } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* ATS Score Card */}
        <Card className="p-6 md:col-span-2">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <CheckCircleIcon className="w-5 h-5 text-green-600" />
                ATS Compatibility
              </h3>
              <p className="text-sm text-slate-500">Based on standard 2026 parsing logic</p>
            </div>
          </div>
          <div className="flex flex-col md:flex-row gap-8 items-center">
             <ScoreRing score={ats.atsScore} label="Overall Score" />
             <div className="flex-1 w-full space-y-3">
               <MetricBar label="Keyword Optimization" current={ats.breakdown.keywords} max={100} unit="%" />
               <MetricBar label="Skills Coverage" current={ats.breakdown.skills} max={100} unit="%" />
               <MetricBar label="Experience Relevance" current={ats.breakdown.experience} max={100} unit="%" />
               <MetricBar label="Formatting Safety" current={ats.breakdown.formatting} max={100} unit="%" />
             </div>
          </div>
        </Card>

        {/* Career Health */}
        <Card className="p-6">
           <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
             <SparklesIcon className="w-5 h-5 text-yellow-500" />
             Career Health
           </h3>
           <div className="text-center mb-4">
             <span className="text-4xl font-bold text-indigo-600">{health.resumeHealthScore}</span>
             <span className="text-sm text-slate-400">/100</span>
           </div>
           <div className="space-y-2">
             <div className="text-sm font-medium text-slate-700">Market Strengths:</div>
             <div className="flex flex-wrap gap-1">
               {health.strengths.slice(0,3).map((s: string, i: number) => (
                 <span key={i} className="px-2 py-1 bg-indigo-50 text-indigo-700 text-xs rounded-full border border-indigo-100">{s}</span>
               ))}
             </div>
           </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Skill Gap Analysis */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            Skill Gap Detector
          </h3>
          {gaps.missingSkills.length > 0 ? (
            <div className="space-y-3">
               <div className="bg-red-50 border border-red-100 rounded-lg p-3">
                 <p className="text-xs font-bold text-red-800 uppercase mb-2">Critical Missing Skills</p>
                 <div className="flex flex-wrap gap-2">
                   {gaps.missingSkills.map((skill: string, i: number) => (
                     <span key={i} className="px-2 py-1 bg-white text-red-600 border border-red-200 text-xs rounded shadow-sm">{skill}</span>
                   ))}
                 </div>
               </div>
               <p className="text-sm text-slate-600 italic">
                 {gaps.reasoning[0]}
               </p>
            </div>
          ) : (
            <div className="text-green-600 text-sm flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4" /> No major gaps detected for this role.
            </div>
          )}
        </Card>

        {/* Company Fit */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <BriefcaseIcon className="w-5 h-5 text-blue-500" />
            Company Fit
          </h3>
          <div className="space-y-4">
             <MetricBar label="Startup Agility" current={fit.startupFit} max={100} unit="%" />
             <MetricBar label="Product Company" current={fit.productCompanyFit} max={100} unit="%" />
             <MetricBar label="MNC / Enterprise" current={fit.mncFit} max={100} unit="%" />
          </div>
        </Card>
      </div>

      {/* Recruiter Summary */}
      <Card className="p-6 border-l-4 border-l-blue-600">
        <h3 className="text-lg font-bold text-slate-800 mb-2">Recruiter Verdict</h3>
        <p className="text-slate-600 whitespace-pre-wrap leading-relaxed text-sm">
          {summary}
        </p>
      </Card>
    </div>
  );
};
