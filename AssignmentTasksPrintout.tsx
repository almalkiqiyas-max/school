import React from 'react';
import { AssignmentTemplate, Personnel, Settings } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import { PrintFooter } from './PrintFooter';

interface AssignmentTasksPrintoutProps {
  template: AssignmentTemplate;
  person: Personnel;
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


const AssignmentTasksPrintout: React.FC<AssignmentTasksPrintoutProps> = ({ template, person, settings, onClose }) => {
  const documentTitle = `مهام تكليف - ${person.name}`;
  const header = <PrintHeader settings={settings} />;
  const footer = <PrintFooter settings={settings} />;

  const content = (
    <main className="space-y-8 text-lg flex-grow p-8">
      <h1 className="text-2xl font-bold text-center underline decoration-2">مهام التكليف</h1>
      
      <div className="text-center font-bold text-xl my-4 p-4">
        الأستاذ/ة: {person.name}
      </div>
      <p className="leading-relaxed text-center">
        فيما يلي قائمة بالمهام والمسؤوليات الموكلة إليكم ضمن تكليف ({template.name}) للعام الدراسي {settings.academicYear}.
      </p>
      
      <SectionBox title="المهام والمسؤوليات الوظيفية">
        <div className="space-y-2 text-base">
            {template.tasks.map((task, index) => (
              <div key={index} className="flex items-start">
                <span className="font-semibold me-2">{index + 1}.</span>
                <p className="flex-1">{task}</p>
              </div>
            ))}
        </div>
      </SectionBox>
      
       <p className="text-center font-bold mt-12">والله الموفق،،،</p>
      <footer className="mt-16 pt-8">
          <div className="grid grid-cols-2 gap-8 items-end">
             <div className="text-center">
                  <p className="font-bold">المكلف بالعلم</p>
                  <p className="mt-2">الاسم: {person.name}</p>
                  <p className="mt-8">التوقيع: .........................</p>
              </div>
              <div className="text-center">
                  <p className="font-bold">يعتمد، مدير المدرسة</p>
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

export default AssignmentTasksPrintout;