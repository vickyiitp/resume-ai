import React from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

interface PrivacyPolicyProps {
  onBack: () => void;
}

const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({ onBack }) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Button onClick={onBack} variant="secondary" className="mb-4">
        &larr; Back to Builder
      </Button>
      <Card>
        <div className="prose prose-slate max-w-none">
          <h1 className="text-3xl font-bold text-slate-800 mb-6">Privacy Policy</h1>
          <p className="text-sm text-slate-500 mb-8">Last Updated: January 2026</p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">1. Introduction</h2>
            <p className="text-slate-600 mb-4">
              Welcome to AI Resume Architect. Your privacy is critically important to us.
              This Privacy Policy explains how we collect, use, and protect your information when you use our
              free resume building service.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">2. Information We Collect</h2>
            <p className="text-slate-600 mb-4">
              We collect information that you voluntarily provide to us when you create your resume, including:
            </p>
            <ul className="list-disc pl-6 text-slate-600 space-y-2">
              <li>Personal contact information (Name, Email, Phone, etc.)</li>
              <li>Professional experience and employment history</li>
              <li>Education and qualifications</li>
              <li>Skills and certifications</li>
              <li>User-generated content for resume sections</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">3. How We Use Your Information</h2>
            <p className="text-slate-600 mb-4">
              We use the collected information strictly for:
            </p>
            <ul className="list-disc pl-6 text-slate-600 space-y-2">
              <li>Generating your resume PDF and preview.</li>
              <li>Providing AI-powered analysis and feedback (processed via Google Gemini API).</li>
              <li>Improving the functionality of the resume builder.</li>
            </ul>
            <p className="text-slate-600 mt-4 font-medium">
              We do NOT sell, rent, or trade your personal information to third parties.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">4. AI Processing</h2>
            <p className="text-slate-600 mb-4">
              Our service uses Artificial Intelligence to analyze your resume. By using the AI features,
              you acknowledge that your resume content will be processed by our AI provider (Google Gemini)
              solely for the purpose of generating feedback and improvements.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">5. Local Storage</h2>
            <p className="text-slate-600 mb-4">
              To provide a seamless experience without requiring an account, we adhere to a "Local First" policy.
              Your resume data may be stored in your browser's Local Storage on your device so you can return to it later.
              You can clear this data at any time by clearing your browser cache.
            </p>
          </section>
          
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-slate-700 mb-4">6. Changes to This Policy</h2>
            <p className="text-slate-600 mb-4">
              We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-slate-700 mb-4">7. Contact Us</h2>
            <p className="text-slate-600">
              If you have any questions about this Privacy Policy, please contact us at: <br/>
              <a href="mailto:support@vickyiitp.tech" className="text-indigo-600 hover:text-indigo-800">support@vickyiitp.tech</a>
            </p>
          </section>
        </div>
      </Card>
    </div>
  );
};

export default PrivacyPolicy;
