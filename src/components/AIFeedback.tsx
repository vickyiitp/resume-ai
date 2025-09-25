import React, { useState, useEffect } from 'react';
import type { AIFeedbackData, ResumeData, AIFeedbackPoint } from '@/types';
import type { ToastData } from '@/App';
import Button from '@/components/ui/Button';
import { CheckCircleIcon } from '@/components/icons/CheckCircleIcon';
import { LightbulbIcon } from '@/components/icons/LightbulbIcon';

interface AIFeedbackProps {
  feedback: AIFeedbackData | null;
  isLoading: boolean;
  setResumeData: React.Dispatch<React.SetStateAction<ResumeData>>;
  setToast: (toast: ToastData | null) => void;
}

const LOADING_MESSAGES = [
  "Checking your summary for impact and clarity...",
  "Comparing your experience against the target job requirements...",
  "Analyzing your skills for keyword alignment...",
  "Looking for opportunities to quantify your achievements...",
  "Finalizing your score and compiling suggestions...",
  "Just a moment longer, great feedback is on its way!",
];

// Sub-component for displaying a section of feedback (Strengths or Suggestions)
interface FeedbackSectionProps {
  title: string;
  icon: React.ReactNode;
  items: AIFeedbackPoint[];
  theme: 'green' | 'yellow';
  onApplySuggestion?: (change: string) => void;
}

const FeedbackSection: React.FC<FeedbackSectionProps> = ({ title, icon, items, theme, onApplySuggestion }) => {
  const themeClasses = {
    green: {
      text: 'text-green-700',
      cardBg: 'bg-green-50',
      cardBorder: 'border-green-200',
      titleText: 'text-green-900',
      descText: 'text-green-800',
    },
    yellow: {
      text: 'text-yellow-700',
      cardBg: 'bg-yellow-50',
      cardBorder: 'border-yellow-200',
      titleText: 'text-yellow-900',
      descText: 'text-yellow-800',
      rewriteBorder: 'border-yellow-300',
      rewriteBg: 'bg-yellow-100/50',
    }
  };

  const currentTheme = themeClasses[theme];
  
  return (
    <div>
      <h4 className={`font-semibold text-lg flex items-center gap-2 mb-2 ${currentTheme.text}`}>
        {icon} {title}
      </h4>
      <div className="space-y-3">
        {items && items.length > 0 ? (
          items.map((item, index) => (
            <div key={index} className={`p-3 rounded-md border ${currentTheme.cardBorder} ${currentTheme.cardBg}`}>
              <p className={`font-semibold ${currentTheme.titleText}`}>{item.title}</p>
              <p className={`text-sm ${currentTheme.descText}`}>{item.description}</p>
              {/* FIX: Use a type assertion as TypeScript cannot automatically narrow `currentTheme` within this conditional. */}
              {theme === 'yellow' && item.suggestedChange && onApplySuggestion && (
                <div className={`mt-3 pt-3 border-t border-yellow-200/80`}>
                  <p className={`text-xs font-semibold ${currentTheme.descText} mb-1`}>Suggested Rewrite:</p>
                  <blockquote className={`text-sm italic ${currentTheme.descText} ${(currentTheme as typeof themeClasses.yellow).rewriteBg} p-3 rounded border-l-4 ${(currentTheme as typeof themeClasses.yellow).rewriteBorder}`}>
                    {item.suggestedChange}
                  </blockquote>
                  <Button
                    variant="secondary"
                    className="mt-2 text-xs py-1 px-2 h-auto bg-white hover:bg-slate-50 border-slate-300"
                    onClick={() => onApplySuggestion(item.suggestedChange!)}
                  >
                    Apply Suggestion
                  </Button>
                </div>
              )}
            </div>
          ))
        ) : (
           <div className={`p-3 rounded-md text-sm text-slate-500 border ${currentTheme.cardBorder} ${currentTheme.cardBg}`}>
            No {title.toLowerCase()} were provided by the AI.
          </div>
        )}
      </div>
    </div>
  );
};


const AIFeedback: React.FC<AIFeedbackProps> = ({ feedback, isLoading, setResumeData, setToast }) => {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  useEffect(() => {
    let interval: number;
    if (isLoading) {
      interval = window.setInterval(() => {
        setCurrentMessageIndex(prevIndex => (prevIndex + 1) % LOADING_MESSAGES.length);
      }, 3500); // Change message every 3.5 seconds

      return () => clearInterval(interval);
    } else {
      setCurrentMessageIndex(0); // Reset for next time
    }
  }, [isLoading]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center text-center p-6 bg-slate-50 rounded-lg min-h-[200px]">
        <div className="spinner" role="status" style={{width: '40px', height: '40px', borderWidth: '5px'}}>
            <span className="sr-only">Loading...</span>
        </div>
        <p className="font-semibold text-slate-600 mt-4">Analyzing your resume...</p>
        <p key={currentMessageIndex} className="text-sm text-slate-500 animate-fade-in-down" style={{animationDuration: '700ms'}}>
            {LOADING_MESSAGES[currentMessageIndex]}
        </p>
      </div>
    );
  }

  if (!feedback) {
    return (
        <div className="text-center p-6 bg-slate-50 rounded-lg">
            <p className="text-slate-500">Enter a target job title and click "Get Feedback" to see an AI analysis of your resume.</p>
        </div>
    );
  }

  const handleApplySuggestion = (change: string) => {
      setResumeData(prev => ({...prev, summary: change}));
      setToast({ message: 'Suggestion applied successfully!', type: 'success' });
  };

  const scoreColor = feedback.score >= 85 ? 'text-green-600' : feedback.score >= 60 ? 'text-yellow-600' : 'text-red-600';

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-slate-800 mb-2">Overall Score</h3>
        <div className="flex items-center justify-center bg-slate-100 p-4 rounded-lg">
          <p className={`text-5xl font-extrabold ${scoreColor}`}>{feedback.score}</p>
          <p className="text-lg font-semibold text-slate-600 self-end mb-1">/100</p>
        </div>
        <p className="text-xs text-slate-500 text-center mt-1">This score estimates your resume's fit for the target role.</p>
      </div>
      
      <div className="space-y-6">
        <FeedbackSection
          title="Strengths"
          icon={<CheckCircleIcon className="w-6 h-6" />}
          items={feedback.strengths}
          theme="green"
        />
        <FeedbackSection
          title="Suggestions for Improvement"
          icon={<LightbulbIcon className="w-6 h-6" />}
          items={feedback.suggestions}
          theme="yellow"
          onApplySuggestion={handleApplySuggestion}
        />
      </div>
    </div>
  );
};

export default AIFeedback;
