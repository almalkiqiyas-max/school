
import React from 'react';
import { PerformanceEvaluation, Personnel, Settings, PerformanceLevel } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import { PrintFooter } from './PrintFooter';

interface PerformanceEvaluationPrintoutProps {
  evaluation: PerformanceEvaluation;
  personnel: Personnel;
  settings: Settings;
  onClose: () => void;
}

const scoreLabels: { [key: number]: string } = { 5: 'متميز', 4: 'متقدم', 3: 'مرضي', 2: 'يحتاج تطوير', 1: 'غير مرضي' };
const levelColors: Record<PerformanceLevel, string> = {
  [PerformanceLevel.EXCELLENT]: 'bg-green-100 print:bg-green-100',
  [PerformanceLevel.ADVANCED]: 'bg-blue-100 print:bg-blue-100',
  [PerformanceLevel.SATISFACTORY]: 'bg-yellow-100 print:bg-yellow-100',
  [PerformanceLevel.NEEDS_IMPROVEMENT]: 'bg-orange-100 print:bg-orange-100',
  [PerformanceLevel.UNSATISFACTORY]: 'bg-red-100 print:bg-red-100',
};


const PrintSection: React.FC<{ title: string; children: React.ReactNode; noPadding?: boolean }> = ({ title, children, noPadding = false }) => (
    <div className="border border-slate-300 rounded-lg mt-4 text-right break-inside-avoid">
        <h2 className="text-lg font-bold bg-slate-100 print:bg-slate-100 p-3 border-b border-slate-300 rounded-t-lg">
            {title}
        </h2>
        <div className={noPadding ? '' : "p-4 text-base leading-relaxed"}>
            {children}
        </div>
    </div>
);

const PerformanceEvaluationPrintout: React.FC<PerformanceEvaluationPrintoutProps> = ({ evaluation, personnel, settings, onClose }) => {
  const documentTitle = `تقييم_أداء_${personnel.name}_${evaluation.evaluationCycle}`;
  const header = <PrintHeader settings={settings} />;
  const footer = <PrintFooter settings={settings} />;
  
  const template = settings.performanceEvaluationTemplates?.find(t => t.id === evaluation.templateId);

  const content = (
    <main className="space-y-4 text-sm flex-grow p-4">
      <h1 className="text-xl font-bold text-center underline decoration-2 mb-4">نموذج تقييم الأداء الوظيفي</h1>
      
      <PrintSection title="بيانات الموظف والتقييم" noPadding>
          <table className="w-full text-base border-collapse">
            <tbody>
                <tr>
                    <td className="border border-slate-300 p-3 font-semibold bg-slate-50 w-32 align-middle">اسم الموظف:</td>
                    <td className="border border-slate-300 p-3 align-middle">{personnel.name}</td>
                    <td className="border border-slate-300 p-3 font-semibold bg-slate-50 w-32 align-middle">الوظيفة:</td>
                    <td className="border border-slate-300 p-3 align-middle">{personnel.role}</td>
                </tr>
                <tr>
                    <td className="border border-slate-300 p-3 font-semibold bg-slate-50 align-middle">دورة التقييم:</td>
                    <td className="border border-slate-300 p-3 align-middle">{evaluation.evaluationCycle}</td>
                    <td className="border border-slate-300 p-3 font-semibold bg-slate-50 align-middle">تاريخ التقييم:</td>
                    <td className="border border-slate-300 p-3 align-middle">{new Date(evaluation.evaluationDate).toLocaleDateString('ar-EG')}</td>
                </tr>
            </tbody>
          </table>
      </PrintSection>
      
      {template && template.sections.map(section => (
        <PrintSection key={section.id} title={section.title} noPadding>
          <table className="w-full text-xs text-right border-collapse">
            <thead className="bg-slate-100 print:bg-slate-100">
                <tr>
                    <th className="border border-slate-300 p-2 align-middle w-8">م</th>
                    <th className="border border-slate-300 p-2 align-middle">عنصر التقييم</th>
                    <th className="border border-slate-300 p-2 align-middle w-20">الوزن النسبي</th>
                    <th className="border border-slate-300 p-2 align-middle w-24">التقييم (1-5)</th>
                </tr>
            </thead>
            <tbody>
                {section.criteria.map((criterion, index) => (
                    <tr key={criterion.id}>
                        <td className="border border-slate-300 p-2 text-center align-middle">{index + 1}</td>
                        <td className="border border-slate-300 p-2 align-middle font-semibold">{criterion.text}</td>
                        <td className="border border-slate-300 p-2 text-center align-middle">{criterion.weight}%</td>
                        <td className="border border-slate-300 p-2 text-center align-middle font-bold">
                            {evaluation.scores[criterion.id] ? `${evaluation.scores[criterion.id]} (${scoreLabels[evaluation.scores[criterion.id]]})` : '-'}
                        </td>
                    </tr>
                ))}
            </tbody>
          </table>
        </PrintSection>
      ))}

        <PrintSection title="ملخص التقييم العام" noPadding>
             <table className="w-full text-base border-collapse">
                <tbody>
                    <tr>
                        <td className="border border-slate-300 p-3 font-semibold bg-slate-50 w-1/4 align-middle">الدرجة النهائية:</td>
                        <td className="border border-slate-300 p-3 align-middle font-mono font-bold text-lg">{evaluation.finalScore.toFixed(2)}</td>
                    </tr>
                    <tr>
                        <td className="border border-slate-300 p-3 font-semibold bg-slate-50 align-middle">مستوى الأداء:</td>
                        <td className={`border border-slate-300 p-3 align-middle font-bold text-lg ${levelColors[evaluation.performanceLevel]}`}>
                            {evaluation.performanceLevel}
                        </td>
                    </tr>
                </tbody>
             </table>
        </PrintSection>
        
        <PrintSection title="نقاط القوة">
            <p className="whitespace-pre-wrap text-sm">{evaluation.strengths || 'لم تسجل.'}</p>
        </PrintSection>

        <PrintSection title="الجوانب التي تحتاج إلى تحسين">
             <p className="whitespace-pre-wrap text-sm">{evaluation.improvementAreas || 'لم تسجل.'}</p>
        </PrintSection>
        
        <PrintSection title="التوصيات">
             <p className="whitespace-pre-wrap text-sm">{evaluation.recommendations || 'لم تسجل.'}</p>
        </PrintSection>


      <footer className="mt-16 pt-8 text-center break-before-page">
        <div className="flex justify-around items-end">
             <div>
                <p className="font-bold">توقيع الموظف</p>
                <p className="mt-2">{personnel.name}</p>
                <p className="mt-8">.........................</p>
            </div>
            <div>
                <p className="font-bold">يعتمد، مدير/ة المدرسة</p>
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

export default PerformanceEvaluationPrintout;