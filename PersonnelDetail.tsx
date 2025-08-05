
import React, { useState } from 'react';
import { Personnel, Settings } from '../types';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { FileIcon } from './icons/FileIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import Modal from './Modal';
import PersonnelProfileCard from './PersonnelProfileCard';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { UsersIcon } from './icons/UsersIcon';
import { EditIcon } from './icons/EditIcon';

interface PersonnelDetailProps {
  personnel: Personnel;
  onBack: () => void;
  settings: Settings;
  onEdit?: (personnel: Personnel) => void;
}

const InfoField: React.FC<{ label: string; value: React.ReactNode; }> = ({ label, value }) => (
    <div>
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <p className="text-lg text-slate-800">{value || '-'}</p>
    </div>
);

const SectionCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="bg-white rounded-lg border border-slate-200">
        <div className="p-5 border-b border-slate-200">
            <h3 className="text-xl font-bold text-slate-800 flex items-center">
                {icon}
                {title}
            </h3>
        </div>
        <div className="p-5">
            {children}
        </div>
    </div>
);

const PersonnelDetail: React.FC<PersonnelDetailProps> = ({ personnel, onBack, settings, onEdit }) => {
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  
  const isTeacher = settings.teacherRoles.includes(personnel.role);

  return (
    <div className="animate-fade-in flex-grow flex flex-col">
      <header className="bg-white/80 border-b border-slate-200 sticky top-0 z-10 backdrop-blur-lg">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-20">
                <button
                onClick={onBack}
                className="flex items-center text-primary-700 font-semibold hover:text-primary-800 transition-colors"
                >
                <ChevronRightIcon className="h-6 w-6 transform -scale-x-100 ms-2" />
                <span>العودة إلى القائمة</span>
                </button>
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                    {onEdit && (
                        <button
                            onClick={() => onEdit(personnel)}
                            className="btn btn-secondary"
                        >
                            <EditIcon className="w-5 h-5 me-2" />
                            <span>تعديل البيانات</span>
                        </button>
                    )}
                    <button
                        onClick={() => setIsProfileModalOpen(true)}
                        className="btn btn-secondary"
                    >
                        <DownloadIcon className="w-5 h-5 me-2" />
                        <span>تنزيل بطاقة البيانات</span>
                    </button>
                </div>
            </div>
        </div>
      </header>
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow">
        <div className="card overflow-hidden mb-8 !transform-none">
          <div className="bg-slate-50 border-b border-slate-200 p-8">
            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6 rtl:sm:space-x-reverse">
              <img
                className="h-32 w-32 rounded-full object-cover ring-4 ring-white shadow-md"
                src={personnel.avatarUrl}
                alt={personnel.name}
              />
              <div className="text-center sm:text-right">
                <h2 className="text-3xl font-bold text-slate-800">{personnel.name}</h2>
                <p className="text-xl text-primary-700 font-semibold">
                  {personnel.role}
                  {personnel.customRole && <span className="text-lg text-slate-600 font-medium"> - {personnel.customRole}</span>}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-2 space-y-8">
                <SectionCard title="المعلومات الأساسية" icon={<UsersIcon className="w-6 h-6 ms-3 text-primary-700" />}>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                        <InfoField label="الرقم الوظيفي" value={personnel.employeeId} />
                        <InfoField label="الجنسية" value={personnel.nationality} />
                        <InfoField label="رقم الهوية/الإقامة" value={personnel.nationalId} />
                        <InfoField label="الحالة الاجتماعية" value={personnel.maritalStatus} />
                        <InfoField label="البريد الإلكتروني" value={<span className="text-base break-all">{personnel.email}</span>} />
                        <InfoField label="رقم الهاتف" value={personnel.phone} />
                        <InfoField label="تاريخ الانضمام" value={personnel.joinDate ? new Date(personnel.joinDate).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }) : ''} />
                    </div>
                </SectionCard>
                 <SectionCard title="البيانات الأكاديمية والوظيفية" icon={<BriefcaseIcon className="w-6 h-6 ms-3 text-primary-700" />}>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
                        <InfoField label="المؤهل العلمي" value={personnel.qualification} />
                        <InfoField label="التخصص" value={personnel.specialization} />
                         <InfoField label="تاريخ التخرج" value={personnel.graduationDate ? new Date(personnel.graduationDate).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' }) : ''} />
                        <InfoField label="حاصل على رخصة مهنية" value={personnel.hasProfessionalLicense ? 'نعم' : 'لا'} />
                    </div>
                    {isTeacher && personnel.teachingSubjects && personnel.teachingSubjects.length > 0 && (
                        <div className="mt-6 pt-6 border-t">
                            <h4 className="text-base font-bold text-slate-700 mb-3">المواد الدراسية والحصص الأسبوعية</h4>
                             <table className="w-full text-sm text-start text-slate-500">
                                <thead className="text-xs text-slate-700 uppercase bg-slate-100">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 rounded-s-lg">المادة الدراسية</th>
                                        <th scope="col" className="px-6 py-3 rounded-e-lg">عدد الحصص</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {personnel.teachingSubjects.map((item) => (
                                        <tr key={item.id} className="bg-white border-b">
                                            <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                                                {item.subject}
                                            </th>
                                            <td className="px-6 py-4">
                                                {item.periods}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </SectionCard>
            </div>
            <div className="xl:col-span-1 space-y-8">
                <SectionCard title={`الملفات المرفقة (${personnel.files.length})`} icon={<FileIcon type="doc" className="w-6 h-6 ms-3 text-primary-700" />}>
                     {personnel.files.length > 0 ? (
                        <ul className="space-y-3">
                            {personnel.files.map(file => (
                                <li key={file.id} className="flex items-center justify-between bg-slate-50 border border-slate-200 p-3 rounded-lg hover:bg-slate-100 transition-colors">
                                    <div className="flex items-center space-x-3 rtl:space-x-reverse">
                                        <FileIcon type={file.type} className="h-8 w-8 text-primary-600" />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-slate-700 truncate">{file.name}</p>
                                            <p className="text-sm text-slate-500">{file.size}</p>
                                        </div>
                                    </div>
                                    <a href={file.url} download={file.name} className="btn btn-secondary text-sm py-1 px-3 !transform-none !shadow-sm">
                                        تحميل
                                    </a>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="text-center py-6 bg-slate-50 rounded-md">
                            <p className="text-slate-500">لا توجد ملفات مرفقة لهذا المنسوب.</p>
                        </div>
                    )}
                </SectionCard>
            </div>
        </div>

      </main>
        <Modal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} size="lg">
            <PersonnelProfileCard
                personnel={personnel}
                settings={settings}
                onClose={() => setIsProfileModalOpen(false)}
            />
        </Modal>
    </div>
  );
};

export default PersonnelDetail;