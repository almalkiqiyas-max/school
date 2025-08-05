
import React, { useMemo } from 'react';
import { Personnel, Committee, Team, Settings, Visit } from '../types';
import { UserIcon } from './icons/UserIcon';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { AcademicCapIcon } from './icons/AcademicCapIcon';
import { UsersIcon } from './icons/UsersIcon';
import { BellIcon } from './icons/BellIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { ExclamationCircleIcon } from './icons/ExclamationCircleIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { BadgeCheckIcon } from './icons/BadgeCheckIcon';
import Raznama from './Raznama';

interface DashboardProps {
  personnelList: Personnel[];
  committees: Committee[];
  teams: Team[];
  settings: Settings;
  visits: Visit[];
}

const StatCard: React.FC<{ icon: React.ReactNode; value: string | number; title: string; borderColor: string }> = ({ icon, value, title, borderColor }) => {
    return (
        <div className={`card p-5 bg-white border-l-4 ${borderColor}`}>
             <div className="flex items-center">
                <div className="flex-shrink-0 mr-4 rtl:mr-0 rtl:ml-4 h-12 w-12 flex items-center justify-center rounded-full bg-slate-100">
                    {icon}
                </div>
                <div className="flex-grow">
                    <p className="text-3xl font-bold text-slate-800">{value}</p>
                    <p className="text-sm font-semibold text-slate-500 mt-1 truncate">{title}</p>
                </div>
            </div>
        </div>
    );
};


