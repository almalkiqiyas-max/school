import React, { useState, useMemo } from 'react';
import { Visit, Personnel, Settings } from '../types';
import Modal from './Modal';
import VisitForm from './VisitForm';
import VisitsPrintout from './VisitsPrintout';
import { PlusIcon } from './icons/PlusIcon';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { CalendarIcon } from './icons/CalendarIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { ClipboardListIcon } from './icons/ClipboardListIcon';
import InteractiveEvaluationForm from './InteractiveEvaluationForm';

interface VisitsPageProps {
  visits: Visit[];
  personnelList: Personnel[]; // This will be the filtered list of teachers
  settings: Settings;
  onSave: (visit: Omit<Visit, 'id'> | Visit) => void;
  onDelete: (visitId: string) => void;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

const VisitsPage: React.FC<VisitsPageProps> = ({ visits, personnelList, settings, onSave, onDelete, addToast }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
    const [evaluatingVisit, setEvaluatingVisit] = useState<{ visit: Visit; teacher: Personnel } | null>(null);
    const [editingVisit, setEditingVisit] = useState<Visit | null>(null);

    const personnelMap = useMemo(() => {
        return new Map(personnelList.map(p => [p.id, p]));
    }, [personnelList]);

    const handleAdd = () => {
        setEditingVisit(null);
        setIsModalOpen(true);
    };

    const handleEdit = (visit: Visit) => {
        setEditingVisit(visit);
        setIsModalOpen(true);
    };

    const handleDelete = (visitId: string) => {
        if(window.confirm('هل أنت متأكد من حذف هذه الزيارة؟')) {
            onDelete(visitId);
            addToast('تم حذف الزيارة بنجاح.', 'error');
        }
    };
    
    const handleSave = (visitData: Omit<Visit, 'id'> | Visit) => {
        const isEdit = 'id' in visitData;
        onSave(visitData);
        addToast(isEdit ? 'تم تحديث الزيارة بنجاح.' : 'تمت إضافة الزيارة بنجاح.');
        setIsModalOpen(false);
    };

    const handleSaveEvaluation = (visitData: Visit) => {
        onSave(visitData);
        addToast('تم حفظ التقييم بنجاح');
        // Update the state for the currently evaluating visit
        if (evaluatingVisit) {
            setEvaluatingVisit(prev => prev ? {...prev, visit: visitData} : null);
        }
    };
    
    const sortedVisits = useMemo(() => {
        return [...visits].sort((a,b) => {
            const dateA = a.visitDate ? new Date(a.visitDate).getTime() : 0;
            const dateB = b.visitDate ? new Date(b.visitDate).getTime() : 0;
            return dateB - dateA;
        });
    }, [visits]);

    const getStatusChip = (status: Visit['executionStatus']) => {
        switch (status) {
            case 'تمت':
                return 'bg-green-100 text-green-800';
            case 'ملغاة':
                return 'bg-red-100 text-red-800';
            case 'مخطط لها':
            default:
                return 'bg-blue-100 text-blue-800';
        }
    }

    return (
        <div className="animate-fade-in">
             <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-slate-800">خطة الزيارات الصفية</h1>
                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                    <button onClick={() => setIsPrintModalOpen(true)} className="btn btn-secondary" disabled={visits.length === 0}>
                        <DownloadIcon className="w-5 h-5 me-2" />
                        <span>تنزيل الخطة (PDF)</span>
                    </button>
                    <button onClick={handleAdd} className="btn btn-primary">
                        <PlusIcon className="w-5 h-5 me-2" />
                        <span>إضافة زيارة جديدة</span>
                    </button>
                </div>
            </div>
           
            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
            {sortedVisits.length > 0 ? (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-right text-slate-500">
                        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                            <tr>
                                <th scope="col" className="px-6 py-3">المعلم</th>
                                <th scope="col" className="px-6 py-3">التخصص</th>
                                <th scope="col" className="px-6 py-3">جدول الزيارة</th>
                                <th scope="col" className="px-6 py-3">حالة التنفيذ</th>
                                <th scope="col" className="px-6 py-3">تحتاج متابعة</th>
                                <th scope="col" className="px-6 py-3">ملاحظات</th>
                                <th scope="col" className="px-6 py-3 text-center">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedVisits.map(visit => {
                                const teacher = personnelMap.get(visit.teacherId);
                                if (!teacher) return null;
                                return (
                                <tr key={visit.id} className="bg-white border-b hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">{teacher?.name || 'غير معروف'}</td>
                                    <td className="px-6 py-4">{teacher?.specialization || '-'}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col text-xs">
                                            <span><span className="font-semibold">التاريخ:</span> {visit.visitDay}, {new Date(visit.visitDate).toLocaleDateString('ar-EG')}</span>
                                            <span><span className="font-semibold">المادة:</span> {visit.subject || '-'} ({visit.grade || '-'})</span>
                                            <span><span className="font-semibold">الحصة:</span> {visit.period || '-'}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 text-xs font-semibold leading-5 rounded-full ${getStatusChip(visit.executionStatus)}`}>
                                            {visit.executionStatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">{visit.needsFollowUp ? 'نعم' : 'لا'}</td>
                                    <td className="px-6 py-4 text-xs max-w-xs truncate">{visit.notes || '-'}</td>
                                    <td className="px-6 py-4 text-center whitespace-nowrap">
                                        <button onClick={() => setEvaluatingVisit({ visit, teacher })} title="تقييم الزيارة" className="p-2 text-slate-500 hover:text-green-600 rounded-full hover:bg-green-100 transition-colors"><ClipboardListIcon className="h-5 w-5" /></button>
                                        <button onClick={() => handleEdit(visit)} title="تعديل" className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100 transition-colors"><EditIcon className="h-5 w-5" /></button>
                                        <button onClick={() => handleDelete(visit.id)} title="حذف" className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-red-100 transition-colors"><TrashIcon className="h-5 w-5" /></button>
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="text-center py-20 animate-fade-in">
                    <CalendarIcon className="mx-auto h-12 w-12 text-slate-400" />
                    <h3 className="mt-2 text-lg font-medium text-slate-900">لا توجد زيارات مجدولة</h3>
                    <p className="mt-1 text-sm text-slate-500">ابدأ بإضافة زيارة صفية جديدة لتظهر في هذا الجدول.</p>
                </div>
            )}
            </div>
            
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} size="lg">
                <VisitForm 
                    onSave={handleSave}
                    onCancel={() => setIsModalOpen(false)}
                    initialData={editingVisit}
                    teacherList={personnelList}
                />
            </Modal>
            
            <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} size="xl">
                <VisitsPrintout
                    visits={sortedVisits}
                    personnelMap={personnelMap}
                    settings={settings}
                    onClose={() => setIsPrintModalOpen(false)}
                />
            </Modal>
             <Modal isOpen={!!evaluatingVisit} onClose={() => setEvaluatingVisit(null)} size="xl">
                {evaluatingVisit && (
                  <InteractiveEvaluationForm
                      visit={evaluatingVisit.visit}
                      teacher={evaluatingVisit.teacher}
                      settings={settings}
                      onClose={() => setEvaluatingVisit(null)}
                      onSave={handleSaveEvaluation}
                  />
                )}
            </Modal>
        </div>
    );
};

export default VisitsPage;