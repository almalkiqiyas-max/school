
import React, { useState, useMemo } from 'react';
import { SupervisionRecord, Personnel, Settings } from '../types';
import Modal from './Modal';
import { PlusIcon } from './icons/PlusIcon';
import { ClipboardUserIcon } from './icons/ClipboardUserIcon';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import SupervisionForm from './SupervisionForm';
import SupervisionPrintout from './SupervisionPrintout';

interface SupervisionPageProps {
  supervisionRecords: SupervisionRecord[];
  personnelList: Personnel[];
  settings: Settings;
  onSave: (record: Omit<SupervisionRecord, 'id'> | SupervisionRecord) => void;
  onDelete: (recordId: string) => void;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

const SupervisionPage: React.FC<SupervisionPageProps> = ({ supervisionRecords, personnelList, settings, onSave, onDelete, addToast }) => {
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<SupervisionRecord | null>(null);
  const [printingRecord, setPrintingRecord] = useState<SupervisionRecord | null>(null);

  const handleAdd = () => {
    setEditingRecord(null);
    setIsFormModalOpen(true);
  };

  const handleEdit = (record: SupervisionRecord) => {
    setEditingRecord(record);
    setIsFormModalOpen(true);
  };

  const handleDelete = (recordId: string) => {
    if (window.confirm('هل أنت متأكد من حذف بيان الإشراف هذا؟')) {
      onDelete(recordId);
      addToast('تم حذف البيان بنجاح.', 'error');
    }
  };

  const handlePrint = (record: SupervisionRecord) => {
    setPrintingRecord(record);
    setIsPrintModalOpen(true);
  };

  const handleSave = (recordData: Omit<SupervisionRecord, 'id'> | SupervisionRecord) => {
    onSave(recordData);
    addToast('id' in recordData ? 'تم تحديث البيان بنجاح.' : 'تم إنشاء البيان بنجاح.');
    setIsFormModalOpen(false);
  };

  const sortedRecords = useMemo(() => {
    return [...supervisionRecords].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [supervisionRecords]);

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">بيانات الإشراف اليومي</h1>
        <button onClick={handleAdd} className="btn btn-primary">
          <PlusIcon className="w-5 h-5 me-2" />
          <span>إضافة بيان إشراف</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        {sortedRecords.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right text-slate-500">
              <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                <tr>
                  <th scope="col" className="px-6 py-3">التاريخ</th>
                  <th scope="col" className="px-6 py-3">اليوم</th>
                  <th scope="col" className="px-6 py-3">الأسبوع الدراسي</th>
                  <th scope="col" className="px-6 py-3">عدد المشرفين</th>
                  <th scope="col" className="px-6 py-3 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {sortedRecords.map(record => (
                  <tr key={record.id} className="bg-white border-b hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {new Date(record.date).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </td>
                    <td className="px-6 py-4">{record.day}</td>
                    <td className="px-6 py-4">{record.academicWeek}</td>
                    <td className="px-6 py-4">{record.supervisors.length}</td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                       <button onClick={() => handlePrint(record)} title="عرض وطباعة" className="p-2 text-slate-500 hover:text-primary-600 rounded-full hover:bg-primary-100 transition-colors"><DownloadIcon className="h-5 w-5" /></button>
                       <button onClick={() => handleEdit(record)} title="تعديل" className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100 transition-colors"><EditIcon className="h-5 w-5" /></button>
                       <button onClick={() => handleDelete(record.id)} title="حذف" className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-red-100 transition-colors"><TrashIcon className="h-5 w-5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16">
            <ClipboardUserIcon className="mx-auto h-12 w-12 text-slate-400" />
            <h3 className="mt-2 text-lg font-medium text-slate-900">لا توجد بيانات إشراف محفوظة</h3>
            <p className="mt-1 text-sm text-slate-500">ابدأ بإضافة بيان إشراف جديد ليظهر في هذه القائمة.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} size="xl">
        <SupervisionForm
          onSave={handleSave}
          onCancel={() => setIsFormModalOpen(false)}
          initialData={editingRecord}
          settings={settings}
          personnelList={personnelList}
        />
      </Modal>
      
      <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} size="xl">
        {printingRecord && (
          <SupervisionPrintout
            record={printingRecord}
            settings={settings}
            personnelList={personnelList}
            onClose={() => setIsPrintModalOpen(false)}
          />
        )}
      </Modal>
    </div>
  );
};

export default SupervisionPage;