const Dashboard: React.FC<DashboardProps> = ({ personnelList, committees, teams, settings, visits }) => {
    const activePersonnel = useMemo(() => personnelList.filter(p => !p.disabledOn), [personnelList]);
    
    const teachingStaffCount = useMemo(() => activePersonnel.filter(p => settings.teacherRoles.includes(p.role)).length, [activePersonnel, settings.teacherRoles]);
    const adminStaffCount = useMemo(() => activePersonnel.filter(p => settings.adminRoles.includes(p.role)).length, [activePersonnel, settings.adminRoles]);
    
    const activeTeachers = useMemo(() => activePersonnel.filter(p => settings.teacherRoles.includes(p.role)), [activePersonnel, settings.teacherRoles]);
    
    const teachersWithLicense = useMemo(() => 
        activeTeachers.filter(t => t.hasProfessionalLicense).length,
        [activeTeachers]
    );

    const teachersWithoutLicense = useMemo(() => 
        activeTeachers.filter(t => !t.hasProfessionalLicense).length,
        [activeTeachers]
    );

    const visitedTeacherIds = useMemo(() => 
        new Set(visits.filter(v => v.executionStatus === 'تمت').map(v => v.teacherId)), 
        [visits]
    );

    const needsFollowUpTeacherIds = useMemo(() => 
        new Set(visits.filter(v => v.needsFollowUp).map(v => v.teacherId)),
        [visits]
    );

    const visitedCount = visitedTeacherIds.size;
    const notVisitedCount = activeTeachers.length - visitedCount;
    const needsFollowUpCount = needsFollowUpTeacherIds.size;

    const upcomingVisits = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        return visits
            .filter(v => {
                if (!v.visitDate) return false;
                const visitLocalDate = new Date(v.visitDate + 'T00:00:00'); // Treat date as local
                return v.executionStatus === 'مخطط لها' && visitLocalDate >= startOfWeek && visitLocalDate <= endOfWeek;
            })
            .sort((a, b) => new Date(a.visitDate).getTime() - new Date(b.visitDate).getTime());
    }, [visits]);


    const generalStats = [
        { title: 'الكادر التعليمي النشط', value: teachingStaffCount, icon: <UserIcon className="h-7 w-7 text-teal-500"/>, borderColor: 'border-teal-500' },
        { title: 'الكادر الإداري النشط', value: adminStaffCount, icon: <BriefcaseIcon className="h-7 w-7 text-sky-500"/>, borderColor: 'border-sky-500' },
        { title: 'معلمون برخصة مهنية', value: teachersWithLicense, icon: <BadgeCheckIcon className="h-7 w-7 text-indigo-500"/>, borderColor: 'border-indigo-500' },
        { title: 'معلمون بدون رخصة', value: teachersWithoutLicense, icon: <ExclamationCircleIcon className="h-7 w-7 text-amber-500"/>, borderColor: 'border-amber-500' },
        { title: 'إجمالي عدد الطلاب', value: settings.studentCount, icon: <AcademicCapIcon className="h-7 w-7 text-rose-500"/>, borderColor: 'border-rose-500' },
        { title: 'اللجان والفرق', value: committees.length + teams.length, icon: <UsersIcon className="h-7 w-7 text-purple-500"/>, borderColor: 'border-purple-500' },
    ];
    
    const visitStats = [
        { title: 'معلمون تمت زيارتهم', value: visitedCount, icon: <CheckCircleIcon className="h-7 w-7 text-green-500" />, borderColor: "border-green-500" },
        { title: "معلمون بانتظار الزيارة", value: notVisitedCount, icon: <CalendarIcon className="h-7 w-7 text-blue-500" />, borderColor: "border-blue-500" },
        { title: "بحاجة لزيارة متابعة", value: needsFollowUpCount, icon: <ExclamationCircleIcon className="h-7 w-7 text-yellow-500" />, borderColor: "border-yellow-500" },
    ];


    return (
        <div className="animate-fade-in space-y-8">
            <Raznama settings={settings} />
            
            <div>
                <h1 className="text-3xl font-bold text-slate-800 mb-2">لوحة التحكم الرئيسية</h1>
                <p className="text-lg text-slate-500">نظرة عامة على بيانات المدرسة وإحصائيات الزيارات.</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {generalStats.map(stat => (
                    <StatCard key={stat.title} title={stat.title} value={stat.value} icon={stat.icon} borderColor={stat.borderColor} />
                ))}
            </div>

            <div>
                <h2 className="text-2xl font-bold text-slate-800 mb-6 border-b pb-3">متابعة خطة الزيارات الصفية</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {visitStats.map(stat => (
                         <StatCard key={stat.title} title={stat.title} value={stat.value} icon={stat.icon} borderColor={stat.borderColor} />
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                        <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
                            <BellIcon className="w-6 h-6 me-3 text-amber-500" />
                            تنبيهات الزيارات (الأسبوع الحالي)
                        </h3>
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 space-y-3 max-h-96 overflow-y-auto">
                            {upcomingVisits.length > 0 ? (
                                upcomingVisits.map(visit => {
                                    const teacher = personnelList.find(p => p.id === visit.teacherId);
                                    return (
                                        <div key={visit.id} className="p-3 bg-amber-50 border-r-4 border-amber-400 rounded-md">
                                            <p className="font-bold text-amber-900">{teacher?.name || 'غير معروف'}</p>
                                            <p className="text-sm text-amber-700">
                                                {visit.visitDay}, {new Date(visit.visitDate  + 'T00:00:00').toLocaleDateString('ar-EG')} - الحصة: {visit.period || 'غير محدد'}
                                            </p>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="text-center py-10 text-slate-500">
                                    <BellIcon className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                                    لا توجد زيارات قادمة هذا الأسبوع.
                                </div>
                            )}
                        </div>
                    </div>
                    
                    <div className="lg:col-span-2">
                        <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
                            <UsersIcon className="w-6 h-6 me-3 text-sky-500" />
                            مستوى إنجاز الزيارات للمعلمين
                        </h3>
                        <div className="bg-white rounded-lg shadow-sm border border-slate-200 max-h-96 overflow-y-auto">
                           {activeTeachers.length > 0 ? (
                            <table className="w-full text-sm text-right">
                                <thead className="bg-slate-50 sticky top-0 z-10">
                                    <tr>
                                        <th className="px-4 py-3 text-start">المعلم</th>
                                        <th className="px-4 py-3 text-center">زيارات تمت</th>
                                        <th className="px-4 py-3 text-center">زيارات مخططة</th>
                                        <th className="px-4 py-3 text-center">يحتاج متابعة</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {activeTeachers.map(teacher => {
                                        const completedVisits = visits.filter(v => v.teacherId === teacher.id && v.executionStatus === 'تمت').length;
                                        const plannedVisits = visits.filter(v => v.teacherId === teacher.id && v.executionStatus === 'مخطط لها').length;
                                        const needsFollowUp = visits.some(v => v.teacherId === teacher.id && v.needsFollowUp);
                                        return (
                                            <tr key={teacher.id} className="hover:bg-slate-50">
                                                <td className="px-4 py-3 font-semibold text-slate-700">{teacher.name}</td>
                                                <td className="px-4 py-3 text-center font-mono font-bold text-green-600">{completedVisits}</td>
                                                <td className="px-4 py-3 text-center font-mono font-bold text-blue-600">{plannedVisits}</td>
                                                <td className="px-4 py-3 flex justify-center">
                                                    {needsFollowUp ? (
                                                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                            نعم
                                                        </span>
                                                    ) : (
                                                         <span className="text-slate-400">-</span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                           ) : (
                             <div className="text-center py-10 text-slate-500">
                                <UsersIcon className="w-10 h-10 mx-auto mb-2 text-slate-300" />
                                لا يوجد معلمون لعرض حالتهم.
                            </div>
                           )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;