import React, { useState, useRef, ReactNode } from 'react';
import { DownloadIcon } from './icons/DownloadIcon';
import { CloseIcon } from './icons/CloseIcon';
import { usePdfGenerator } from '../hooks/usePdfGenerator';
import { PortraitIcon } from './icons/PortraitIcon';
import { LandscapeIcon } from './icons/LandscapeIcon';

interface PrintLayoutProps {
  onClose: () => void;
  documentTitle: string;
  header: ReactNode;
  content: ReactNode;
  footer?: ReactNode;
}

const PrintLayout: React.FC<PrintLayoutProps> = ({
  onClose,
  documentTitle,
  header,
  content,
  footer,
}) => {
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('landscape');
  const { isProcessing, generateSinglePagePdf } = usePdfGenerator();
  const printableRef = useRef<HTMLDivElement>(null);

  const handleDownload = () => {
    if (printableRef.current) {
      generateSinglePagePdf(printableRef.current, orientation, `${documentTitle}.pdf`);
    }
  };

  const pageDimensions = {
    portrait: { width: '210mm', minHeight: '297mm' },
    landscape: { width: '297mm', minHeight: '210mm' },
  };

  return (
    <>
      <div className="max-h-[85vh] overflow-y-auto bg-gray-200 p-4 printable-page-container">
        <div
          ref={printableRef}
          className="printable-area printable-page bg-white text-black font-['Cairo'] shadow-lg mx-auto"
          style={{
            width: pageDimensions[orientation].width,
            minHeight: pageDimensions[orientation].minHeight,
            direction: 'rtl',
          }}
        >
          <div className="flex flex-col min-h-full">
            <div>{header}</div>
            <div className="flex-grow">{content}</div>
            {footer && <div>{footer}</div>}
          </div>
        </div>
      </div>
      <div className="no-print mt-4 flex justify-between items-center">
        <div className="flex items-center space-x-1 rtl:space-x-reverse bg-slate-100 p-1 rounded-lg">
           <button 
                onClick={() => setOrientation('portrait')} 
                className={`p-2 rounded-md transition-colors ${orientation === 'portrait' ? 'bg-white shadow-sm text-primary-700' : 'text-slate-500 hover:bg-slate-200'}`}
                title="اتجاه عامودي"
            >
                <PortraitIcon className="w-5 h-5" />
            </button>
             <button 
                onClick={() => setOrientation('landscape')} 
                className={`p-2 rounded-md transition-colors ${orientation === 'landscape' ? 'bg-white shadow-sm text-primary-700' : 'text-slate-500 hover:bg-slate-200'}`}
                title="اتجاه أفقي"
            >
                <LandscapeIcon className="w-5 h-5" />
            </button>
        </div>
        <div className="flex space-x-3 rtl:space-x-reverse">
          <button onClick={onClose} className="btn btn-secondary">
            <CloseIcon className="w-5 h-5 me-2" />
            <span>إغلاق</span>
          </button>
          <button onClick={handleDownload} className="btn btn-primary" disabled={isProcessing}>
            {isProcessing ? (
              <span className="animate-pulse">جارٍ إنشاء الملف...</span>
            ) : (
              <>
                <DownloadIcon className="w-5 h-5 me-2" />
                <span>تنزيل PDF</span>
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
};

export default PrintLayout;