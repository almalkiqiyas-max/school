import React from 'react';
import { OperationalPlan, Settings } from '../types';
import { PrintHeader } from './PrintHeader';
import PrintLayout from './PrintLayout';
import { PrintFooter } from './PrintFooter';

interface OperationalPlanPrintoutProps {
  plan: OperationalPlan;
  settings: Settings;
  onClose: () => void;
}

const PrintSection: React.FC<{ title: string; children: React.ReactNode; className?: string, noPadding?: boolean }> = ({ title, children, className = '', noPadding = false }) => (
    <div className={`border border-slate-300 rounded-lg mt-6 text-right break-inside-avoid ${className}`}>
        <h2 className="text-lg font-bold bg-slate-100 print:bg-slate-100 p-3 border-b border-slate-300 rounded-t-lg">
            {title}
        </h2>
        <div className={noPadding ? '' : "p-4 text-base leading-relaxed"}>
            {children}
        </div>
    </div>
);


const OperationalPlanPrintout: React.FC<OperationalPlanPrintoutProps> = ({ plan, settings, onClose }) => {
    const documentTitle = `الخطة التشغيلية - ${settings.schoolName} - ${settings.academicYear}`;
    const header = <PrintHeader settings={settings} />;
    const footer = <PrintFooter settings={settings} />;
    const objectivesMap = new Map(plan.objectives.map(obj => [obj.id, obj.text]));

    const content = (
        <main className="space-y-6 text-lg flex-grow p-8">
            <h1 className="text-2xl font-bold text-center underline decoration-2">الخطة التشغيلية للمدرسة</h1>
            <p className="text-xl font-semibold text-center text-slate-600">للعام الدراسي {settings.academicYear}</p>
            
            <PrintSection title="الرؤية">
                <p className="italic">"{plan.vision}"</p>
            </PrintSection>

            <PrintSection title="الرسالة">
                 <p className="italic">"{plan.mission}"</p>
            </PrintSection>
            
            <PrintSection title="تحليل (SWOT)" noPadding>
                <div className="grid grid-cols-2">
                    <div className="border-b border-l border-slate-300 p-4">
                        <h3 className="font-bold text-green-700 mb-2">نقاط القوة</h3>
                        <ul className="list-disc list-inside text-sm space-y-1">
                            {(plan.swot.strengths || []).map(item => item.text && <li key={item.id}>{item.text}</li>)}
                        </ul>
                    </div>
                     <div className="border-b border-slate-300 p-4">
                        <h3 className="font-bold text-red-700 mb-2">نقاط الضعف</h3>
                        <ul className="list-disc list-inside text-sm space-y-1">
                            {(plan.swot.weaknesses || []).map(item => item.text && <li key={item.id}>{item.text}</li>)}
                        </ul>
                    </div>
                     <div className="border-l border-slate-300 p-4">
                        <h3 className="font-bold text-blue-700 mb-2">الفرص</h3>
                        <ul className="list-disc list-inside text-sm space-y-1">
                            {(plan.swot.opportunities || []).map(item => item.text && <li key={item.id}>{item.text}</li>)}
                        </ul>
                    </div>
                    <div className="p-4">
                        <h3 className="font-bold text-amber-700 mb-2">التهديدات</h3>
                        <ul className="list-disc list-inside text-sm space-y-1">
                           {(plan.swot.threats || []).map(item => item.text && <li key={item.id}>{item.text}</li>)}
                        </ul>
                    </div>
                </div>
            </PrintSection>

            <PrintSection title="الأهداف التشغيلية">
                <ul className="list-decimal list-inside text-base space-y-2">
                    {(plan.objectives || []).map(obj => obj.text && <li key={obj.id}>{obj.text}</li>)}
                </ul>
            </PrintSection>
            
             <PrintSection title="المبادرات والبرامج">
                <div className="space-y-6">
                    {(plan.initiatives || []).map((initiative, index) => (
                        <div key={initiative.id} className="break-inside-avoid border border-slate-200 p-4 rounded-lg">
                            <h3 className="text-lg font-bold text-primary-700 mb-2">{index + 1}. {initiative.name}</h3>
                            <p className="text-sm text-slate-600 mb-3">{initiative.description}</p>
                            <table className="w-full text-xs text-right border-collapse">
                               <tbody>
                                    <tr>
                                        <td className="font-semibold bg-slate-50 p-2 border border-slate-200 w-1/4">الأهداف المرتبطة</td>
                                        <td className="p-2 border border-slate-200">
                                             <ul className="list-disc list-inside">
                                                {initiative.objectiveIds.map(id => <li key={id}>{objectivesMap.get(id) || 'هدف غير معروف'}</li>)}
                                            </ul>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="font-semibold bg-slate-50 p-2 border border-slate-200">الجهة المسؤولة</td>
                                        <td className="p-2 border border-slate-200">{initiative.responsible}</td>
                                    </tr>
                                     <tr>
                                        <td className="font-semibold bg-slate-50 p-2 border border-slate-200">الجدول الزمني</td>
                                        <td className="p-2 border border-slate-200">
                                            من {initiative.startDate ? new Date(initiative.startDate).toLocaleDateString('ar-EG') : '-'} إلى {initiative.endDate ? new Date(initiative.endDate).toLocaleDateString('ar-EG') : '-'}
                                        </td>
                                    </tr>
                                    <tr>
                                        <td className="font-semibold bg-slate-50 p-2 border border-slate-200">الميزانية</td>
                                        <td className="p-2 border border-slate-200">{initiative.budget.toLocaleString('ar-SA')} ريال سعودي</td>
                                    </tr>
                               </tbody>
                            </table>
                            {initiative.kpis && initiative.kpis.length > 0 && (
                                <div className="mt-3">
                                    <h4 className="font-semibold text-sm mb-1">مؤشرات الأداء:</h4>
                                    <table className="w-full text-xs text-right border-collapse border border-slate-300">
                                        <thead className="bg-slate-100">
                                            <tr>
                                                <th className="p-2 border border-slate-300">المؤشر</th>
                                                <th className="p-2 border border-slate-300 w-1/4">المستهدف</th>
                                                <th className="p-2 border border-slate-300 w-1/4">القيمة الحالية</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {initiative.kpis.map(kpi => (
                                                <tr key={kpi.id}>
                                                    <td className="p-2 border border-slate-300">{kpi.text}</td>
                                                    <td className="p-2 border border-slate-300">{kpi.target}</td>
                                                    <td className="p-2 border border-slate-300">{kpi.currentValue}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
             </PrintSection>

            <PrintSection title="أدوات المتابعة والتحسين">
                <div className="whitespace-pre-wrap text-sm">{plan.monitoringTools}</div>
                <div className="whitespace-pre-wrap text-sm mt-4 pt-4 border-t">{plan.improvementTools}</div>
            </PrintSection>

             <footer className="mt-20 pt-8 text-center break-before-page">
                <div className="flex justify-around items-end">
                    <div className="w-1/2">
                        <p className="font-bold">معد الخطة</p>
                        <p className="mt-2">.........................</p>
                        <p className="mt-8">التوقيع: .........................</p>
                    </div>
                    <div className="w-1/2">
                        <p className="font-bold">يعتمد، مدير/ة المدرسة</p>
                        <p className="mt-2">{settings.principalName || '.........................'}</p>
                        <p className="mt-8">التوقيع: .........................</p>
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

export default OperationalPlanPrintout;