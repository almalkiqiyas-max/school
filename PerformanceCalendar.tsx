

import React, { useState, useEffect } from 'react';
import { Settings } from '../types';
import { TimerIcon } from './icons/TimerIcon';
import { CogIcon } from './icons/CogIcon';
import { SaveIcon } from './icons/SaveIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';

interface PerformanceCalendarProps {
    settings: Settings;
    onSaveSettings: (settings: Settings) => void;
}

const CycleStatusDisplay: React.FC<{ name: string; startDate?: string; endDate?: string; currentTime: Date }> = ({ name, startDate, endDate, currentTime }) => {
    if (!startDate || !endDate) return null;

    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T23:59:59');

    // Past
    if (currentTime > end) {
        return (
            <div className="text-center bg-slate-100 p-4 rounded-lg flex-1 border border-slate-200 opacity-70">
                <div className="flex justify-center items-center">
                    <CheckCircleIcon className="w-5 h-5 me-2 text-slate-400"/>
                    <p className="font-bold text-slate-600 truncate">{name}</p>
                </div>
                <p className="text-sm text-slate-500 mt-2">
                    {start.toLocaleDateString('ar-EG')} - {end.toLocaleDateString('ar-EG')}
                </p>
                <p className="text-xs font-semibold text-slate-400 mt-1">فترة منتهية</p>
            </div>
        );
    }

    // Active
    if (currentTime >= start && currentTime <= end) {
        const totalDuration = end.getTime() - start.getTime();
        const elapsed = currentTime.getTime() - start.getTime();
        const progress = totalDuration > 0 ? Math.min(100, (elapsed / totalDuration) * 100) : 0;
        const daysRemaining = Math.ceil((end.getTime() - currentTime.getTime()) / (1000 * 60 * 60 * 24));

        return (
            <div className="text-center bg-green-50 p-4 rounded-lg flex-1 border-2 border-green-400 shadow-md">
                <p className="font-bold text-green-800 truncate">{name}</p>
                <div className="w-full bg-green-200 rounded-full h-2.5 my-3 relative">
                    <div className="bg-green-500 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                </div>
                <p className="text-sm font-semibold text-green-700">
                    تبقى <span className="text-xl font-bold tabular-nums">{daysRemaining}</span> أيام على انتهاء الفترة
                </p>
            </div>
        );
    }

    // Upcoming
    if (currentTime < start) {
        const difference = start.getTime() - currentTime.getTime();
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        
        return (
            <div className="text-center bg-primary-50 p-4 rounded-lg flex-1 border border-primary-200">
                <p className="font-bold text-primary-800 truncate">{name}</p>
                 <p className="text-sm text-primary-600 mt-2">
                    يبدأ بعد <span className="text-xl font-bold tabular-nums">{days}</span> يوم و <span className="text-xl font-bold tabular-nums">{hours}</span> ساعة
                </p>
            </div>
        );
    }
    
    return null;
};


