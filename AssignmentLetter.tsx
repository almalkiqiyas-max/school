import React from 'react';
import { Committee, Personnel, Settings, Team, MemberRole } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';

interface AssignmentLetterProps {
  committeeOrTeam: Committee | Team;
  member: Personnel;
  memberRole: MemberRole;
  settings: Settings;
  onClose: () => void;
}

const SectionBox: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`border border-slate-300 rounded-lg mt-6 text-right break-inside-avoid ${className}`}>
        <h2 className="text-lg font-bold bg-slate-100 print:bg-slate-100 p-3 border-b border-slate-300 rounded-t-lg">
            {title}
        </h2>
        <div className="p-4 text-base leading-relaxed">
            {children}
        </div>
    </div>
);

const AssignmentLetter: React.FC<AssignmentLetterProps> = ({ committeeOrTeam, member, memberRole, settings, onClose }) => {
  const category = settings.committeeCategories.find(c => c.name === committeeOrTeam.category) || settings.teamCategories.find(t => t.name === committeeOrTeam.category);
  
  const decisionText = `بناءً على المهام والمسؤوليات الممنوحة لمديري المدارس في الدليل التنظيمي الإصدار الرابع، والمعتمد بالقرار الوزاري رقم 4300021351 وتاريخ 04 / 01 / 1443 هـ ، وبمقتضاه، فقد تقرر تكليف:`;
  const documentTitle = `تكليف بعضوية - ${member.name}`;

  const header = <PrintHeader settings={settings} referenceNumber={committeeOrTeam.referenceNumber} />;

  const content = (
    <main className="space-y-6 text-lg flex-grow p-8">
      <h1 className="text-2xl font-bold text-center underline decoration-2">خطاب تكليف بعضوية</h1>
      <div className="space-y-6 leading-relaxed">
          <p>الحمد لله رب العالمين، والصلاة والسلام على أشرف الأنبياء والمرسلين، نبينا محمد وعلى آله وصحبه أجمعين، وبعد:</p>
          <p>{decisionText}</p>
      </div>

      <SectionBox title="بيانات التكليف">
          <div className="text-center font-bold text-xl my-2">
            تكليف الأستاذ/ة: {member.name}
          </div>
          <p className="leading-relaxed text-center">
            ليكون ({memberRole}) في "{committeeOrTeam.name}" للعام الدراسي {settings.academicYear}.
          </p>
      </SectionBox>

      <SectionBox title="المهام والواجبات">
        <p className="mb-4">وعليه القيام بالمهام والواجبات الموضحة أدناه:</p>
        <div className="space-y-2 text-base">
          {committeeOrTeam.tasks.map((task, index) => (
            <div key={index} className="flex items-start">
              <span className="font-semibold me-2">{index + 1}.</span>
              <p className="flex-1">{task}</p>
            </div>
          ))}
          <div className="flex items-start">
            <span className="font-semibold me-2">{committeeOrTeam.tasks.length + 1}.</span>
            <p className="flex-1">القيام بما يسند إليه من أعمال أخرى في مجال اختصاص اللجنة/الفريق.</p>
          </div>
        </div>
      </SectionBox>
       
      <p className="leading-relaxed font-semibold pt-4">
        يُعمل بهذا التكليف من تاريخ صدوره، وعلى المكلف القيام بالمهام الموكلة إليه على أكمل وجه.
      </p>
       <p className="text-center font-bold">والله الموفق،،،</p>

      <footer className="mt-20 pt-8 text-center">
          <div className="flex justify-around items-end">
              <div>
                  <p className="font-bold">مدير المدرسة</p>
                  <p className="mt-8">.........................</p>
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
    />
  );
};

export default AssignmentLetter;