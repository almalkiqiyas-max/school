import React from 'react';
import { MeetingMinute, Committee, Team, Personnel, Settings } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import { PrintFooter } from './PrintFooter';

interface MeetingMinutePrintoutProps {
  minute: MeetingMinute;
  committeeOrTeam: Committee | Team;
  personnelList: Personnel[];
  settings: Settings;
  onClose: () => void;
}

const PrintSection: React.FC<{ title: string; children: React.ReactNode; noPadding?: boolean }> = ({ title, children, noPadding = false }) => (
    <div className="border border-slate-300 rounded-lg mt-4 text-right break-inside-avoid">
        <h2 className="text-lg font-bold bg-slate-100 print:bg-slate-100 p-3 border-b border-slate-300 rounded-t-lg">
            {title}
        </h2>
        <div className={noPadding ? '' : 'p-4'}>
            {children}
        </div>
    </div>
);


const MeetingMinutePrintout: React.FC<MeetingMinutePrintoutProps> = ({ minute, committeeOrTeam, personnelList, settings, onClose }) => {
  const documentTitle = `محضر اجتماع - ${minute.title}`;
  const header = <PrintHeader settings={settings} />;
  const footer = <PrintFooter settings={settings} />;

  const getMemberById = (id: string) => personnelList.find(p => p.id === id);
  const getMemberRole = (id: string) => {
    const member = committeeOrTeam.members.find(m => m.personnelId === id);
    return member ? member.role : 'عضو';
  };
  
  const attendeesData = minute.attendees.map(id => ({
      ...getMemberById(id)!,
      role: getMemberRole(id)
  })).filter(Boolean);

  const getStartTime = () => {
      if (!minute.time) return '';
      const [hours, minutes] = minute.time.split(':');
      const date = new Date();
      date.setHours(parseInt(hours, 10), parseInt(minutes, 10));
      return date.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit', hour12: true });
  }

  const getEndTime = () => {
    if (!minute.time || !minute.duration) return '';
    const [hours, minutes] = minute.time.split(':').map(Number);
    const durationHours = parseFloat(minute.duration);
    
    const startDate = new Date();
    startDate.setHours(hours, minutes);
    
    const endDate = new Date(startDate.getTime() + durationHours * 60 * 60 * 1000);
    return endDate.toLocaleTimeString('ar-EG', { hour: 'numeric', minute: '2-digit', hour12: true });
  }

  const content = (
    <main className="space-y-4 text-sm flex-grow p-4">
      <h1 className="text-xl font-bold text-center underline decoration-2 mb-4">محضر اجتماع {committeeOrTeam.name}</h1>
      
      <PrintSection title="تفاصيل الاجتماع" noPadding>
          <table className="w-full text-base border-collapse">
            <tbody>
                <tr>
                    <td className="border border-slate-300 p-3 font-semibold bg-slate-50 w-32 align-middle">عنوان الاجتماع:</td>
                    <td className="border border-slate-300 p-3 align-middle">{minute.title}</td>
                    <td className="border border-slate-300 p-3 font-semibold bg-slate-50 w-32 align-middle">رقم الاجتماع:</td>
                    <td className="border border-slate-300 p-3 align-middle">{minute.meetingNumber}</td>
                </tr>
                <tr>
                    <td className="border border-slate-300 p-3 font-semibold bg-slate-50 align-middle">تاريخ الاجتماع:</td>
                    <td className="border border-slate-300 p-3 align-middle">{new Date(minute.date).toLocaleDateString('ar-EG-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric', calendar: 'islamic-umalqura' })}</td>
                    <td className="border border-slate-300 p-3 font-semibold bg-slate-50 align-middle">مقر الاجتماع:</td>
                    <td className="border border-slate-300 p-3 align-middle">{minute.location}</td>
                </tr>
                <tr>
                    <td className="border border-slate-300 p-3 font-semibold bg-slate-50 align-middle">وقت البدء:</td>
                    <td className="border border-slate-300 p-3 align-middle">{getStartTime()}</td>
                    <td className="border border-slate-300 p-3 font-semibold bg-slate-50 align-middle">وقت الانتهاء:</td>
                    <td className="border border-slate-300 p-3 align-middle">{getEndTime()}</td>
                </tr>
            </tbody>
          </table>
      </PrintSection>
      
      {minute.agenda.length > 0 && (
          <PrintSection title="جدول أعمال الاجتماع">
            <div className="space-y-1 text-base">
                {minute.agenda.map((item, i) => (
                    <div key={i} className="flex items-start">
                        <span className="font-semibold me-2">{i + 1}.</span>
                        <p className="flex-1">{item}</p>
                    </div>
                ))}
            </div>
          </PrintSection>
      )}
      
       {minute.recommendations.length > 0 && (
          <PrintSection title="التوصيات والقرارات" noPadding>
            <table className="w-full text-sm text-right border-collapse">
                <thead className="bg-slate-100 print:bg-slate-100">
                    <tr>
                        <th className="border border-slate-300 p-3 w-8 align-middle">م</th>
                        <th className="border border-slate-300 p-3 align-middle">التوصية</th>
                        <th className="border border-slate-300 p-3 w-32 align-middle">جهة التنفيذ</th>
                        <th className="border border-slate-300 p-3 w-32 align-middle">مدة التنفيذ</th>
                    </tr>
                </thead>
                <tbody>
                    {minute.recommendations.map((rec, index) => (
                        <tr key={rec.id}>
                            <td className="border border-slate-300 p-3 text-center align-middle">{index + 1}</td>
                            <td className="border border-slate-300 p-3 align-middle">{rec.text}</td>
                            <td className="border border-slate-300 p-3 align-middle">{rec.responsibleParty}</td>
                            <td className="border border-slate-300 p-3 align-middle">{rec.executionDuration}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </PrintSection>
      )}
      
      <PrintSection title="قائمة الحضور" noPadding>
        <table className="w-full text-sm text-right border-collapse">
            <thead className="bg-slate-100 print:bg-slate-100">
                <tr>
                    <th className="border border-slate-300 p-3 w-8 align-middle">م</th>
                    <th className="border border-slate-300 p-3 align-middle">الاسم</th>
                    <th className="border border-slate-300 p-3 w-32 align-middle">التصنيف</th>
                    <th className="border border-slate-300 p-3 w-48 align-middle">التوقيع</th>
                </tr>
            </thead>
            <tbody>
                {attendeesData.map((att, index) => (
                    <tr key={att.id}>
                        <td className="border border-slate-300 p-3 text-center align-middle">{index + 1}</td>
                        <td className="border border-slate-300 p-3 align-middle font-semibold">{att.name}</td>
                        <td className="border border-slate-300 p-3 align-middle">{att.role}</td>
                        <td className="border border-slate-300 p-3 align-middle"></td>
                    </tr>
                ))}
            </tbody>
        </table>
      </PrintSection>

      <footer className="mt-16 pt-8 text-center">
        <div className="flex justify-around items-end">
            <div className="w-1/2">
                <p className="font-bold">مقرر {committeeOrTeam.name}</p>
                 <p className="mt-8">.........................</p>
            </div>
            <div className="w-1/2">
                <p className="font-bold">يعتمد، رئيس {committeeOrTeam.name}</p>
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

export default MeetingMinutePrintout;