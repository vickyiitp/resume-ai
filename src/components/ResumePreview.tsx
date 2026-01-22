import { forwardRef } from 'react';
import type { ResumeData } from '@/types';
import { TemplateType } from '@/types';
import { PreviewSection } from './resume-parts/PreviewSection';
import { ContactInfo } from './resume-parts/ContactInfo';
import { LinkIcon } from '@/components/icons/LinkIcon';
import { MailIcon } from '@/components/icons/MailIcon';
import { PhoneIcon } from '@/components/icons/PhoneIcon';
import { LocationIcon } from '@/components/icons/LocationIcon';
import { LinkedinIcon } from '@/components/icons/LinkedinIcon';


interface ResumePreviewProps {
  resumeData: ResumeData;
  template: TemplateType;
}

const ResumePreview = forwardRef<HTMLDivElement, ResumePreviewProps>(({ resumeData, template }, ref) => {
  const { personalDetails, summary, experience, education, skills, projects, certifications, languages, awards, volunteerExperience } = resumeData;

  // Professional Template Layout
  if (template === TemplateType.PROFESSIONAL) {
    return (
        <div id="resume-to-download" ref={ref} className={`bg-white p-8 shadow-lg rounded-lg border border-slate-200 text-sm template-professional`}>
            <header className="w-full mb-8 pb-6 border-b border-slate-200">
                <div className="flex items-start gap-6 w-full">
                    {personalDetails.photo && (
                        <div className="flex-shrink-0">
                            <img src={personalDetails.photo} alt={personalDetails.fullName} className="w-20 h-20 rounded-full object-cover shadow-lg border-2 border-slate-200" />
                        </div>
                    )}
                    <div className="flex-1 min-w-0">
                        <h1 className="text-4xl font-extrabold tracking-tight full-name break-words leading-tight mb-2">{personalDetails.fullName || 'Your Name'}</h1>
                        {experience.length > 0 && experience[0].jobTitle &&
                            <p className="text-lg text-slate-600 font-medium break-words">{experience[0].jobTitle}</p>
                        }
                    </div>
                </div>
            </header>
            <div className="professional-grid w-full">
                <aside className="professional-sidebar">
                    <PreviewSection title="Contact" hasContent={true} className="contact-section">
                        <div className="space-y-2 text-sm text-slate-700 contact-info">
                            {personalDetails.email && <div className="flex items-start gap-2"><MailIcon className="w-4 h-4 mt-0.5 flex-shrink-0" /><span className="break-all">{personalDetails.email}</span></div>}
                            {personalDetails.phoneNumber && <div className="flex items-start gap-2"><PhoneIcon className="w-4 h-4 mt-0.5 flex-shrink-0" /><span className="break-all">{personalDetails.phoneNumber}</span></div>}
                            {personalDetails.location && <div className="flex items-start gap-2"><LocationIcon className="w-4 h-4 mt-0.5 flex-shrink-0" /><span className="break-words">{personalDetails.location}</span></div>}
                            {personalDetails.website && <div className="flex items-start gap-2"><LinkIcon className="w-4 h-4 mt-0.5 flex-shrink-0" /><a href={`https://${personalDetails.website.replace(/^https?:\/\//, '')}`} className="hover:underline break-all">{personalDetails.website}</a></div>}
                            {personalDetails.linkedin && <div className="flex items-start gap-2"><LinkedinIcon className="w-4 h-4 mt-0.5 flex-shrink-0" /><a href={`https://${personalDetails.linkedin.replace(/^https?:\/\//, '')}`} className="hover:underline break-all">{personalDetails.linkedin}</a></div>}
                        </div>
                    </PreviewSection>
                    <PreviewSection title="Education" hasContent={education.length > 0 && education.some(e => e.institution)}>
                        {education.map((edu) => edu.institution && (
                        <div key={edu.id} className="mb-3">
                            <h3 className="font-bold text-slate-800">{edu.institution}</h3>
                            <p className="text-slate-600">{edu.degree}{edu.major && `, ${edu.major}`}</p>
                            <p className="text-xs text-slate-500 font-sans">{edu.startDate}{edu.endDate && ` - ${edu.endDate}`}</p>
                        </div>
                        ))}
                    </PreviewSection>
                    <PreviewSection title="Skills" hasContent={skills.length > 0 && skills.some(s => s.category)}>
                        {skills.map((skill) => skill.category && (
                        <div key={skill.id} className="mb-2">
                            <h4 className="font-bold text-slate-800 mb-1">{skill.category}</h4>
                            <p className="text-slate-700 leading-relaxed text-xs">{skill.names}</p>
                        </div>
                        ))}
                    </PreviewSection>
                    <PreviewSection title="Languages" hasContent={languages.length > 0 && languages.some(l => l.name)}>
                        {languages.filter(l => l.name).map(lang => 
                            <div key={lang.id} className="flex justify-between items-baseline">
                                <p className="text-slate-700">{lang.name}</p>
                                <p className="text-xs text-slate-500">{lang.proficiency}</p>
                            </div>
                        )}
                     </PreviewSection>
                </aside>
                <main className="professional-main">
                    <PreviewSection title="Summary" hasContent={!!summary}>
                        <p className="text-slate-700">{summary}</p>
                    </PreviewSection>
                    <PreviewSection title="Experience" hasContent={experience.length > 0 && experience.some(e => e.jobTitle)}>
                        {experience.map((exp) => exp.jobTitle && (
                        <div key={exp.id} className="mb-3 break-inside-avoid">
                            <div className="flex flex-wrap justify-between items-start gap-2">
                            <h3 className="font-bold text-slate-800 flex-1 min-w-0">{exp.jobTitle}</h3>
                            <p className="text-xs text-slate-500 font-sans flex-shrink-0">{exp.startDate}{exp.endDate && ` - ${exp.endDate}`}</p>
                            </div>
                            <p className="italic text-slate-600">{exp.company}{exp.location && `, ${exp.location}`}</p>
                            <ul className="list-disc list-inside mt-1 text-slate-700 space-y-1">
                            {exp.description.map(bp => bp.point && <li key={bp.id} className="break-words">{bp.point}</li>)}
                            </ul>
                        </div>
                        ))}
                    </PreviewSection>
                    <PreviewSection title="Projects" hasContent={projects.length > 0 && projects.some(p => p.name)}>
                        {projects.map((proj) => proj.name && (
                        <div key={proj.id} className="mb-3 break-inside-avoid">
                            <div className="flex flex-wrap justify-between items-start gap-2">
                            <h3 className="font-bold text-slate-800 flex-1 min-w-0">{proj.name}</h3>
                            {proj.link && <a href={`https://${proj.link.replace(/^https?:\/\//, '')}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs font-sans flex-shrink-0">View Project</a>}
                            </div>
                            <p className="italic text-slate-600 text-xs break-words">{proj.technologies}</p>
                            <ul className="list-disc list-inside mt-1 text-slate-700 space-y-1">
                            {proj.description.map(bp => bp.point && <li key={bp.id} className="break-words">{bp.point}</li>)}
                            </ul>
                        </div>
                        ))}
                    </PreviewSection>
                     <PreviewSection title="Certifications" hasContent={certifications.length > 0 && certifications.some(c => c.name)}>
                        {certifications.map(cert => cert.name && (
                        <div key={cert.id} className="mb-1">
                            <div className="flex flex-wrap justify-between items-start gap-2">
                                <h3 className="font-bold text-slate-800 flex-1 min-w-0">{cert.name} - <span className="font-normal italic">{cert.issuer}</span></h3>
                                <p className="text-xs text-slate-500 font-sans flex-shrink-0">{cert.date}</p>
                            </div>
                        </div>
                        ))}
                    </PreviewSection>
                </main>
            </div>
        </div>
    );
  }

  // Fallback for all other templates
  const templateClassName = `template-${template}`;
  return (
    <div id="resume-to-download" ref={ref} className={`bg-white p-6 shadow-lg rounded-lg border border-slate-200 text-sm ${templateClassName}`}>
      <header className="text-center mb-4">
        {personalDetails.photo && (
            <img src={personalDetails.photo} alt={personalDetails.fullName} className="w-24 h-24 rounded-full mx-auto mb-3 object-cover shadow-md" />
        )}
        <h1 className="text-3xl font-bold tracking-tight full-name">{personalDetails.fullName || 'Your Name'}</h1>
        <ContactInfo personalDetails={personalDetails} />
      </header>

      <PreviewSection title="Summary" hasContent={!!summary}>
        <p className="text-slate-700">{summary}</p>
      </PreviewSection>

      <PreviewSection title="Experience" hasContent={experience.length > 0 && experience.some(e => e.jobTitle)}>
        {experience.map((exp) => exp.jobTitle && (
          <div key={exp.id} className="mb-3 break-inside-avoid">
            <div className="flex justify-between items-baseline">
              <h3 className="font-bold text-slate-800">{exp.jobTitle}</h3>
              <p className="text-xs text-slate-500 font-sans whitespace-nowrap pl-2">{exp.startDate}{exp.endDate && ` - ${exp.endDate}`}</p>
            </div>
            <p className="italic text-slate-600">
                {exp.company}{exp.location && `, ${exp.location}`}
                {exp.link && (
                    <a href={`https://${exp.link.replace(/^https?:\/\//, '')}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs font-sans ml-2 inline-flex items-center gap-1">
                        <LinkIcon className="w-3 h-3" />
                        <span>Link</span>
                    </a>
                )}
            </p>
            <ul className="list-disc list-inside mt-1 text-slate-700 space-y-1">
              {exp.description.map(bp => bp.point && <li key={bp.id}>{bp.point}</li>)}
            </ul>
          </div>
        ))}
      </PreviewSection>
      
      <PreviewSection title="Projects" hasContent={projects.length > 0 && projects.some(p => p.name)}>
        {projects.map((proj) => proj.name && (
          <div key={proj.id} className="mb-3 break-inside-avoid">
             <div className="flex justify-between items-baseline">
              <h3 className="font-bold text-slate-800">{proj.name}</h3>
              {proj.link && <a href={`https://${proj.link.replace(/^https?:\/\//, '')}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-xs font-sans">View Project</a>}
            </div>
            <p className="italic text-slate-600 text-xs">{proj.technologies}</p>
            <ul className="list-disc list-inside mt-1 text-slate-700 space-y-1">
              {proj.description.map(bp => bp.point && <li key={bp.id}>{bp.point}</li>)}
            </ul>
          </div>
        ))}
      </PreviewSection>

      <PreviewSection title="Education" hasContent={education.length > 0 && education.some(e => e.institution)}>
        {education.map((edu) => edu.institution && (
          <div key={edu.id} className="mb-2">
            <div className="flex justify-between items-baseline">
              <h3 className="font-bold text-slate-800">{edu.institution}</h3>
              <p className="text-xs text-slate-500 font-sans whitespace-nowrap pl-2">{edu.startDate}{edu.endDate && ` - ${edu.endDate}`}</p>
            </div>
            <p className="text-slate-600">{edu.degree}{edu.major && `, ${edu.major}`}</p>
            {edu.gpa && <p className="text-xs text-slate-500">GPA: {edu.gpa}</p>}
          </div>
        ))}
      </PreviewSection>

      <PreviewSection title="Skills" hasContent={skills.length > 0 && skills.some(s => s.category)} className="skills-section">
        {skills.map((skill) => skill.category && (
          <div key={skill.id} className="flex gap-2 items-baseline mb-1">
            <h4 className="font-bold text-slate-800 w-1/3 text-right">{skill.category}:</h4>
            <p className="text-slate-700 w-2/3">{skill.names}</p>
          </div>
        ))}
      </PreviewSection>
      
      <PreviewSection title="Certifications" hasContent={certifications.length > 0 && certifications.some(c => c.name)}>
        {certifications.map(cert => cert.name && (
          <div key={cert.id} className="flex justify-between items-center mb-1">
            <div className="flex items-center gap-2">
                <p className="text-slate-700">{cert.name} - <span className="italic">{cert.issuer}</span></p>
                {cert.link && (
                    <a href={`https://${cert.link.replace(/^https?:\/\//, '')}`} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline" aria-label="Credential Link">
                        <LinkIcon className="w-3.5 h-3.5" />
                    </a>
                )}
            </div>
            <p className="text-xs text-slate-500 font-sans whitespace-nowrap pl-2">{cert.date}</p>
          </div>
        ))}
      </PreviewSection>

      <PreviewSection title="Awards" hasContent={awards.length > 0 && awards.some(a => a.name)}>
        {awards.map(award => award.name && (
            <div key={award.id} className="mb-2">
                 <div className="flex justify-between items-baseline">
                    <h3 className="font-bold text-slate-800">{award.name} - <span className="font-normal italic">{award.issuer}</span></h3>
                    <p className="text-xs text-slate-500 font-sans">{award.date}</p>
                </div>
                {award.description && <p className="text-sm text-slate-600">{award.description}</p>}
            </div>
        ))}
      </PreviewSection>

      <PreviewSection title="Languages" hasContent={languages.length > 0 && languages.some(l => l.name)}>
          <p className="text-slate-700">
              {languages.filter(l => l.name).map(lang => `${lang.name} (${lang.proficiency})`).join('; ')}
          </p>
      </PreviewSection>

      <PreviewSection title="Volunteer Experience" hasContent={volunteerExperience.length > 0 && volunteerExperience.some(v => v.organization)}>
        {volunteerExperience.map((vol) => vol.organization && (
          <div key={vol.id} className="mb-3 break-inside-avoid">
            <div className="flex justify-between items-baseline">
              <h3 className="font-bold text-slate-800">{vol.role}</h3>
              <p className="text-xs text-slate-500 font-sans whitespace-nowrap pl-2">{vol.startDate}{vol.endDate && ` - ${vol.endDate}`}</p>
            </div>
            <p className="italic text-slate-600">{vol.organization}</p>
            <ul className="list-disc list-inside mt-1 text-slate-700 space-y-1">
              {vol.description.map(bp => bp.point && <li key={bp.id}>{bp.point}</li>)}
            </ul>
          </div>
        ))}
      </PreviewSection>

    </div>
  );
});

export default ResumePreview;