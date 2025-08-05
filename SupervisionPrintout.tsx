

import React from 'react';
import { SupervisionRecord, Settings, Personnel, SupervisionStatus } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import { PrintFooter } from './PrintFooter';

interface SupervisionPrintoutProps {
  record: SupervisionRecord;
  settings: Settings;
  personnelList: Personnel[];
  onClose: () => void;
}

const SupervisionPrintout: React.FC<SupervisionPrintoutProps> = ({ record, settings, personnelList, onClose }) => {
  const documentTitle = `بيان_إشراف_يوم_${record.date}`;
  const header = <PrintHeader settings={settings} />;
  const footer = <PrintFooter settings={settings} />;
  const personnelMap = new Map(personnelList.map(p => [p.id, p]));

  const content = (
    <main className="space-y-4 text-sm flex-grow p-4">
      <h1 className="text-xl font-bold text-center underline decoration-2 mb-4">
        بيان الإشراف اليومي ليوم {record.day} الموافق {new Date(record.date).toLocaleDateString('ar-EG')}
      </h1>
      <p className="text-center font-semibold">{record.academicWeek} - {record.semester}{record.breakTime && ` - ${record.breakTime}`}</p>
      
      <table className="w-full text-xs text-center border-collapse border border-slate-400 mt-6">
        <thead className="bg-slate-100 print:bg-slate-100">
          <tr>
            <th className="border border-slate-300 p-3 w-8 align-middle">م</th>
            <th className="border border-slate-300 p-3 align-middle">اسم المشرف</th>
            <th className="border border-slate-300 p-3 align-middle">التوزيع</th>
            <th className="border border-slate-300 p-3 w-24 align-middle">الحالة</th>
            <th className="border border-slate-300 p-3 align-middle">المشرف البديل</th>
            <th className="border border-slate-300 p-3 w-40 align-middle">التوقيع</th>
          </tr>
        </thead>
        <tbody>
          {record.supervisors.map((supervisor, index) => {
            const person = personnelMap.get(supervisor.personnelId);
            const substitute = supervisor.substituteId ? personnelMap.get(supervisor.substituteId) : null;
            return (
              <tr key={supervisor.id}>
                <td className="border border-slate-300 p-2 align-middle">{index + 1}</td>
                <td className="border border-slate-300 p-2 text-right align-middle font-semibold">{person?.name || 'غير معروف'}</td>
                <td className="border border-slate-300 p-2 align-middle">{supervisor.roleDistribution || '-'}</td>
                <td className={`border border-slate-300 p-2 align-middle font-bold ${supervisor.status === SupervisionStatus.ABSENT ? 'text-red-600' : 'text-green-600'}`}>{supervisor.status}</td>
                <td className="border border-slate-300 p-2 align-middle">{substitute?.name || (supervisor.status === SupervisionStatus.ABSENT ? 'لا يوجد' : '-')}</td>
                <td className="border border-slate-300 p-2 align-middle"></td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {record.morningBroadcast?.supervisorId && (
        <>
            <h2 className="text-base font-bold text-center mt-6">
                إشراف الإذاعة الصباحية
            </h2>
            <table className="w-full text-xs text-center border-collapse border border-slate-400 mt-2">
                <thead className="bg-slate-100 print:bg-slate-100">
                    <tr>
                        <th className="border border-slate-300 p-3 align-middle">اسم المشرف</th>
                        <th className="border border-slate-300 p-3 align-middle">موضوع الإذاعة</th>
                        <th className="border border-slate-300 p-3 w-24 align-middle">الحالة</th>
                        <th className="border border-slate-300 p-3 align-middle">المشرف البديل</th>
                        <th className="border border-slate-300 p-3 w-40 align-middle">التوقيع</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td className="border border-slate-300 p-2 align-middle font-semibold text-right">
                            {personnelMap.get(record.morningBroadcast.supervisorId)?.name || 'غير محدد'}
                        </td>
                        <td className="border border-slate-300 p-2 align-middle">
                            {record.morningBroadcast.topic || '-'}
                        </td>
                        <td className={`border border-slate-300 p-2 align-middle font-bold ${record.morningBroadcast.status === SupervisionStatus.ABSENT ? 'text-red-600' : 'text-green-600'}`}>
                            {record.morningBroadcast.status}
                        </td>
                        <td className="border border-slate-300 p-2 align-middle">
                            {record.morningBroadcast.substituteId ? personnelMap.get(record.morningBroadcast.substituteId)?.name : (record.morningBroadcast.status === SupervisionStatus.ABSENT ? 'لا يوجد' : '-')}
                        </td>
                        <td className="border border-slate-300 p-2 align-middle"></td>
                    </tr>
                </tbody>
            </table>
        </>
      )}

      {record.notes && (
         <div className="border border-slate-300 rounded-lg mt-6 text-right break-inside-avoid">
            <h2 className="text-base font-bold bg-slate-100 print:bg-slate-100 p-2 border-b border-slate-300 rounded-t-lg">
                ملاحظات
            </h2>
            <div className="p-3 text-sm whitespace-pre-wrap">
                {record.notes}
            </div>
        </div>
      )}

      <footer className="mt-20 pt-8 text-center break-before-page">
        <div className="flex justify-around items-end">
            <div>
                <p className="font-bold">معد البيان</p>
                <p className="mt-2">{record.creatorName}</p>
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

export default SupervisionPrintout;