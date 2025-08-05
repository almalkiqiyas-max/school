import React, { useState, useRef, useMemo } from 'react';
import { Settings, SchoolEvent } from '../types';
import { usePdfGenerator } from '../hooks/usePdfGenerator';
import { PrintHeader } from './PrintHeader';
import { DownloadIcon } from './icons/DownloadIcon';
import { CloseIcon } from './icons/CloseIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { ChevronLeftIcon } from './icons/ChevronLeftIcon';

interface FullYearCalendarProps {
  settings: Settings;
  onClose: () => void;
}

const MonthPageComponent: React.FC<{
  year: number;
  month: number;
  pageNum: number;
  totalPages: number;
  settings: Settings;
  allEvents: SchoolEvent[];
}> = ({ year, month, pageNum, totalPages, settings, allEvents }) => {

  const getEventForDate = (date: Date): SchoolEvent | undefined => {
    const dateOnly = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    
    const sortedEvents = [...allEvents].sort((a, b) => {
        const aIsRange = !!a.endDate;
        const bIsRange = !!b.endDate;
        if (aIsRange === bIsRange) return 0;
        return aIsRange ? 1 : -1;
    });

    for (const event of sortedEvents) {
        if (!event.startDate) continue;
        
        const start = new Date(event.startDate + 'T00:00:00');
        start.setHours(0,0,0,0);
        
        const end = event.endDate ? new Date(event.endDate + 'T00:00:00') : start;
        end.setHours(0,0,0,0);

        if (dateOnly >= start && dateOnly <= end) {
            return event;
        }
    }
    return undefined;
  };

  const monthlyEvents = useMemo(() => {
    const startOfMonth = new Date(year, month, 1);
    startOfMonth.setHours(0,0,0,0);
    const endOfMonth = new Date(year, month + 1, 0);
    endOfMonth.setHours(23,59,59,999);
    
    const eventsInMonth = new Map<string, SchoolEvent>();

    allEvents.forEach(event => {
        if (!event.startDate) return;
        const eventStart = new Date(event.startDate + 'T00:00:00');
        eventStart.setHours(0,0,0,0);
        
        const eventEnd = event.endDate ? new Date(event.endDate + 'T00:00:00') : eventStart;
        eventEnd.setHours(23,59,59,999);
        
        if (eventStart <= endOfMonth && eventEnd >= startOfMonth) {
            eventsInMonth.set(event.id, event);
        }
    });

    return Array.from(eventsInMonth.values()).sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());
  }, [year, month, allEvents]);


  const firstOfMonth = new Date(year, month, 1);
  const lastOfMonth = new Date(year, month + 1, 0);

  const hijriInfoFirst = new Intl.DateTimeFormat('ar-SA-u-nu-latn', { month: 'long', year: 'numeric', calendar: 'islamic-umalqura' }).format(firstOfMonth);
  const hijriInfoLast = new Intl.DateTimeFormat('ar-SA-u-nu-latn', { month: 'long', year: 'numeric', calendar: 'islamic-umalqura' }).format(lastOfMonth);
  const gregorianInfo = new Intl.DateTimeFormat('ar-EG', { month: 'long', year: 'numeric' }).format(firstOfMonth);
  
  let hijriHeader = hijriInfoFirst;
  const hijriMonthFirst = hijriInfoFirst.split(' ')[0];
  const hijriMonthLast = hijriInfoLast.split(' ')[0];
  const hijriYearLast = hijriInfoLast.split(' ').slice(1).join(' ');

  if (hijriInfoFirst !== hijriInfoLast) {
      hijriHeader = `${hijriMonthFirst} - ${hijriMonthLast} ${hijriYearLast}`;
  }
  
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  
  const weekDayNames = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const days = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
      days.push(<td key={`empty-${i}`} className="border border-slate-200 h-20"></td>);
  }

  for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(year, month, day);
      const dayEvent = getEventForDate(currentDate);
      const isFriday = currentDate.getDay() === 5;
      const hijriDay = currentDate.toLocaleDateString('ar-SA-u-nu-latn', { day: 'numeric', calendar: 'islamic-umalqura' });
      const gregorianDay = currentDate.toLocaleDateString('en-GB', { day: 'numeric' });
      
      days.push(
          <td 
              key={day} 
              className={`border border-slate-200 align-top relative h-20 p-1 ${isFriday ? 'bg-slate-50' : 'bg-white'}`}
              style={dayEvent && dayEvent.color ? { backgroundColor: dayEvent.color } : {}}
          >
              <span className="absolute top-1 right-1 text-slate-400 text-xs font-sans">{gregorianDay}</span>
              <div className="text-center font-bold mt-5 text-xl">{hijriDay}</div>
          </td>
      );
  }
  
  while (days.length % 7 !== 0) {
      days.push(<td key={`empty-end-${days.length}`} className="border border-slate-200 h-20"></td>);
  }

  const rows = [];
  let dayIndex = 0;
  while(dayIndex < days.length) {
      rows.push(<tr key={dayIndex}>{days.slice(dayIndex, dayIndex + 7)}</tr>);
      dayIndex += 7;
  }

  return (
      <div className="flex flex-col h-full">
          <div className="p-[10mm] pb-0">
              <PrintHeader settings={settings} />
          </div>
          <main className="flex-grow p-[10mm] pt-2 space-y-2">
              <div className="grid grid-cols-2 bg-slate-700 text-white text-center font-bold text-sm py-1 rounded-t-md">
                  <h3>{hijriHeader}</h3>
                  <h3>{gregorianInfo}</h3>
              </div>
               <table className="w-full text-center text-xs border-collapse border border-slate-300">
                  <thead className="font-semibold text-slate-600 bg-slate-100">
                      <tr>{weekDayNames.map(d => <th key={d} className="border border-slate-300 py-2">{d}</th>)}</tr>
                  </thead>
                  <tbody>{rows}</tbody>
              </table>
               {monthlyEvents.length > 0 && (
                <div className="mt-2 text-[10px] break-inside-avoid">
                    <h4 className="font-bold text-slate-700 mb-1">المناسبات الهامة:</h4>
                    <ul className="space-y-1">
                        {monthlyEvents.map(event => (
                            <li key={event.id} className="flex items-center">
                                <span 
                                    className="w-3 h-3 rounded-sm me-2 border border-slate-300 flex-shrink-0"
                                    style={{ backgroundColor: event.color || '#bae6fd' }}
                                ></span>
                                <span className="font-semibold">{event.name}:</span>
                                <span className="text-slate-600 mr-1 font-sans" dir="ltr">
                                    {new Date(event.startDate  + 'T00:00:00').toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })}
                                    {event.endDate && new Date(event.startDate).toDateString() !== new Date(event.endDate).toDateString() && ` - ${new Date(event.endDate  + 'T00:00:00').toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' })}`}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
              )}
          </main>
          <footer className="grid grid-cols-3 gap-2 text-[8px] text-center text-gray-500 p-2 border-t border-gray-200 shrink-0">
                <div className="text-left font-sans">{settings.ministryEmail}</div>
                <div className="font-semibold">التقويم السنوي للعام الدراسي {settings.academicYear || ''} - صفحة {pageNum} من {totalPages}</div>
                <div className="text-right">
                    {settings.city && <span>{settings.city} - {settings.district}</span>}
                    {settings.contactPhone && <span className="mr-2">{settings.contactPhone}</span>}
                </div>
          </footer>
      </div>
  );
};


