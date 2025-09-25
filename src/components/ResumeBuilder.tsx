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
import AIFeedback from '@/components/AIFeedback';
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

    const resumePreviewRef = useRef<HTMLDivElement>(null);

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
            const result = await getResumeFeedback(resumeData, targetJob);
            setFeedback(result);
            setToast({ message: 'AI analysis complete!', type: 'success' });
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            setErrorFeedback(errorMessage);
            setToast({ message: errorMessage, type: 'error' });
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
            </div>

            {/* Right Column: Preview & AI Feedback */}
            <div className={`space-y-6 lg:sticky lg:top-24 ${mobileView === 'editor' ? 'hidden' : ''} lg:block`}>
                <Card id="preview-card">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">Resume Preview</h2>
                        <Button onClick={handleDownloadPdf} variant="secondary" icon={<DownloadIcon />} disabled={isDownloadingPdf}>
                            {isDownloadingPdf ? 'Downloading...' : 'Download PDF'}
                        </Button>
                    </div>
                    <TemplateSelector selectedTemplate={template} onSelectTemplate={setTemplate} />
                    <div id="resume-preview-wrapper" className="mt-4 max-h-[80vh] overflow-y-auto bg-slate-50 p-2 rounded-md">
                        <ResumePreview ref={resumePreviewRef} resumeData={resumeData} template={template} />
                    </div>
                </Card>

                <div id="ai-tools-column">
                    <Card>
                        <h2 className="text-xl font-bold mb-2">AI Analysis</h2>
                        <p className="text-sm text-slate-600 mb-4">
                           Get an instant, expert review. Our AI will score your resume against your target job, highlight your strengths, and provide actionable suggestions for improvement.
                        </p>
                        <div className="space-y-4">
                            <Input
                                id="target-job"
                                label="Target Job Title"
                                value={targetJob}
                                onChange={(e) => setTargetJob(e.target.value)}
                                placeholder="e.g., Senior Software Engineer"
                            />
                            <div className="flex gap-2 justify-end">
                                <Button onClick={handleSuggestJobs} disabled={isSuggestingJobs} variant="secondary" icon={<ClipboardListIcon className="w-4 h-4" />}>
                                    {isSuggestingJobs ? 'Thinking...' : 'Suggest Titles'}
                                </Button>
                                <Button onClick={handleGetFeedback} disabled={isLoadingFeedback} icon={<SparklesIcon className="w-4 h-4" />}>
                                    {isLoadingFeedback ? 'Analyzing...' : 'Get Feedback'}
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
                            {errorFeedback && <p className="text-red-500 text-sm mt-2" aria-live="polite">{errorFeedback}</p>}
                        </div>
                        <div className="mt-4" aria-live="polite">
                            <AIFeedback 
                                feedback={feedback} 
                                isLoading={isLoadingFeedback} 
                                setResumeData={setResumeData}
                                setToast={setToast}
                            />
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ResumeBuilder;