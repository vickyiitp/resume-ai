import React, { useState } from 'react';
import { ResumeData } from '@/types';
import { generateResumeExport } from '@/services/geminiService';
import { DownloadIcon } from '@/components/icons/DownloadIcon';
import { CodeIcon } from '@/components/icons/CodeIcon';
import { RefreshIcon } from '@/components/icons/RefreshIcon';
import { CheckCircleIcon } from '@/components/icons/CheckCircleIcon';
import Button from '@/components/ui/Button';

interface ResumeExportProps {
  resumeData: ResumeData;
}

type ExportType = 'master' | 'standard' | 'ats' | 'frontend' | 'api' | 'graph';

const EXPORT_OPTIONS: { id: ExportType; label: string; description: string }[] = [
  { id: 'master', label: 'Master JSON', description: 'Complete structured resume data for developers.' },
  { id: 'standard', label: 'Standard Schema', description: 'Normalized JSON schema for interoperability.' },
  { id: 'ats', label: 'ATS Optimized', description: 'Data structure with keyword density analysis.' },
  { id: 'frontend', label: 'Frontend Ready', description: 'UI-optimized structure for rendering.' },
  { id: 'api', label: 'API Response', description: 'Clean JSON format for API integration.' },
  { id: 'graph', label: 'Graph Data', description: 'Numeric data for skill charts and analytics.' },
];

const ResumeExport: React.FC<ResumeExportProps> = ({ resumeData }) => {
  const [selectedType, setSelectedType] = useState<ExportType>('master');
  const [generatedJson, setGeneratedJson] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
        // You might want to allow user to input role/level, using defaults for now
      const result = await generateResumeExport(resumeData, selectedType, 'Software Engineer', 'Mid-Level');
      setGeneratedJson(result);
    } catch (error) {
      console.error(error);
      // specific error handling if needed
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!generatedJson) return;
    const blob = new Blob([JSON.stringify(generatedJson, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume-${selectedType}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
      if (!generatedJson) return;
      navigator.clipboard.writeText(JSON.stringify(generatedJson, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 border border-slate-200/50 shadow-xl space-y-6">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
          <CodeIcon className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-800">Developer Export</h2>
          <p className="text-sm text-slate-500">Export your resume as intelligent code.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-4">
          <label className="block text-sm font-medium text-slate-700">Select Export Format</label>
          <div className="space-y-2">
            {EXPORT_OPTIONS.map((option) => (
              <button
                key={option.id}
                onClick={() => { setSelectedType(option.id); setGeneratedJson(null); }}
                className={`w-full text-left p-3 rounded-xl border transition-all duration-200 ${
                  selectedType === option.id
                    ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-100'
                    : 'bg-white border-slate-200 hover:border-indigo-200 hover:bg-slate-50'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                    <span className={`font-semibold ${selectedType === option.id ? 'text-indigo-700' : 'text-slate-700'}`}>
                    {option.label}
                    </span>
                    {selectedType === option.id && <CheckCircleIcon className="w-4 h-4 text-indigo-600" />}
                </div>
                <p className="text-xs text-slate-500">{option.description}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 flex flex-col h-full min-h-[400px]">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-700">JSON Preview</h3>
            <div className="flex gap-2">
              {generatedJson && (
                 <>
                    <Button variant="outline" size="sm" onClick={handleCopy}>
                        {copied ? 'Copied!' : 'Copy JSON'}
                    </Button>
                     <Button variant="primary" size="sm" onClick={handleDownload} className="flex items-center gap-2">
                        <DownloadIcon className="w-4 h-4" />
                        Download .json
                    </Button>
                 </>
              )}
            </div>
          </div>

          <div className="flex-1 bg-slate-900 rounded-xl p-4 overflow-auto border border-slate-700 relative group">
            {!generatedJson && !loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-4">
                <CodeIcon className="w-12 h-12 opacity-20" />
                <p>Select a format and generate code</p>
                <Button onClick={handleGenerate} className="mt-2">
                  Generate {EXPORT_OPTIONS.find(o => o.id === selectedType)?.label}
                </Button>
              </div>
            )}
            
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-indigo-400 gap-4 bg-slate-900/50 backdrop-blur-sm z-10">
                <RefreshIcon className="w-10 h-10 animate-spin" />
                <p>Generating intelligent code structure...</p>
              </div>
            )}

            {generatedJson && (
              <pre className="text-xs font-mono text-emerald-400 language-json">
                {JSON.stringify(generatedJson, null, 2)}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeExport;
