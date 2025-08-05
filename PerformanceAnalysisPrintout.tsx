import React from 'react';
import { Personnel, Settings } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import { PrintFooter } from './PrintFooter';

// Re-using the AnalysisResult interface from PerformanceAnalysisModal
interface AnalysisResult {
    performanceTrend: string;
    strengths: string[];
    weaknesses: string[];
    finalRecommendation: string;
    recommendationReasoning: string;
}

interface PerformanceAnalysisPrintoutProps {
  personnel: Personnel;
  analysisResult: AnalysisResult;
  settings: Settings;
  onClose: () => void;
}

const PrintSection: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`border border-slate-300 rounded-lg mt-6 text-right break-inside-avoid ${className}`}>
        <h2 className="text-lg font-bold bg-slate-100 print:bg-slate-100 p-3 border-b border-slate-300 rounded-t-lg">
            {title}
        </h2>
        <div className="p-4 text-base leading-relaxed">
            {children}
        </div>
    </div>
);

const PerformanceAnalysisPrintout: React.FC<PerformanceAnalysisPrintoutProps> = ({ personnel, analysisResult, settings, onClose }) => {
  const documentTitle = `تحليل_أداء_وتوصية_${personnel.name}`;
  const header = <PrintHeader settings={settings} />;
  const footer = <PrintFooter settings={settings} />;

  const content = (
    <main className="space-y-6 text-lg flex-grow p-8">
        <h1 className="text-2xl font-bold text-center underline decoration-2">تقرير تحليل الأداء والتوصية الإدارية</h1>
        
        <PrintSection title="بيانات الموظف">
             <table className="w-full text-base" style={{ borderSpacing: '0 0.75rem', borderCollapse: 'separate' }}>
                <tbody>
                    <tr className="align-top">
                        <td className="w-1/2 pr-2"><p className="text-xs text-gray-500 font-semibold">الاسم:</p><p className="text-base text-gray-800">{personnel.name}</p></td>
                        <td className="w-1/2 pl-2"><p className="text-xs text-gray-500 font-semibold">الوظيفة:</p><p className="text-base text-gray-800">{personnel.role}</p></td>
                    </tr>
                </tbody>
            </table>
        </PrintSection>

        <PrintSection title="تحليل اتجاه الأداء">
            <p className="italic">{analysisResult.performanceTrend}</p>
        </PrintSection>

        <div className="grid grid-cols-2 gap-6 break-inside-avoid">
            <div className="border border-green-300 rounded-lg">
                <h2 className="text-lg font-bold bg-green-100 p-3 border-b border-green-300 rounded-t-lg text-green-800">نقاط القوة</h2>
                <div className="p-4">
                    <ul className="list-disc list-inside text-base space-y-2">
                        {analysisResult.strengths.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
            </div>
            <div className="border border-red-300 rounded-lg">
                 <h2 className="text-lg font-bold bg-red-100 p-3 border-b border-red-300 rounded-t-lg text-red-800">نقاط الضعف</h2>
                 <div className="p-4">
                    <ul className="list-disc list-inside text-base space-y-2">
                        {analysisResult.weaknesses.map((item, i) => <li key={i}>{item}</li>)}
                    </ul>
                </div>
            </div>
        </div>

        <PrintSection title="التوصية الإدارية النهائية">
            <p className="font-bold text-xl text-primary-800 text-center my-4">{analysisResult.finalRecommendation}</p>
            <p className="text-center text-slate-600">{analysisResult.recommendationReasoning}</p>
        </PrintSection>

        <footer className="mt-20 pt-8 text-center">
            <div className="flex justify-around items-end">
                <div className="w-1/2">
                    <p className="font-bold">مدير المدرسة</p>
                    <p className="mt-2">{settings.principalName || '.........................'}</p>
                    <p className="mt-8">التوقيع: .........................</p>
                </div>
                <div className="w-28 h-28 border-2 border-dashed border-gray-400 flex items-center justify-center text-gray-500">
                  <p className="text-sm">ختم المدرسة</p>
                </div>
            </div>
        </footer>
    </main>
  );

  return (
    <PrintLayout
      onClose={onClose}
      documentTitle={documentTitle}
      header={header}
      content={content}
      footer={footer}
    />
  );
};

export default PerformanceAnalysisPrintout;