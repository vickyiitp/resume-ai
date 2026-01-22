import React, { useState, useRef } from 'react';
import { TemplateType } from '@/types';
import type { ResumeData, AIFeedbackData, FormErrors } from '@/types';
import { INITIAL_RESUME_DATA, SAMPLE_RESUME_DATA } from '@/constants';
import { getResumeFeedback, suggestJobTitles } from '@/services/geminiService';
import { generatePdf } from '@/utils/pdfGenerator';
import { useHistoryState } from '@/hooks/useHistoryState';
import type { ToastData } from '@/App';

import ResumeForm from '@/components/ResumeForm';
import ResumePreview from '@/components/ResumePreview';
import { ResumeIntelligence } from '@/components/ResumeIntelligence';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { StepIndicator } from '@/components/ui/StepIndicator';
import { DownloadIcon } from '@/components/icons/DownloadIcon';
import { SparklesIcon } from '@/components/icons/SparklesIcon';
import { RefreshIcon } from '@/components/icons/RefreshIcon';
import { TemplateSelector } from '@/components/TemplateSelector';
import { ClipboardListIcon } from '@/components/icons/ClipboardListIcon';
import { UndoIcon } from '@/components/icons/UndoIcon';
import { RedoIcon } from '@/components/icons/RedoIcon';
import { CodeIcon } from '@/components/icons/CodeIcon';
import ResumeExport from '@/components/ResumeExport';
import ResumeTips from '@/components/ResumeTips';

const STEPS = [
    'Personal Details',
    'Summary',
    'Experience',
    'Education',
    'Skills',
    'Projects',
    'Languages',
    'Additional Info'
];

interface ResumeBuilderProps {
  mobileView: 'editor' | 'preview';
  setToast: (toast: ToastData | null) => void;
}

