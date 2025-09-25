import React from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { ResumeData, Language } from '@/types';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { LanguageIcon } from '@/components/icons/LanguageIcon';
import { TrashIcon } from '@/components/icons/TrashIcon';

interface Props {
  resumeData: ResumeData;
  setResumeData: React.Dispatch<React.SetStateAction<ResumeData>>;
}

const LanguageForm: React.FC<Props> = ({ resumeData, setResumeData }) => {

  const handleNestedChange = (id: string, field: keyof Language, value: any) => {
    setResumeData(prev => ({
      ...prev,
      languages: prev.languages.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addItem = () => {
    const newItem: Language = { id: uuidv4(), name: '', proficiency: '' };
    setResumeData(prev => ({ ...prev, languages: [...prev.languages, newItem] }));
  };

  const removeItem = (id: string) => {
    setResumeData(prev => ({
      ...prev,
      languages: prev.languages.filter(item => item.id !== id),
    }));
  };

  return (
    <Card>
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><LanguageIcon /> Languages</h2>
      {resumeData.languages.map((lang) => (
        <Card key={lang.id} className="mb-4 relative !p-4 bg-slate-50">
          <Button variant="danger" className="absolute top-2 right-2 p-1 h-auto text-xs" onClick={() => removeItem(lang.id)}><TrashIcon className="w-4 h-4" /></Button>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Language" value={lang.name} onChange={e => handleNestedChange(lang.id, 'name', e.target.value)} />
            <Input label="Proficiency" value={lang.proficiency} onChange={e => handleNestedChange(lang.id, 'proficiency', e.target.value)} placeholder="e.g., Native, Fluent, Conversational"/>
          </div>
        </Card>
      ))}
      <Button onClick={addItem}>Add Language</Button>
    </Card>
  );
};

export default LanguageForm;