const PerformanceCalendar: React.FC<PerformanceCalendarProps> = ({ settings, onSaveSettings }) => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [isEditing, setIsEditing] = useState(false);
    const [dates, setDates] = useState({
        performanceCycle1StartDate: settings.performanceCycle1StartDate || '',
        performanceCycle1EndDate: settings.performanceCycle1EndDate || '',
        performanceCycle2StartDate: settings.performanceCycle2StartDate || '',
        performanceCycle2EndDate: settings.performanceCycle2EndDate || '',
        finalEvaluationStartDate: settings.finalEvaluationStartDate || '',
        finalEvaluationEndDate: settings.finalEvaluationEndDate || '',
    });

    useEffect(() => {
        const timerId = setInterval(() => setCurrentTime(new Date()), 1000); 
        return () => clearInterval(timerId);
    }, []);
    
    useEffect(() => {
        setDates({
            performanceCycle1StartDate: settings.performanceCycle1StartDate || '',
            performanceCycle1EndDate: settings.performanceCycle1EndDate || '',
            performanceCycle2StartDate: settings.performanceCycle2StartDate || '',
            performanceCycle2EndDate: settings.performanceCycle2EndDate || '',
            finalEvaluationStartDate: settings.finalEvaluationStartDate || '',
            finalEvaluationEndDate: settings.finalEvaluationEndDate || '',
        });
    }, [settings]);

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setDates(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = () => {
        onSaveSettings({
            ...settings,
            ...dates,
        });
        setIsEditing(false);
    };

    const handleCancel = () => {
        setDates({
            performanceCycle1StartDate: settings.performanceCycle1StartDate || '',
            performanceCycle1EndDate: settings.performanceCycle1EndDate || '',
            performanceCycle2StartDate: settings.performanceCycle2StartDate || '',
            performanceCycle2EndDate: settings.performanceCycle2EndDate || '',
            finalEvaluationStartDate: settings.finalEvaluationStartDate || '',
            finalEvaluationEndDate: settings.finalEvaluationEndDate || '',
        });
        setIsEditing(false);
    };
    
    const performanceEvents = [
        { name: 'الدورة الأولى للأداء', startDate: settings.performanceCycle1StartDate, endDate: settings.performanceCycle1EndDate },
        { name: 'الدورة الثانية للأداء', startDate: settings.performanceCycle2StartDate, endDate: settings.performanceCycle2EndDate },
        { name: 'التقييم الختامي', startDate: settings.finalEvaluationStartDate, endDate: settings.finalEvaluationEndDate },
    ].filter(event => event.startDate && event.endDate);

    return (
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-slate-800 flex items-center">
                    <TimerIcon className="w-6 h-6 me-3 text-primary-600" />
                    رزنامة تقييم الأداء الوظيفي
                </h2>
                 {!isEditing && (
                    <button onClick={() => setIsEditing(true)} className="btn btn-secondary !py-1 !px-2 !shadow-sm" title="تعديل المواعيد">
                        <CogIcon className="w-5 h-5" />
                    </button>
                )}
            </div>

            {isEditing ? (
                 <div className="space-y-4 animate-fade-in-fast">
                    <fieldset className="border p-4 rounded-md">
                        <legend className="px-2 font-semibold text-slate-600">الدورة الأولى</legend>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="performanceCycle1StartDate" className="block text-sm font-medium text-slate-700 mb-1">من تاريخ</label>
                                <input type="date" name="performanceCycle1StartDate" id="performanceCycle1StartDate" value={dates.performanceCycle1StartDate} onChange={handleDateChange} className="input-field" />
                            </div>
                            <div>
                                <label htmlFor="performanceCycle1EndDate" className="block text-sm font-medium text-slate-700 mb-1">إلى تاريخ</label>
                                <input type="date" name="performanceCycle1EndDate" id="performanceCycle1EndDate" value={dates.performanceCycle1EndDate} onChange={handleDateChange} className="input-field" />
                            </div>
                        </div>
                    </fieldset>
                     <fieldset className="border p-4 rounded-md">
                        <legend className="px-2 font-semibold text-slate-600">الدورة الثانية</legend>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="performanceCycle2StartDate" className="block text-sm font-medium text-slate-700 mb-1">من تاريخ</label>
                                <input type="date" name="performanceCycle2StartDate" id="performanceCycle2StartDate" value={dates.performanceCycle2StartDate} onChange={handleDateChange} className="input-field" />
                            </div>
                            <div>
                                <label htmlFor="performanceCycle2EndDate" className="block text-sm font-medium text-slate-700 mb-1">إلى تاريخ</label>
                                <input type="date" name="performanceCycle2EndDate" id="performanceCycle2EndDate" value={dates.performanceCycle2EndDate} onChange={handleDateChange} className="input-field" />
                            </div>
                        </div>
                    </fieldset>
                     <fieldset className="border p-4 rounded-md">
                        <legend className="px-2 font-semibold text-slate-600">التقييم الختامي</legend>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="finalEvaluationStartDate" className="block text-sm font-medium text-slate-700 mb-1">من تاريخ</label>
                                <input type="date" name="finalEvaluationStartDate" id="finalEvaluationStartDate" value={dates.finalEvaluationStartDate} onChange={handleDateChange} className="input-field" />
                            </div>
                            <div>
                                <label htmlFor="finalEvaluationEndDate" className="block text-sm font-medium text-slate-700 mb-1">إلى تاريخ</label>
                                <input type="date" name="finalEvaluationEndDate" id="finalEvaluationEndDate" value={dates.finalEvaluationEndDate} onChange={handleDateChange} className="input-field" />
                            </div>
                        </div>
                    </fieldset>
                    <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-2">
                        <button type="button" onClick={handleCancel} className="btn btn-secondary">إلغاء</button>
                        <button type="button" onClick={handleSave} className="btn btn-primary">
                            <SaveIcon className="w-5 h-5 me-2" />
                            حفظ المواعيد
                        </button>
                    </div>
                </div>
            ) : (
                <>
                {performanceEvents.length > 0 ? (
                    <div className="flex flex-col sm:flex-row gap-4">
                        {performanceEvents.map(event => (
                            <CycleStatusDisplay key={event.name} name={event.name} startDate={event.startDate} endDate={event.endDate} currentTime={currentTime} />
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-slate-500 py-6">
                        الرجاء تحديد مواعيد فترات تقييم الأداء بالضغط على أيقونة الإعدادات.
                    </p>
                )}
                </>
            )}
        </div>
    );
};

export default PerformanceCalendar;