const FullYearCalendar: React.FC<FullYearCalendarProps> = ({ settings, onClose }) => {
  const [currentPreviewIndex, setCurrentPreviewIndex] = useState(0);
  const { isProcessing, generateMultiPagePdf } = usePdfGenerator();
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

  const allEvents: SchoolEvent[] = useMemo(() => [
      ...(settings.events || []).map(e => ({ ...e, color: e.color || '#bae6fd' })), // light blue
      ...(settings.firstSemesterEndDate ? [{id: 'sem1_end', name: 'نهاية الفصل الأول', startDate: settings.firstSemesterEndDate, color: '#fca5a5'}] : []), // light red
      ...(settings.secondSemesterEndDate ? [{id: 'sem2_end', name: 'نهاية الفصل الثاني', startDate: settings.secondSemesterEndDate, color: '#fca5a5'}] : []), // light red
      ...(settings.academicYearStartDate ? [{id: 'year_start', name: 'بداية العام الدراسي', startDate: settings.academicYearStartDate, color: '#86efac'}] : []), // light green
  ], [settings]);

  const generateMonths = () => {
      const months = [];
      const startDate = settings.academicYearStartDate ? new Date(settings.academicYearStartDate + 'T00:00:00') : new Date(new Date().getFullYear(), 7, 1); // Default to August if not set
      let currentMonth = startDate.getMonth();
      let currentYear = startDate.getFullYear();

      for (let i = 0; i < 12; i++) {
          months.push({ year: currentYear, month: currentMonth });
          currentMonth++;
          if (currentMonth > 11) {
              currentMonth = 0;
              currentYear++;
          }
      }
      return months;
  };
  
  const calendarMonths = useMemo(() => generateMonths(), [settings.academicYearStartDate]);

  const handleDownload = () => {
      const validRefs = pageRefs.current.filter(el => el !== null) as HTMLElement[];
      if (validRefs.length === calendarMonths.length) {
          generateMultiPagePdf(validRefs, 'portrait', `تقويم_${settings.academicYear}.pdf`);
      } else {
          console.error("Mismatch between rendered pages and expected pages. Cannot generate PDF.");
          alert("حدث خطأ أثناء إعداد التقويم للطباعة. يرجى المحاولة مرة أخرى.");
      }
  };

  const getGregorianMonthName = (year: number, month: number) => {
    return new Intl.DateTimeFormat('ar-EG', { month: 'long', year: 'numeric' }).format(new Date(year, month, 1));
  }
  
  return (
    <>
      <div className="max-h-[85vh] overflow-y-auto bg-gray-200 p-4 printable-page-container">
          {/* Hidden pages for PDF generation */}
          <div style={{ position: 'absolute', left: '-9999px' }}>
              {calendarMonths.map((m, index) => (
                  <div
                      key={`print-page-${index}`}
                      ref={el => { pageRefs.current[index] = el; }}
                      className="printable-page bg-white text-black font-['Cairo']"
                      style={{ width: '210mm', height: '297mm', direction: 'rtl' }}
                  >
                      <MonthPageComponent 
                          year={m.year} 
                          month={m.month} 
                          pageNum={index + 1}
                          totalPages={calendarMonths.length}
                          settings={settings}
                          allEvents={allEvents}
                      />
                  </div>
              ))}
          </div>

          {/* Visible preview page */}
          {calendarMonths.length > 0 && (
              <div
                  className="printable-page bg-white text-black font-['Cairo'] shadow-lg mx-auto"
                  style={{ width: '210mm', height: '297mm', direction: 'rtl' }}
              >
                  <MonthPageComponent
                      year={calendarMonths[currentPreviewIndex].year}
                      month={calendarMonths[currentPreviewIndex].month}
                      pageNum={currentPreviewIndex + 1}
                      totalPages={calendarMonths.length}
                      settings={settings}
                      allEvents={allEvents}
                  />
              </div>
          )}
      </div>
      
      <div className="no-print mt-4 flex justify-between items-center">
           <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <button onClick={() => setCurrentPreviewIndex(p => Math.max(0, p - 1))} disabled={currentPreviewIndex === 0} className="p-2 rounded-md text-slate-500 disabled:opacity-50 hover:bg-slate-100">
                  <ChevronRightIcon className="w-5 h-5" />
              </button>
              <span className="text-sm font-semibold text-slate-600 w-32 text-center">
                  {calendarMonths.length > 0 && getGregorianMonthName(calendarMonths[currentPreviewIndex].year, calendarMonths[currentPreviewIndex].month)}
              </span>
              <button onClick={() => setCurrentPreviewIndex(p => Math.min(calendarMonths.length - 1, p + 1))} disabled={currentPreviewIndex === calendarMonths.length - 1} className="p-2 rounded-md text-slate-500 disabled:opacity-50 hover:bg-slate-100">
                 <ChevronLeftIcon className="w-5 h-5" />
              </button>
          </div>
          
          <div className="text-sm text-slate-500">
              صفحة {currentPreviewIndex + 1} من {calendarMonths.length}
          </div>

          <div className="flex space-x-3 rtl:space-x-reverse">
              <button onClick={onClose} className="btn btn-secondary">
                  <CloseIcon className="w-5 h-5 me-2" />
                  <span>إغلاق</span>
              </button>
              <button onClick={handleDownload} className="btn btn-primary" disabled={isProcessing}>
                  {isProcessing ? (
                      <span className="animate-pulse">جارٍ الإنشاء...</span>
                  ) : (
                      <>
                          <DownloadIcon className="w-5 h-5 me-2" />
                          <span>تنزيل PDF</span>
                      </>
                  )}
              </button>
          </div>
      </div>
    </>
  );
};
export default FullYearCalendar;