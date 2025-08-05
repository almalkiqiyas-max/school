import React from 'react';
import { Report, Settings } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import { PrintFooter } from './PrintFooter';

interface ReportPrintoutProps {
  report: Report;
  settings: Settings;
  onClose: () => void;
}

const PrintSection: React.FC<{ title: string; children: React.ReactNode; className?: string }> = ({ title, children, className = '' }) => (
    <div className={`border border-slate-300 rounded-lg mt-6 text-right break-inside-avoid ${className}`}>
        <h2 className="text-lg font-bold bg-slate-100 print:bg-slate-100 p-3 border-b border-slate-300 rounded-t-lg">
            {title}
        </h2>
        <div className="p-4 text-base leading-relaxed">
            {children}
        </div>
    </div>
);


const ReportPrintout: React.FC<ReportPrintoutProps> = ({ report, settings, onClose }) => {
    const documentTitle = `تقرير - ${report.title}`;
    const header = <PrintHeader settings={settings} />;
    const footer = <PrintFooter settings={settings} />;

    const content = (
        <main className="space-y-6 text-lg flex-grow p-8">
            <h1 className="text-2xl font-bold text-center underline decoration-2">{report.title}</h1>
            
            <table className="w-full text-base border-collapse mt-8">
                <tbody>
                    <tr>
                        <td className="font-semibold bg-slate-50 p-3 border border-slate-200 w-1/4">المجال:</td>
                        <td className="p-3 border border-slate-200">{report.domain}</td>
                        <td className="font-semibold bg-slate-50 p-3 border border-slate-200 w-1/4">التاريخ:</td>
                        <td className="p-3 border border-slate-200">{new Date(report.date).toLocaleDateString('ar-EG')}</td>
                    </tr>
                    <tr>
                        <td className="font-semibold bg-slate-50 p-3 border border-slate-200">الأسبوع الدراسي:</td>
                        <td className="p-3 border border-slate-200">{report.academicWeek}</td>
                        <td className="font-semibold bg-slate-50 p-3 border border-slate-200">الفصل الدراسي:</td>
                        <td className="p-3 border border-slate-200">{report.semester}</td>
                    </tr>
                     <tr>
                        <td className="font-semibold bg-slate-50 p-3 border border-slate-200">المنفذ:</td>
                        <td className="p-3 border border-slate-200">{report.implementer}</td>
                        <td className="font-semibold bg-slate-50 p-3 border border-slate-200">المستفيد:</td>
                        <td className="p-3 border border-slate-200">{report.beneficiary}</td>
                    </tr>
                </tbody>
            </table>
            
            <PrintSection title="الهدف من التقرير">
                <p>{report.objective}</p>
            </PrintSection>

            <PrintSection title="وصف التقرير">
                 <p className="whitespace-pre-wrap">{report.description}</p>
            </PrintSection>

            {(report.evidenceImage1 || report.evidenceImage2) && (
                 <PrintSection title="الشواهد">
                    <div className="flex flex-wrap justify-center gap-4">
                        {report.evidenceImage1 && <img src={report.evidenceImage1} alt="شاهد 1" className="rounded-md border p-1 object-cover" style={{ width: '7.91cm', height: '5.46cm' }} />}
                        {report.evidenceImage2 && <img src={report.evidenceImage2} alt="شاهد 2" className="rounded-md border p-1 object-cover" style={{ width: '7.91cm', height: '5.46cm' }} />}
                    </div>
                </PrintSection>
            )}

            <footer className="mt-20 pt-8 text-center break-before-page">
                <div className="flex justify-around items-end">
                    <div>
                        <p className="font-bold">معد التقرير</p>
                        <p className="mt-2">{report.creatorName}</p>
                        <p className="mt-8">التوقيع: .........................</p>
                    </div>
                    <div>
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

export default ReportPrintout;