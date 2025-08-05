import React from 'react';
import { AssignmentTemplate, Personnel, Settings } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import { PrintFooter } from './PrintFooter';

interface GeneratedAssignmentLetterProps {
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

const GeneratedAssignmentLetter: React.FC<GeneratedAssignmentLetterProps> = ({ template, person, settings, onClose }) => {
  const documentTitle = `قرار تكليف - ${person.name}`;
  const header = <PrintHeader settings={settings} />;
  const footer = <PrintFooter settings={settings} />;

  const hijriDate = new Date().toLocaleDateString('ar-SA-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric', calendar: 'islamic-umalqura' });
  const dayName = new Date().toLocaleDateString('ar-SA', { weekday: 'long' });

  const hasCustomDecisionText = template.decisionText && template.decisionText.trim() !== '';

  let preamble = '';
  if (hasCustomDecisionText) {
    let baseText = template.decisionText!;
    baseText = baseText.replace(/{{person_name}}/g, person.name || '....................');
    baseText = baseText.replace(/{{position_name}}/g, template.name || '....................');
    baseText = baseText.replace(/{{objective}}/g, template.objective || '....................');
    baseText = baseText.replace(/{{principal_name}}/g, settings.principalName || '....................');
    baseText = baseText.replace(/{{national_id}}/g, person.nationalId || '....................');
    baseText = baseText.replace(/{{day_name}}/g, dayName);
    baseText = baseText.replace(/{{hijri_date}}/g, hijriDate);
    preamble = baseText;
  }
  
  const content = (
    <main className="space-y-4 text-lg flex-grow p-8">
      <h1 className="text-2xl font-bold text-center underline decoration-2">قرار تكليف</h1>
      
      {hasCustomDecisionText ? (
          <div className="space-y-4 leading-relaxed text-right pt-4 whitespace-pre-wrap">
              <p>{preamble}</p>
          </div>
      ) : (
        <>
          <div className="space-y-4 leading-relaxed text-right pt-4">
              <p>بناءً على الصلاحيات المخولة لنا، ومقتضيات المصلحة التعليمية، وحرصًا على تنظيم العمل وتفعيله في المدرسة، فقد تقرر ما يلي:</p>
          </div>

          <SectionBox title="أولاً: بيانات المكلف">
              <div className="space-y-3">
                  <p><span className="font-semibold w-40 inline-block">اسم المكلف:</span> {person.name}</p>
                  <p><span className="font-semibold w-40 inline-block">بمسمى:</span> {template.name}</p>
                  <p><span className="font-semibold w-40 inline-block">للعام الدراسي:</span> {settings.academicYear}</p>
              </div>
          </SectionBox>

          {(template.organizationalLink || template.objective) && (
            <SectionBox title="ثانياً: تفاصيل الوظيفة">
                <div className="space-y-3">
                    {template.organizationalLink && <p><span className="font-semibold w-40 inline-block">الارتباط التنظيمي:</span> {template.organizationalLink}</p>}
                    {template.objective && <p><span className="font-semibold w-40 inline-block align-top">الهدف من الوظيفة:</span> <span className="inline-block" style={{maxWidth: 'calc(100% - 11rem)'}}>{template.objective}</span></p>}
                </div>
            </SectionBox>
          )}
        </>
      )}

      {template.tasks && template.tasks.length > 0 && (
          <SectionBox title={hasCustomDecisionText ? "المهام والمسؤوليات الملحقة بالقرار" : "ثالثاً: المهام والمسؤوليات"}>
              <div className="space-y-2">
                  {template.tasks.map((task, index) => (
                    <div key={index} className="flex items-start">
                      <span className="font-semibold me-2">{index + 1}.</span>
                      <p className="flex-1">{task}</p>
                    </div>
                  ))}
              </div>
          </SectionBox>
      )}

      <div className="space-y-4 text-center pt-6">
          {!hasCustomDecisionText && <p>يُعمل بهذا القرار من تاريخ صدوره، وعلى المكلف القيام بالمهام الموكلة إليه على أكمل وجه.</p>}
          <p className="font-bold">والله الموفق،،،</p>
      </div>

      <footer className="mt-12 pt-8 text-center">
          <div className="font-bold">
              <p>مدير المدرسة</p>
              <p className="mt-2">{settings.principalName || '....................'}</p>
              <p className="mt-8">التوقيع: .........................</p>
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

export default GeneratedAssignmentLetter;