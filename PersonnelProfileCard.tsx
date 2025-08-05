import React from 'react';
import { Personnel, Settings } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import { PrintFooter } from './PrintFooter';

interface PersonnelProfileCardProps {
  personnel: Personnel;
  settings: Settings;
  onClose: () => void;
}

const PrintSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="border border-slate-300 rounded-lg mt-6 text-right break-inside-avoid">
        <h3 className="text-lg font-bold bg-slate-100 print:bg-slate-100 p-3 border-b border-slate-300 rounded-t-lg">
            {title}
        </h3>
        <div className="p-4 text-base">
            {children}
        </div>
    </div>
);


const ProfileField: React.FC<{ label: string; value: string; className?: string }> = ({ label, value, className }) => (
    <div className={className}>
        <p className="text-xs text-gray-500 font-semibold">{label}</p>
        <p className="text-base text-gray-800">{value || '-'}</p>
    </div>
);

const PersonnelProfileCard: React.FC<PersonnelProfileCardProps> = ({ personnel, settings, onClose }) => {
  const isTeacher = settings.teacherRoles.includes(personnel.role);
  const documentTitle = `بطاقة بيانات - ${personnel.name}`;

  const header = <PrintHeader settings={settings} />;
  const footer = <PrintFooter settings={settings} />;
  
  const content = (
      <main className="flex-grow p-8">
        <h1 className="text-2xl font-bold text-center my-4" style={{color: '#0369a1'}}>بطاقة بيانات منسوب</h1>
        
        <section className="bg-sky-50 print:bg-transparent p-4 rounded-lg border border-sky-200">
            <table style={{ width: '100%' }}>
                <tbody>
                    <tr>
                        <td style={{ verticalAlign: 'middle' }}>
                            <h2 className="text-2xl font-bold text-slate-900">{personnel.name}</h2>
                            <p className="text-lg font-semibold" style={{color: '#0369a1'}}>{personnel.role}</p>
                            <p className="text-sm text-slate-500 mt-1">الرقم الوظيفي: {personnel.employeeId}</p>
                        </td>
                        <td style={{ width: '120px', textAlign: 'left' }}>
                            <img src={personnel.avatarUrl} alt={personnel.name} className="h-28 w-28 rounded-full object-cover ring-4 ring-white shadow-lg" />
                        </td>
                    </tr>
                </tbody>
            </table>
        </section>
        
        <PrintSection title="البيانات الشخصية وبيانات التواصل">
            <table className="w-full text-base" style={{ borderSpacing: '0 0.75rem', borderCollapse: 'separate' }}>
                <tbody>
                    <tr className="align-top">
                        <td className="w-1/2 pr-2"><ProfileField label="الجنسية" value={personnel.nationality} /></td>
                        <td className="w-1/2 pl-2"><ProfileField label="رقم الهوية/الإقامة" value={personnel.nationalId} /></td>
                    </tr>
                     <tr className="align-top">
                        <td className="w-1/2 pr-2"><ProfileField label="الحالة الاجتماعية" value={personnel.maritalStatus} /></td>
                        <td className="w-1/2 pl-2"><ProfileField label="رقم الهاتف" value={personnel.phone} /></td>
                    </tr>
                    <tr className="align-top">
                        <td colSpan={2} className="pr-2"><ProfileField label="البريد الإلكتروني" value={personnel.email} /></td>
                    </tr>
                </tbody>
            </table>
        </PrintSection>

         <PrintSection title="البيانات الأكاديمية والوظيفية">
             <table className="w-full text-base" style={{ borderSpacing: '0 0.75rem', borderCollapse: 'separate' }}>
                <tbody>
                    <tr className="align-top">
                        <td className="w-1/2 pr-2"><ProfileField label="المؤهل العلمي" value={personnel.qualification} /></td>
                        <td className="w-1/2 pl-2"><ProfileField label="التخصص" value={personnel.specialization} /></td>
                    </tr>
                    <tr className="align-top">
                        <td className="w-1/2 pr-2"><ProfileField label="تاريخ الانضمام" value={personnel.joinDate ? new Date(personnel.joinDate).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }) : ''} /></td>
                        <td className="w-1/2 pl-2"><ProfileField label="تاريخ التخرج" value={personnel.graduationDate ? new Date(personnel.graduationDate).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }) : ''} /></td>
                    </tr>
                    <tr className="align-top">
                        <td className="w-1/2 pr-2"><ProfileField label="حاصل على رخصة مهنية" value={personnel.hasProfessionalLicense ? 'نعم' : 'لا'} /></td>
                        <td className="w-1/2 pl-2"></td>
                    </tr>
                </tbody>
            </table>
             {isTeacher && personnel.teachingSubjects && personnel.teachingSubjects.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                    <h4 className="text-base font-bold text-slate-700 mb-2 text-center">المواد الدراسية والحصص الأسبوعية</h4>
                     <table className="w-full text-sm text-start text-slate-500 border-collapse">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-100 print:bg-transparent">
                            <tr>
                                <th scope="col" className="px-4 py-3 rounded-s-lg border border-slate-200 align-middle">المادة الدراسية</th>
                                <th scope="col" className="px-4 py-3 rounded-e-lg border border-slate-200 align-middle">عدد الحصص</th>
                            </tr>
                        </thead>
                        <tbody>
                            {personnel.teachingSubjects.map((item) => (
                                <tr key={item.id}>
                                    <td className="px-4 py-3 font-medium text-slate-900 whitespace-nowrap border border-slate-200 align-middle">{item.subject}</td>
                                    <td className="px-4 py-3 text-center border border-slate-200 align-middle">{item.periods}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </PrintSection>

        <PrintSection title={`الملفات المرفقة (${personnel.files.length})`}>
            {personnel.files.length > 0 ? (
                <table className="w-full">
                   <tbody>
                       {personnel.files.map(file => (
                           <tr key={file.id}>
                               <td className="p-3 border-b border-slate-100 align-middle">
                                    <div className="flex items-center">
                                        <svg className="h-6 w-6 text-primary-600 me-3 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                        <span className="font-medium text-slate-700">{file.name}</span>
                                    </div>
                               </td>
                               <td className="p-3 text-sm text-slate-500 text-left border-b border-slate-100 align-middle" style={{textAlign: 'left', width: '80px'}}>
                                   {file.size}
                               </td>
                           </tr>
                       ))}
                   </tbody>
                </table>
            ) : <p className="text-slate-500 text-center py-4">لا توجد ملفات مرفقة.</p>}
        </PrintSection>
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

export default PersonnelProfileCard;