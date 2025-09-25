import React from 'react';

interface PreviewSectionProps {
  title: string;
  children: React.ReactNode;
  hasContent: boolean;
  className?: string;
}

export const PreviewSection: React.FC<PreviewSectionProps> = ({ title, children, hasContent, className = '' }) => {
  if (!hasContent) {
    return null;
  }
  return (
    <section className={`mb-4 ${className}`}>
      <h2 className="text-lg font-bold border-b-2 pb-1 mb-2 uppercase tracking-wider section-title">{title}</h2>
      {children}
    </section>
  );
};
