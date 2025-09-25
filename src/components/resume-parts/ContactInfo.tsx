import React from 'react';
import type { PersonalDetails } from '@/types';
import { MailIcon } from '@/components/icons/MailIcon';
import { PhoneIcon } from '@/components/icons/PhoneIcon';
import { LocationIcon } from '@/components/icons/LocationIcon';
import { LinkIcon } from '@/components/icons/LinkIcon';
import { LinkedinIcon } from '@/components/icons/LinkedinIcon';

interface ContactInfoProps {
  personalDetails: PersonalDetails;
}

export const ContactInfo: React.FC<ContactInfoProps> = ({ personalDetails }) => {
  const info = [];
  if (personalDetails.email) info.push({ icon: <MailIcon className="w-4 h-4" />, text: personalDetails.email, href: `mailto:${personalDetails.email}` });
  if (personalDetails.phoneNumber) info.push({ icon: <PhoneIcon className="w-4 h-4" />, text: personalDetails.phoneNumber, href: `tel:${personalDetails.phoneNumber}` });
  if (personalDetails.location) info.push({ icon: <LocationIcon className="w-4 h-4" />, text: personalDetails.location });
  if (personalDetails.website) info.push({ icon: <LinkIcon className="w-4 h-4" />, text: personalDetails.website, href: `https://${personalDetails.website.replace(/^https?:\/\//, '')}` });
  if (personalDetails.linkedin) info.push({ icon: <LinkedinIcon className="w-4 h-4" />, text: personalDetails.linkedin, href: `https://${personalDetails.linkedin.replace(/^https?:\/\//, '')}` });

  return (
    <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-slate-600 mt-2 contact-info">
      {info.map((item, index) => (
        <div key={index} className="flex items-center gap-1.5">
          {item.icon}
          {item.href ? (
            <a href={item.href} target="_blank" rel="noopener noreferrer" className="hover:text-blue-600 hover:underline">
              {item.text}
            </a>
          ) : (
            <span>{item.text}</span>
          )}
        </div>
      ))}
    </div>
  );
};
