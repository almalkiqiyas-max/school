import React from 'react';
import { UserIcon } from './icons/UserIcon';
import { BriefcaseIcon } from './icons/BriefcaseIcon';
import { UsersIcon } from './icons/UsersIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { CogIcon } from './icons/CogIcon';
import { ClipboardCheckIcon } from './icons/ClipboardCheckIcon';
import { HomeIcon } from './icons/HomeIcon';
import { PresentationChartLineIcon } from './icons/PresentationChartLineIcon';
import { ClipboardListIcon } from './icons/ClipboardListIcon';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { ClipboardUserIcon } from './icons/ClipboardUserIcon';

interface TabsProps {
    activeTab: string;
    setActiveTab: (tabId: string) => void;
}

const tabsData = [
    { id: 'dashboard', name: 'الرئيسية', icon: <HomeIcon /> },
    { id: 'teachers', name: 'بيانات المعلمين', icon: <UserIcon /> },
    { id: 'admins', name: 'بيانات الإداريين', icon: <BriefcaseIcon /> },
    { id: 'committees', name: 'اللجان المدرسية', icon: <UsersIcon /> },
    { id: 'teams', name: 'الفرق المدرسية', icon: <UsersIcon /> },
    { id: 'assignments', name: 'التكليفات المدرسية', icon: <ClipboardCheckIcon /> },
    { id: 'visits', name: 'خطة الزيارات', icon: <CalendarIcon /> },
    { id: 'supervision', name: 'الإشراف', icon: <ClipboardUserIcon /> },
    { id: 'performance', name: 'الأداء الوظيفي', icon: <PresentationChartLineIcon /> },
    { id: 'operationalPlan', name: 'الخطة التشغيلية', icon: <ClipboardListIcon /> },
    { id: 'reports', name: 'التقارير', icon: <DocumentTextIcon /> },
    { id: 'letters', name: 'الخطابات', icon: <DocumentTextIcon /> },
    { id: 'settings', name: 'الإعدادات', icon: <CogIcon /> },
];

const Tabs: React.FC<TabsProps> = ({ activeTab, setActiveTab }) => {
    return (
        <div className="bg-white border-b border-slate-200">
            <nav className="-mb-px flex space-x-6 rtl:space-x-reverse overflow-x-auto container mx-auto px-4 sm:px-6 lg:px-8" aria-label="Tabs">
                {tabsData.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`
                            group whitespace-nowrap inline-flex items-center py-4 px-2 border-b-2 text-sm
                            ${activeTab === tab.id
                                ? 'border-primary-700 text-primary-700 font-bold'
                                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300 font-semibold'
                            }
                            transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary-500 rounded-t-md
                        `}
                        aria-current={activeTab === tab.id ? 'page' : undefined}
                    >
                        {React.cloneElement(tab.icon, { className: `ms-2 h-5 w-5 ${activeTab === tab.id ? 'text-primary-700' : 'text-slate-400 group-hover:text-slate-500'}` })}
                        <span>{tab.name}</span>
                    </button>
                ))}
            </nav>
        </div>
    );
};

export default Tabs;