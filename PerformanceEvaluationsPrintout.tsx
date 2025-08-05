import React from 'react';
import { PerformanceEvaluation, Personnel, Settings, PerformanceLevel } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import { PrintFooter } from './PrintFooter';

interface PerformanceEvaluationsPrintoutProps {
  evaluations: PerformanceEvaluation[];
  personnelMap: Map<string, Personnel>;
  settings: Settings;
  onClose: () => void;
}

const levelColors: Record<PerformanceLevel, string> = {
  [PerformanceLevel.EXCELLENT]: 'bg-green-100 print:bg-green-100',
  [PerformanceLevel.ADVANCED]: 'bg-blue-100 print:bg-blue-100',
  [PerformanceLevel.SATISFACTORY]: 'bg-yellow-100 print:bg-yellow-100',
  [PerformanceLevel.NEEDS_IMPROVEMENT]: 'bg-orange-100 print:bg-orange-100',
  [PerformanceLevel.UNSATISFACTORY]: 'bg-red-100 print:bg-red-100',
};


const PerformanceEvaluationsPrintout: React.FC<PerformanceEvaluationsPrintoutProps> = ({ evaluations, personnelMap, settings, onClose }) => {
  const documentTitle = `سجل التقييمات الوظيفية - ${settings.academicYear}`;
  const header = <PrintHeader settings={settings} />;
  const footer = <PrintFooter settings={settings} />;

  const content = (
    <main className="space-y-4 text-sm flex-grow p-4">
      <h1 className="text-xl font-bold text-center underline decoration-2 mb-4">سجل التقييمات الوظيفية للعام الدراسي {settings.academicYear}</h1>
      <table className="w-full text-xs text-right border-collapse border border-slate-400">
        <thead className="bg-slate-100 print:bg-slate-100">
          <tr>
            <th className="border border-slate-300 p-3 align-middle">م</th>
            <th className="border border-slate-300 p-3 align-middle">اسم المنسوب</th>
            <th className="border border-slate-300 p-3 align-middle">الوظيفة</th>
            <th className="border border-slate-300 p-3 align-middle">دورة التقييم</th>
            <th className="border border-slate-300 p-3 align-middle">تاريخ التقييم</th>
            <th className="border border-slate-300 p-3 align-middle">الدرجة النهائية</th>
            <th className="border border-slate-300 p-3 align-middle">مستوى الأداء</th>
          </tr>
        </thead>
        <tbody>
          {evaluations.map((evaluation, index) => {
            const person = personnelMap.get(evaluation.personnelId);
            return (
              <tr key={evaluation.id}>
                <td className="border border-slate-300 p-3 text-center align-middle">{index + 1}</td>
                <td className="border border-slate-300 p-3 align-middle font-semibold">{person?.name || 'غير معروف'}</td>
                <td className="border border-slate-300 p-3 align-middle">{person?.role || '-'}</td>
                <td className="border border-slate-300 p-3 align-middle">{evaluation.evaluationCycle}</td>
                <td className="border border-slate-300 p-3 align-middle">{new Date(evaluation.evaluationDate).toLocaleDateString('ar-EG')}</td>
                <td className="border border-slate-300 p-3 text-center align-middle font-mono font-bold">{evaluation.finalScore.toFixed(2)}</td>
                <td className={`border border-slate-300 p-3 text-center align-middle font-bold ${levelColors[evaluation.performanceLevel]}`}>
                    {evaluation.performanceLevel}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <footer className="mt-20 pt-8 text-center break-before-page">
        <div className="flex justify-around items-end">
            <div>
                <p className="font-bold">المعد</p>
                <p className="mt-8">.........................</p>
            </div>
            <div>
                <p className="font-bold">يعتمد، مدير المدرسة</p>
                <p className="mt-2">{settings.principalName || '.........................'}</p>
                <p className="mt-8">.........................</p>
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

export default PerformanceEvaluationsPrintout;