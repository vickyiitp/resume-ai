import React, { useMemo } from 'react';
import { Accordion } from '@/components/ui/Accordion';
import Card from '@/components/ui/Card';
import { BookOpenIcon } from '@/components/icons/BookOpenIcon';
import { LightbulbIcon } from '@/components/icons/LightbulbIcon';

interface ResumeTipsProps {
  currentStep?: number;
}

const GENERAL_TIPS = [
  {
    title: 'Why Your Resume is Your Most Powerful Tool',
    content: "Your resume is often the first impression a potential employer has of you. It's a marketing document designed to sell your skills and experience."
  },
  {
    title: 'Key Sections to Include',
    content: "Core sections: Contact Info, Professional Summary, Work Experience (Reverse Chronological), Education, and Skills."
  }
];

const STEP_SPECIFIC_TIPS: Record<number, { title: string; content: string }[]> = {
  0: [ // Personal Details
    { title: 'Keep it Professional', content: "Use a professional email address (e.g., firstname.lastname@gmail.com). Avoid nicknames." },
    { title: 'Photo usage', content: "In the US/UK, photos are generally discouraged to avoid bias. In Europe/Asia, they might be expected. Choose wisely." },
    { title: 'Social Links', content: "Include LinkedIn and GitHub/Portfolio only if they are up-to-date and relevant to the role." }
  ],
  1: [ // Summary
    { title: 'The 30-Second Pitch', content: "Recruiters scan this first. Keep it to 3-4 lines maximum." },
    { title: 'Tailor It', content: "Mention the specific job title you are applying for and your top 2 achievements." },
    { title: 'Avoid Clichés', content: "Skip words like 'hard-working' or 'team player'. Show, don't tell." }
  ],
  2: [ // Experience
    { title: 'Reverse Chronological', content: "Start with your current or most recent job." },
    { title: 'Quantify Achievements', content: "Use numbers! 'Increased sales by 20%' is better than 'Managed sales'." },
    { title: 'Action Verbs', content: "Start bullets with strong verbs: Led, Developed, Architected, Spearheaded, Reduced." }
  ],
  3: [ // Education
    { title: 'Placement', content: "If you are a student/fresh grad, put this at the top. If experienced, put it at the bottom." },
    { title: 'GPA', content: "Only include GPA if it is above 3.5/4.0 or if you are a recent graduate." }
  ],
  4: [ // Skills
    { title: 'Categorization', content: "Group skills into buckets like 'Languages', 'Frameworks', 'Tools' for readability." },
    { title: 'Relevance', content: "Don't list MS Word or basic internet skills. Focus on hard technical skills." }
  ],
  5: [ // Projects
    { title: 'Showcase Impact', content: "Describe what the project DOES and the technologies used." },
    { title: 'Links', content: "Always provide a working link to the live demo or GitHub repo if possible." }
  ],
};

const ResumeTips: React.FC<ResumeTipsProps> = ({ currentStep }) => {
  
  const relevantTips = useMemo(() => {
    if (currentStep !== undefined && STEP_SPECIFIC_TIPS[currentStep]) {
      return [...STEP_SPECIFIC_TIPS[currentStep], ...GENERAL_TIPS];
    }
    return GENERAL_TIPS;
  }, [currentStep]);

  return (
    <div className="mt-8 transition-all duration-500 ease-in-out" id="resume-tips">
      <Card className="border-l-4 border-l-yellow-400 bg-yellow-50/50">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-slate-800">
          {currentStep !== undefined ? (
            <LightbulbIcon className="w-6 h-6 text-yellow-500" />
          ) : (
             <BookOpenIcon className="w-6 h-6 text-indigo-600" />
          )}
          {currentStep !== undefined ? 'Smart Tips for This Section' : 'Resume Writing Guide'}
        </h2>
        
        <div className="space-y-3">
          {relevantTips.map((tip, index) => (
            <Accordion key={`${currentStep}-${index}`} title={tip.title} defaultOpen={index === 0}>
              <p className="text-slate-700 text-sm leading-relaxed">{tip.content}</p>
            </Accordion>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default ResumeTips;
