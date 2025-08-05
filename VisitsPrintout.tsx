import React from 'react';
import { Visit, Personnel, Settings } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import { PrintFooter } from './PrintFooter';

interface VisitsPrintoutProps {
  visits: Visit[];
  personnelMap: Map<string, Personnel>;
  settings: Settings;
  onClose: () => void;
}

const VisitsPrintout: React.FC<VisitsPrintoutProps> = ({ visits, personnelMap, settings, onClose }) => {
  const documentTitle = `خطة الزيارات الصفية - ${settings.academicYear}`;
  const header = <PrintHeader settings={settings} />;
  const footer = <PrintFooter settings={settings} />;

  const content = (
    <main className="space-y-4 text-sm flex-grow p-4">
      <h1 className="text-xl font-bold text-center underline decoration-2 mb-4">خطة الزيارات الصفية للعام الدراسي {settings.academicYear}</h1>
      <table className="w-full text-xs text-right border-collapse border border-slate-400">
        <thead className="bg-slate-100 print:bg-slate-100">
          <tr>
            <th className="border border-slate-300 p-3 align-middle">م</th>
            <th className="border border-slate-300 p-3 align-middle">اسم المعلم</th>
            <th className="border border-slate-300 p-3 align-middle">التخصص</th>
            <th className="border border-slate-300 p-3 align-middle">اليوم والتاريخ</th>
            <th className="border border-slate-300 p-3 align-middle">المادة/الصف/الحصة</th>
            <th className="border border-slate-300 p-3 align-middle">حالة التنفيذ</th>
            <th className="border border-slate-300 p-3 align-middle">تحتاج متابعة</th>
            <th className="border border-slate-300 p-3 align-middle">ملاحظات</th>
          </tr>
        </thead>
        <tbody>
          {visits.map((visit, index) => {
            const teacher = personnelMap.get(visit.teacherId);
            return (
              <tr key={visit.id}>
                <td className="border border-slate-300 p-3 text-center align-middle">{index + 1}</td>
                <td className="border border-slate-300 p-3 align-middle">{teacher?.name || 'غير معروف'}</td>
                <td className="border border-slate-300 p-3 align-middle">{teacher?.specialization || '-'}</td>
                <td className="border border-slate-300 p-3 whitespace-nowrap align-middle">{visit.visitDay}, {new Date(visit.visitDate).toLocaleDateString('ar-EG')}</td>
                <td className="border border-slate-300 p-3 align-middle">
                    {visit.subject || '-'}<br/>
                    {visit.grade || '-'}<br/>
                    {visit.period || '-'}
                </td>
                <td className="border border-slate-300 p-3 text-center align-middle">{visit.executionStatus}</td>
                <td className="border border-slate-300 p-3 text-center align-middle">{visit.needsFollowUp ? 'نعم' : 'لا'}</td>
                <td className="border border-slate-300 p-3 align-middle" style={{ minWidth: '150px' }}>{visit.notes || '-'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <footer className="mt-20 pt-8 text-center">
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

export default VisitsPrintout;