import { v4 as uuidv4 } from 'uuid';
import type { ResumeData } from '@/types';

// Base64 encoded sample profile photo to prevent CORS issues with PDF generation
const SAMPLE_PHOTO_BASE64 = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/4gHYSUNDX1BST0ZJTEUAAQEAAAHIbGNtcwIQAABtbnRyUkdCIFhZWiAH4gADABQACwA5AABhY3NwTVNGVAAAAABJRUMgc1JHQgAAAAAAAAAAAAAAAAAA9tYAAQAAAADTLWxjbXMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApkZXNjAAAA/AAAAHxjcHJ0AAABcAAAACh3dHB0AAABoAAAAAxyVFJDAAABvAAAAA5nVFJDAAABvAAAAA5iVFJDAAABvAAAAA5kZXNjAAAAAAAAAAlleQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARVFJDAAAAAAAAEhSUEcAAAAAAAAAAAAA/9sAhAABAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAf/AABEIAJYAlgMBIgACEQEDEQH/xAAZAAEBAQEBAQAAAAAAAAAAAAADAgEABAb/2gAIAQEAAAAA+qAAAM1A5d5AAAZVzB28AACszh13gAA5jOXXeAAx2mHXaAZjJdNxAzGZdNwDDaZddyA5dZ067kHGs6ddoGNZl13AM5049d4Cs4dNrADKamG+gAAGXlT//EABcBAQEBAQAAAAAAAAAAAAAAAAABAgP/2gAIAQoAAAAAgAAmrkACaLgCTeZASd5kAk3mQEjWZAZdZkBl1mQGTWZATeZATeYCaLgCamQACCoD//EACwQAQACAQIDBgUFAAAAAAAAAAEAAhEDEhAhMSITQVFxICIyQmGBBEJTkaGx/9oACAEBAAE/AP4y1z8S88/Eu+fh3uPgX/j4PqV/h/wL/HwPV3tO0e/bt2n9J5fT4PqP14l/T4d7W4/q/wCv+wEBA29RMFvUeA3D8i+Nq4TBlxG3qK/A3qK/A3qfA3/g39L/AMG/p/wb/h/w3/D/AIb+n+DfkfA8P+wK/kPD/mN/yPg13vB2fP8AYL1jO4uTBY+Y7H/M7H/M+n/M+n/M+v8AzPp/zD7j/wAzi/5nP/M+j/M+j/M+n/M7H/M7H/M7H/M7H/M7H/MNz+S/kPD/AJn4H/M7H/MsXJjuec9Xf858l8r37d/l/rOczvM5nedv6Ttp2jv279p2nafb7Pq4zF8JmL4TszszszszszszszszszszszsQEz0cZlB5/UqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUqVKlSpUq...';

export const INITIAL_RESUME_DATA: ResumeData = {
  personalDetails: {
    fullName: '',
    email: '',
    phoneNumber: '',
    location: '',
    website: '',
    linkedin: '',
    photo: null,
  },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
  certifications: [],
  awards: [],
  languages: [],
  volunteerExperience: [],
};

export const SAMPLE_RESUME_DATA: ResumeData = {
  personalDetails: {
    fullName: 'Jane Doe',
    email: 'jane.doe@example.com',
    phoneNumber: '123-456-7890',
    location: 'San Francisco, CA',
    website: 'janedoe.dev',
    linkedin: 'linkedin.com/in/janedoe',
    photo: SAMPLE_PHOTO_BASE64,
  },
  summary:
    'Innovative and results-driven Senior Frontend Developer with 8+ years of experience architecting and developing scalable, user-centric web applications. Proficient in React, TypeScript, and modern JavaScript frameworks. Passionate about creating seamless user experiences and leading high-performing engineering teams.',
  experience: [
    {
      id: uuidv4(),
      jobTitle: 'Senior Frontend Developer',
      company: 'Tech Solutions Inc.',
      location: 'San Francisco, CA',
      startDate: 'Jan 2020',
      endDate: 'Present',
      link: 'techsolutions.com',
      description: [
        { id: uuidv4(), point: 'Led the development of a new design system, resulting in a 30% increase in development velocity and ensuring UI consistency across all products.' },
        { id: uuidv4(), point: 'Mentored a team of 4 junior developers, fostering a culture of collaboration and continuous learning.' },
        { id: uuidv4(), point: 'Optimized application performance by implementing code-splitting and lazy loading, reducing initial load time by 50%.' },
      ],
    },
    {
      id: uuidv4(),
      jobTitle: 'Frontend Developer',
      company: 'Web Innovators',
      location: 'Palo Alto, CA',
      startDate: 'Jun 2016',
      endDate: 'Dec 2019',
      description: [
        { id: uuidv4(), point: 'Developed and maintained responsive user interfaces for high-traffic e-commerce websites using React and Redux.' },
        { id: uuidv4(), point: 'Collaborated with UX/UI designers to translate wireframes and mockups into functional, pixel-perfect web pages.' },
      ],
    },
  ],
  education: [
    {
      id: uuidv4(),
      institution: 'University of California, Berkeley',
      degree: 'Bachelor of Science',
      major: 'Computer Science',
      gpa: '3.8',
      startDate: '2012',
      endDate: '2016',
    },
  ],
  skills: [
    {
      id: uuidv4(),
      category: 'Programming Languages',
      names: 'JavaScript (ES6+), TypeScript, HTML5, CSS3/SASS',
    },
    {
      id: uuidv4(),
      category: 'Frameworks & Libraries',
      names: 'React, Next.js, Redux, Tailwind CSS, Jest, React Testing Library',
    },
    {
      id: uuidv4(),
      category: 'Tools',
      names: 'Git, Webpack, Babel, Figma, Jira',
    },
  ],
  projects: [
    {
      id: uuidv4(),
      name: 'Project Portfolio Website',
      technologies: 'Next.js, Tailwind CSS, Vercel',
      link: 'janedoe.dev',
      description: [
          { id: uuidv4(), point: 'Designed and developed a personal portfolio to showcase projects and skills.' },
          { id: uuidv4(), point: 'Implemented a fully responsive design ensuring optimal viewing on all devices.' },
      ],
    },
  ],
  certifications: [
      { id: uuidv4(), name: 'AWS Certified Cloud Practitioner', issuer: 'Amazon Web Services', date: '2022', link: 'aws.amazon.com/certification/certified-cloud-practitioner/' }
  ],
  awards: [
      { id: uuidv4(), name: 'Developer of the Year', issuer: 'Tech Solutions Inc.', date: '2021', description: 'Awarded for outstanding contributions to the company\'s flagship product.' }
  ],
  languages: [
      { id: uuidv4(), name: 'English', proficiency: 'Native' },
      { id: uuidv4(), name: 'Spanish', proficiency: 'Conversational' },
  ],
  volunteerExperience: [],
};
