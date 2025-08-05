import React from 'react';
import { Committee, Personnel, Settings, Team, MemberRole } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import { PrintFooter } from './PrintFooter';

interface CollectiveAssignmentLetterProps {
  committeeOrTeam: Committee | Team;
  members: (Personnel & { committeeRole: MemberRole } | Personnel & { teamRole: MemberRole })[];
  settings: Settings;
  onClose: () => void;
}

const SectionBox: React.FC<{ title: string; children: React.ReactNode; className?: string, noPadding?: boolean }> = ({ title, children, className = '', noPadding = false }) => (
    <div className={`border border-slate-300 rounded-lg mt-6 text-right break-inside-avoid ${className}`}>
        <h2 className="text-lg font-bold bg-slate-100 print:bg-slate-100 p-3 border-b border-slate-300 rounded-t-lg">
            {title}
        </h2>
        <div className={noPadding ? '' : "p-4 text-base leading-relaxed"}>
            {children}
        </div>
    </div>
);

const CollectiveAssignmentLetter: React.FC<CollectiveAssignmentLetterProps> = ({ committeeOrTeam, members, settings, onClose }) => {
  const isCommittee = settings.committeeCategories.some(c => c.name === committeeOrTeam.category);
  const typeName = isCommittee ? 'اللجنة' : 'الفريق';

  const getMemberRoleText = (member: (Personnel & { committeeRole: MemberRole } | Personnel & { teamRole: MemberRole })) => {
      if ('committeeRole' in member) return member.committeeRole;
      if ('teamRole' in member) return member.teamRole;
      return 'عضو';
  }
  
  const category = isCommittee
    ? settings.committeeCategories.find(c => c.name === committeeOrTeam.category)
    : settings.teamCategories.find(t => t.name === committeeOrTeam.category);
  
  const decisionText = category?.decisionText || `بناءً على الصلاحيات الممنوحة لمديري المدارس، ومقتضيات المصلحة التعليمية، فقد تقرر تشكيل "${committeeOrTeam.name}" للعام الدراسي ${settings.academicYear} على النحو التالي:`;

  const documentTitle = `قرار تشكيل - ${committeeOrTeam.name}`;

  const header = <PrintHeader settings={settings} referenceNumber={committeeOrTeam.referenceNumber} />;
  const footer = <PrintFooter settings={settings} />;

  const content = (
    <main className="space-y-6 text-lg flex-grow p-8">
      <h1 className="text-2xl font-bold text-center underline decoration-2">قرار تشكيل {typeName}</h1>
      <div className="space-y-6 leading-relaxed whitespace-pre-wrap">
          <p>{decisionText}</p>
      </div>

      <SectionBox title={`أعضاء ${typeName}`} noPadding>
          <table className="w-full text-sm text-center border-collapse">
             <thead className="bg-slate-100 print:bg-slate-100">
                <tr>
                    <th className="border border-slate-300 p-3 w-8 align-middle">م</th>
                    <th className="border border-slate-300 p-3 align-middle">الاسم</th>
                    <th className="border border-slate-300 p-3 align-middle">الوظيفة الأساسية</th>
                    <th className="border border-slate-300 p-3 align-middle">التصنيف في {typeName}</th>
                    <th className="border border-slate-300 p-3 align-middle w-48">التوقيع بالعلم</th>
                </tr>
            </thead>
            <tbody>
                {members.map((member, index) => (
                    <tr key={member.id}>
                        <td className="border border-slate-300 p-2 align-middle">{index + 1}</td>
                        <td className="border border-slate-300 p-2 align-middle text-right">{member.name}</td>
                        <td className="border border-slate-300 p-2 align-middle">{member.role}</td>
                        <td className="border border-slate-300 p-2 align-middle font-semibold">
                            {getMemberRoleText(member)}
                        </td>
                        <td className="border border-slate-300 p-2 align-middle"></td>
                    </tr>
                ))}
            </tbody>
          </table>
      </SectionBox>

      <SectionBox title={`مهام وواجبات ${typeName}`}>
        <p className="mb-4">على {typeName} القيام بالمهام والواجبات الموضحة أدناه:</p>
        <div className="space-y-2 text-base">
          {committeeOrTeam.tasks.map((task, index) => (
            <div key={index} className="flex items-start">
              <span className="font-semibold me-2">{index + 1}.</span>
              <p className="flex-1">{task}</p>
            </div>
          ))}
          <div className="flex items-start">
            <span className="font-semibold me-2">{committeeOrTeam.tasks.length + 1}.</span>
            <p className="flex-1">القيام بما يسند إليه من أعمال أخرى في مجال اختصاص {typeName}.</p>
          </div>
        </div>
      </SectionBox>
       
      <p className="leading-relaxed font-semibold pt-4">
        يُعمل بهذا القرار من تاريخ صدوره، وعلى المكلفين القيام بالمهام الموكلة إليهم على أكمل وجه.
      </p>
       <p className="text-center font-bold">والله الموفق،،،</p>

      <footer className="mt-20 pt-8 text-center">
          <div className="flex justify-around items-end">
              <div>
                  <p className="font-bold">مدير المدرسة</p>
                  <p className="mt-2">{settings.principalName || '....................'}</p>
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

export default CollectiveAssignmentLetter;