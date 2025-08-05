import React, { forwardRef } from 'react';
import { Settings } from '../types';

interface PrintHeaderProps {
  settings: Settings;
  referenceNumber?: string;
  subject?: string;
  attachmentsCount?: number;
}

export const PrintHeader = forwardRef<HTMLDivElement, PrintHeaderProps>(({ settings, referenceNumber, subject, attachmentsCount }, ref) => {
  const hijriDate = new Date().toLocaleDateString('ar-SA-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric', calendar: 'islamic-umalqura' });
  const gregorianDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div ref={ref}>
      <header className="flex justify-between items-start p-4 pb-2 border-b-2 border-gray-300">
        <div className="w-1/3 text-start text-sm font-semibold">
          <h4 className="font-bold">المملكة العربية السعودية</h4>
          <h4>وزارة التعليم</h4>
          <h4>{settings.educationDirectorate || '...'}</h4>
          <h4 className="font-bold">{settings.schoolName}</h4>
        </div>
        <div className="w-1/3 flex justify-center">
          {settings.logoUrl ? 
            <img src={settings.logoUrl} alt="شعار المدرسة" style={{height: '2.5cm', width: '2.5cm'}} className="object-contain"/>
            : <div style={{height: '2.5cm', width: '2.5cm'}} className="bg-gray-200 flex items-center justify-center text-sm text-gray-500">شعار</div>
          }
        </div>
        <div className="w-1/3 text-end text-sm font-semibold">
            {referenceNumber && <p>الرقم: {referenceNumber}</p>}
            <p>التاريخ: {hijriDate}</p>
            <p>الموافق: {gregorianDate}م</p>
            {subject && <p>شأن الخطاب: {subject}</p>}
            {typeof attachmentsCount === 'number' && attachmentsCount > 0 && <p>المرفقات: {attachmentsCount}</p>}
        </div>
      </header>
    </div>
  );
});