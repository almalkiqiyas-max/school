import React, { forwardRef } from 'react';
import { Settings } from '../types';
import { EnvelopeIcon } from './icons/EnvelopeIcon';
import { PhoneIcon } from './icons/PhoneIcon';
import { MapPinIcon } from './icons/MapPinIcon';

interface PrintFooterProps {
  settings: Settings;
}

export const PrintFooter = forwardRef<HTMLDivElement, PrintFooterProps>(({ settings }, ref) => {
  return (
    <div ref={ref}>
      <footer className="flex justify-between items-center p-4 pt-2 border-t-2 border-gray-300 text-[9px] font-semibold text-gray-600">
        
        {/* Right Section (in RTL) */}
        <div className="flex items-center space-x-4 rtl:space-x-reverse">
            {settings.contactPhone && (
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <PhoneIcon className="w-4 h-4 text-gray-500" />
                <span style={{direction: 'ltr', textAlign: 'right'}}>{settings.contactPhone}</span>
              </div>
            )}
            {(settings.city || settings.district) && (
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <MapPinIcon className="w-4 h-4 text-gray-500" />
                <span>{settings.city}{settings.district && `, ${settings.district}`}</span>
              </div>
            )}
        </div>

        {/* Left Section (in RTL) */}
        <div className="flex-grow text-left">
           {settings.ministryEmail && (
            <div className="inline-flex items-center space-x-2 rtl:space-x-reverse">
              <EnvelopeIcon className="w-4 h-4 text-gray-500" />
              <span style={{direction: 'ltr', textAlign: 'left'}}>{settings.ministryEmail}</span>
            </div>
          )}
        </div>

      </footer>
    </div>
  );
});