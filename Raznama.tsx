
import React, { useState, useEffect, useMemo } from 'react';
import { Settings, SchoolEvent } from '../types';
import { TimerIcon } from './icons/TimerIcon';
import Modal from './Modal';
import FullYearCalendar from './FullYearCalendar';
import { CalendarDaysIcon } from './icons/CalendarDaysIcon';

interface RaznamaProps {
    settings: Settings;
}

const CountdownTimer: React.FC<{ eventName: string; eventDate: string; currentTime: Date }> = ({ eventName, eventDate, currentTime }) => {
    const calculateTimeLeft = () => {
        const targetDate = new Date(eventDate + 'T00:00:00'); // Treat date as local
        const difference = targetDate.getTime() - currentTime.getTime();
        
        if (difference <= 0) return null;

        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);

        return { days, hours, minutes };
    };

    const timeLeft = calculateTimeLeft();

    if (!timeLeft) return null;

    return (
        <div className="text-center bg-slate-50 p-3 rounded-lg flex-1 border border-slate-200">
            <p className="font-bold text-primary-700 truncate">{eventName}</p>
            <div className="flex justify-center items-baseline space-x-2 rtl:space-x-reverse text-slate-800 mt-1">
                <span className="font-bold text-2xl">{timeLeft.days}</span>
                <span className="text-sm">يوم</span>
                <span className="font-bold text-2xl">{timeLeft.hours}</span>
                <span className="text-sm">ساعة</span>
                <span className="font-bold text-2xl">{timeLeft.minutes}</span>
                <span className="text-sm">دقيقة</span>
            </div>
        </div>
    );
};


const Raznama: React.FC<RaznamaProps> = ({ settings }) => {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

    useEffect(() => {
        const timerId = setInterval(() => setCurrentTime(new Date()), 60000); // Update every minute
        return () => clearInterval(timerId);
    }, []);

    const today = currentTime;

    const getAcademicWeek = () => {
        if (!settings.academicYearStartDate) {
            return { weekNumber: null, message: "حدد بداية العام الدراسي في الإعدادات" };
        }
        try {
            const startDate = new Date(settings.academicYearStartDate);
            const localStartDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate());
            const localToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());

            if (localToday < localStartDate) {
                return { weekNumber: null, message: "العام الدراسي لم يبدأ بعد" };
            }
            
            const diffTime = localToday.getTime() - localStartDate.getTime();
            const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
            const weekNumber = Math.floor(diffDays / 7) + 1;

            return { weekNumber, message: null };
        } catch (error) {
            return { weekNumber: null, message: "تاريخ بداية العام الدراسي غير صالح" };
        }
    };

    const upcomingEvents = useMemo(() => {
        const allEvents: SchoolEvent[] = [];
        if(settings.firstSemesterEndDate) allEvents.push({ id: 'sem1', name: 'نهاية الفصل الأول', startDate: settings.firstSemesterEndDate });
        if(settings.secondSemesterEndDate) allEvents.push({ id: 'sem2', name: 'نهاية الفصل الثاني', startDate: settings.secondSemesterEndDate });
        if(settings.events) allEvents.push(...settings.events);

        return allEvents
            .filter(e => e.startDate && new Date(e.startDate).setHours(23, 59, 59) >= currentTime.getTime())
            .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime())
            .slice(0, 2);
    }, [settings, currentTime]);

    const { weekNumber, message } = getAcademicWeek();
    const gregorianDate = today.toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
    const hijriDate = today.toLocaleDateString('ar-SA-u-nu-latn', { calendar: 'islamic-umalqura', year: 'numeric', month: 'long', day: 'numeric' });
    const dayName = today.toLocaleDateString('ar-EG', { weekday: 'long' });

    return (
        <div className="bg-white p-6 rounded-xl shadow-md border border-slate-200 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                 <div className="text-center md:text-right md:col-span-1 border-b md:border-b-0 md:border-l pb-4 md:pb-0 md:pl-6 border-slate-200">
                    <p className="text-lg text-slate-500 font-semibold">{dayName}</p>
                    {weekNumber ? (
                         <p className="text-4xl font-bold text-primary-700">الأسبوع {weekNumber}</p>
                    ) : (
                        <p className="text-2xl font-bold text-primary-700">الرزنامة</p>
                    )}
                    {message && <p className="text-xs text-amber-600 mt-1">{message}</p>}
                </div>
                <div className="md:col-span-2 flex justify-around items-center">
                    <div className="text-center">
                        <p className="font-bold text-slate-800 text-2xl">{hijriDate}</p>
                        <p className="text-sm font-semibold text-slate-600">التقويم الهجري</p>
                    </div>
                     <div className="w-px h-12 bg-slate-200"></div>
                     <div className="text-center">
                        <p className="font-bold text-slate-600 text-base">{gregorianDate}</p>
                        <p className="text-sm text-slate-400">التقويم الميلادي</p>
                    </div>
                </div>
            </div>

            <div className="border-t border-slate-200 pt-4">
                 <div className="flex justify-between items-center mb-3">
                    <h3 className="font-bold text-slate-600 flex items-center">
                        <TimerIcon className="w-5 h-5 me-2" />
                        المناسبات القادمة
                    </h3>
                    <button
                        onClick={() => setIsPrintModalOpen(true)}
                        className="btn btn-secondary py-1 px-3 text-sm !transform-none !shadow-sm flex items-center"
                    >
                        <CalendarDaysIcon className="w-4 h-4 me-2" />
                        <span>تنزيل التقويم</span>
                    </button>
                 </div>
                 {upcomingEvents.length > 0 ? (
                    <div className="flex flex-col sm:flex-row gap-4">
                        {upcomingEvents.map(event => (
                            <CountdownTimer key={event.id} eventName={event.name} eventDate={event.startDate} currentTime={currentTime} />
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-slate-500 py-4">لا توجد مناسبات قادمة محددة في الإعدادات.</p>
                )}
            </div>

            <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} size="xl">
                <FullYearCalendar settings={settings} onClose={() => setIsPrintModalOpen(false)} />
            </Modal>
        </div>
    );
};

export default Raznama;
