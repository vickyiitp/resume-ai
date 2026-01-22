import React from 'react';

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
  onStepClick: (stepIndex: number) => void;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ steps, currentStep, onStepClick }) => {
  return (
    <div className="w-full overflow-x-auto pb-2 scrollbar-hide">
      <div className="flex bg-white/50 backdrop-blur-sm p-1.5 rounded-2xl border border-white/40 shadow-inner w-min lg:w-full min-w-full">
        {steps.map((step, index) => {
          const isCurrent = currentStep === index;
          const isCompleted = currentStep > index;

          return (
            <button
              key={step}
              onClick={() => onStepClick(index)}
              className={`
                relative flex-1 px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ease-out whitespace-nowrap z-10
                flex items-center gap-2 justify-center
                ${isCurrent 
                  ? 'text-white shadow-lg shadow-indigo-500/30 scale-105' 
                  : 'text-slate-500 hover:text-indigo-600 hover:bg-white/60'
                }
              `}
            >
              {isCurrent && (
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl -z-10 animate-fade-in" />
              )}
              
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${
                isCurrent ? 'bg-white/20 border-white/40 text-white' : 
                isCompleted ? 'bg-green-100 text-green-600 border-green-200' : 
                'bg-slate-100 text-slate-400 border-slate-200'
              }`}>
                {isCompleted ? '✓' : index + 1}
              </span>
              
              {step}
            </button>
          );
        })}
      </div>
    </div>
  );
};