const ResumeBuilder: React.FC<ResumeBuilderProps> = ({ mobileView, setToast }) => {
    const { 
        resumeData, 
        setResumeData, 
        undo, 
        redo, 
        canUndo, 
        canRedo 
    } = useHistoryState<ResumeData>('resumeState', INITIAL_RESUME_DATA);
    
    const [currentStep, setCurrentStep] = useState(0);
    const [errors, setErrors] = useState<FormErrors>({});
    const [targetJob, setTargetJob] = useState<string>('Frontend Developer');
    const [feedback, setFeedback] = useState<AIFeedbackData | null>(null);
    const [isLoadingFeedback, setIsLoadingFeedback] = useState<boolean>(false);
    const [errorFeedback, setErrorFeedback] = useState<string | null>(null);
    const [template, setTemplate] = useState<TemplateType>(TemplateType.MODERN);
    const [suggestedJobs, setSuggestedJobs] = useState<string[]>([]);
    const [isSuggestingJobs, setIsSuggestingJobs] = useState<boolean>(false);
    const [isDownloadingPdf, setIsDownloadingPdf] = useState<boolean>(false);

    const [completeness, setCompleteness] = useState(0);

    // Calculate completeness score whenever resumeData changes
    React.useEffect(() => {
        let score = 0;
        if (resumeData.personalDetails.fullName) score += 15;
        if (resumeData.personalDetails.email) score += 5;
        if (resumeData.summary && resumeData.summary.length > 50) score += 10;
        if (resumeData.experience.length > 0) score += 25;
        if (resumeData.education.length > 0) score += 15;
        if (resumeData.skills.length > 0) score += 20;
        if (resumeData.projects.length > 0) score += 10;
        setCompleteness(Math.min(score, 100));
    }, [resumeData]);

    const resumePreviewRef = useRef<HTMLDivElement>(null);

    const scrollToExport = () => {
        const element = document.getElementById('resume-export-section');
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    const handleDownloadPdf = async () => {
        if (!resumeData.personalDetails.fullName.trim()) {
            setToast({
                message: 'Your resume is empty. Please add your name before downloading.',
                type: 'error',
            });
            return;
        }

        if (!resumePreviewRef.current) {
             setToast({ message: 'Could not find resume element to download. Please try again.', type: 'error' });
             return;
        }

        setIsDownloadingPdf(true);
        try {
            const fullName = resumeData.personalDetails.fullName || 'Resume';
            const filename = `${fullName.replace(/\s+/g, '_')}_Resume.pdf`;
            await generatePdf(resumePreviewRef.current, filename);
        } catch (err) {
            console.error("PDF Generation Error:", err);
            const message = err instanceof Error ? err.message : 'An error occurred while generating the PDF.';
            setToast({ message, type: 'error' });
        } finally {
            setIsDownloadingPdf(false);
        }
    };

    const handleGetFeedback = async () => {
        if (!targetJob.trim()) {
            setErrorFeedback('Please enter a target job title.');
            return;
        }
        setIsLoadingFeedback(true);
        setErrorFeedback(null);
        setFeedback(null);
        setSuggestedJobs([]);
        
        try {
            // Show initial loading message
            setToast({ message: 'Starting AI analysis...', type: 'success' });
            
            const result = await getResumeFeedback(resumeData, targetJob);
            setFeedback(result);
            setToast({ message: 'AI analysis complete!', type: 'success' });
        } catch (err) {
            let errorMessage = 'AI analysis failed. Please try again.';
            
            if (err instanceof Error) {
                // Handle specific error types
                if (err.message.includes('JSON') || err.message.includes('parse')) {
                    errorMessage = 'Server is starting up. Please try again in a moment.';
                } else if (err.message.includes('timeout')) {
                    errorMessage = 'Request timed out. The server may be busy, please try again.';
                } else if (err.message.includes('network') || err.message.includes('fetch')) {
                    errorMessage = 'Network error. Please check your connection and try again.';
                } else {
                    errorMessage = err.message;
                }
            }
            
            setErrorFeedback(errorMessage);
            setToast({ message: errorMessage, type: 'error' });
            
            // Auto-retry after 3 seconds for server startup issues
            if (errorMessage.includes('starting up')) {
                setTimeout(() => {
                    if (!feedback && !isLoadingFeedback) {
                        setToast({ message: 'Auto-retrying AI analysis...', type: 'success' });
                        handleGetFeedback();
                    }
                }, 3000);
            }
        } finally {
            setIsLoadingFeedback(false);
        }
    };
    
    const handleSuggestJobs = async () => {
        setIsSuggestingJobs(true);
        setErrorFeedback(null);
        setSuggestedJobs([]);
        try {
            const titles = await suggestJobTitles(resumeData);
            setSuggestedJobs(titles);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred while suggesting titles.';
             setErrorFeedback(errorMessage);
             setToast({ message: errorMessage, type: 'error' });
        } finally {
            setIsSuggestingJobs(false);
        }
    }

    const loadSampleData = () => {
        setResumeData(SAMPLE_RESUME_DATA);
        setCurrentStep(0);
        setErrors({});
        setToast({ message: 'Sample data loaded.', type: 'success' });
    }
    
    const clearAllData = () => {
        if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
            setResumeData(INITIAL_RESUME_DATA);
            setCurrentStep(0);
            setErrors({});
            setFeedback(null);
            setSuggestedJobs([]);
            setToast({ message: 'All data has been cleared.', type: 'success' });
        }
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Left Column: Form */}
            <div id="editor-column" className={`space-y-6 ${mobileView === 'preview' ? 'hidden' : ''} lg:block`}>
                <div className="flex items-center justify-between mb-2">
                     <span className="text-sm font-semibold text-slate-700">Profile Completeness</span>
                     <span className="text-sm font-bold text-indigo-600">{completeness}%</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2.5 mb-6">
                    <div 
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 h-2.5 rounded-full transition-all duration-700 ease-out" 
                        style={{ width: `${completeness}%` }}
                    ></div>
                </div>

                <StepIndicator steps={STEPS} currentStep={currentStep} onStepClick={setCurrentStep} />
                <div className="flex justify-end gap-2">
                    <Button onClick={undo} disabled={!canUndo} variant="secondary" icon={<UndoIcon className="w-4 h-4" />}>
                        Undo
                    </Button>
                    <Button onClick={redo} disabled={!canRedo} variant="secondary" icon={<RedoIcon className="w-4 h-4" />}>
                        Redo
                    </Button>
                    <div className="border-l border-slate-300 mx-1"></div>
                    <Button onClick={clearAllData} variant="danger" icon={<RefreshIcon className="w-4 h-4" />}>
                        Clear All Data
                    </Button>
                    <Button onClick={loadSampleData} variant="secondary">Load Sample Data</Button>
                </div>
                <ResumeForm 
                    resumeData={resumeData} 
                    setResumeData={setResumeData} 
                    currentStep={currentStep}
                    setCurrentStep={setCurrentStep}
                    errors={errors}
                    setErrors={setErrors}
                    setToast={setToast}
                />
                 <ResumeTips currentStep={currentStep} />
            </div>

            {/* Right Column: Preview & AI Feedback */}
            <div className={`space-y-6 lg:sticky lg:top-24 ${mobileView === 'editor' ? 'hidden' : ''} lg:block`}>
                <Card id="preview-card">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">Resume Preview</h2>
                        <div className="flex gap-2">
                             <Button onClick={scrollToExport} variant="secondary" icon={<CodeIcon className="w-4 h-4" />}>
                                Export JSON
                            </Button>
                            <Button onClick={handleDownloadPdf} variant="primary" icon={<DownloadIcon />} disabled={isDownloadingPdf}>
                                {isDownloadingPdf ? 'Downloading...' : 'Download PDF'}
                            </Button>
                        </div>
                    </div>
                    <TemplateSelector selectedTemplate={template} onSelectTemplate={setTemplate} />
                    <div id="resume-preview-wrapper" className="mt-4 max-h-[80vh] overflow-x-auto overflow-y-auto bg-slate-50 p-4 rounded-md border border-slate-200 shadow-inner scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent flex justify-center lg:block">
                        <div className="transform scale-[0.45] sm:scale-[0.6] md:scale-[0.7] lg:scale-[0.55] xl:scale-[0.7] 2xl:scale-[0.85] origin-top lg:origin-top-left transition-transform duration-300 ease-out">
                             <ResumePreview ref={resumePreviewRef} resumeData={resumeData} template={template} />
                        </div>
                    </div>
                </Card>

                <div id="ai-tools-column">
                    <Card className="mb-6">
                        <h2 className="text-xl font-bold mb-2 flex items-center gap-2">
                             <SparklesIcon className="w-5 h-5 text-indigo-600" />
                             Analyze Target Role
                        </h2>
                        <div className="space-y-4">
                            <Input
                                id="target-job"
                                label="Target Job Title"
                                value={targetJob}
                                onChange={(e) => setTargetJob(e.target.value)}
                                placeholder="e.g., Senior Software Engineer"
                            />
                            <div className="flex gap-2 justify-end">
                                <Button onClick={handleSuggestJobs} disabled={isSuggestingJobs} variant="secondary" size="sm" icon={<ClipboardListIcon className="w-4 h-4" />}>
                                    {isSuggestingJobs ? 'Thinking...' : 'Suggest Titles'}
                                </Button>
                            </div>
                             {suggestedJobs.length > 0 && (
                                <div className="pt-2">
                                    <p className="text-sm font-medium text-slate-600 mb-2">Suggested Job Titles:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {suggestedJobs.map((job, index) => (
                                            <button key={`${job}-${index}`} onClick={() => setTargetJob(job)} className="px-3 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full hover:bg-blue-200 transition-colors">
                                                {job}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </Card>

                    <ResumeIntelligence resumeData={resumeData} targetRole={targetJob} />
                    <div id="resume-export-section" className="mt-6">
                        <ResumeExport resumeData={resumeData} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResumeBuilder;