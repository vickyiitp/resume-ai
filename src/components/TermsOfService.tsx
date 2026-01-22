import React from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

interface TermsOfServiceProps {
  onBack: () => void;
}

const TermsOfService: React.FC<TermsOfServiceProps> = ({ onBack }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Button onClick={onBack} variant="secondary" className="mb-4">
        &larr; Back to Builder
      </Button>
      <Card>
        <div className="prose prose-slate max-w-none">
          <h1 className="text-3xl font-bold text-slate-800 mb-6">Terms of Service</h1>
          <p className="text-sm text-slate-500 mb-8">Last Updated: January 2026</p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">1. Acceptance of Terms</h2>
            <p className="text-slate-600 mb-4">
              By accessing and using AI Resume Architect ("Service"), you agree to be bound by these Terms of Service.
              If you do not agree to these terms, please do not use our Service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">2. Description of Service</h2>
            <p className="text-slate-600 mb-4">
              AI Resume Architect is a free tool provided "as is" to help users create, format, and analyze their resumes.
              We provide AI-driven feedback and formatting tools to assist in job applications.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">3. User Conduct</h2>
            <p className="text-slate-600 mb-4">
              You agree not to use the Service to:
            </p>
            <ul className="list-disc pl-6 text-slate-600 space-y-2">
              <li>Upload or create content that is illegal, offensive, or fraudulent.</li>
              <li>Attempt to disrupt or interfere with the security or performance of the Service.</li>
              <li>Impersonate any person or entity or falsely state your affiliation.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">4. Intellectual Property</h2>
            <p className="text-slate-600 mb-4">
              The content you create (your resume data) remains yours. However, the design, layout, code, and
              AI features of the Service are the property of vickyiitp.tech.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">5. Disclaimer of Warranties</h2>
            <p className="text-slate-600 mb-4">
              The Service is provided on an "AS IS" and "AS AVAILABLE" basis. We do not warrant that the Service
              will be uninterrupted, secure, or error-free. We are not responsible for the outcome of your job applications.
            </p>
          </section>
          
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">6. Limitation of Liability</h2>
            <p className="text-slate-600 mb-4">
              In no event shall AI Resume Architect or its creators be liable for any indirect, incidental, special,
              consequential or punitive damages arising out of your use of the Service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-700 mb-4">7. Contact</h2>
            <p className="text-slate-600">
              For any questions regarding these Terms, please contact us at: <br/>
              <a href="mailto:support@vickyiitp.tech" className="text-indigo-600 hover:text-indigo-800">support@vickyiitp.tech</a>
            </p>
          </section>
        </div>
      </Card>
    </div>
  );
};

export default TermsOfService;
