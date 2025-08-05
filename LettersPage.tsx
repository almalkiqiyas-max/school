import React, { useState, useMemo } from 'react';
import { Letter, Settings } from '../types';
import Modal from './Modal';
import { PlusIcon } from './icons/PlusIcon';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import LetterForm from './LetterForm';
import LetterPrintout from './LetterPrintout';
import { ExportIcon } from './icons/ExportIcon';

interface LettersPageProps {
  letters: Letter[];
  settings: Settings;
  onSave: (letter: Omit<Letter, 'id'> | Letter) => void;
  onDelete: (letterId: string) => void;
  onExport: (letters: Letter[], addToast: (message: string, type?: 'success' | 'error') => void) => void;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

const LettersPage: React.FC<LettersPageProps> = ({ letters, settings, onSave, onDelete, onExport, addToast }) => {
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [editingLetter, setEditingLetter] = useState<Letter | null>(null);
  const [printingLetter, setPrintingLetter] = useState<Letter | null>(null);

  const handleAdd = () => {
    setEditingLetter(null);
    setIsFormModalOpen(true);
  };

  const handleEdit = (letter: Letter) => {
    setEditingLetter(letter);
    setIsFormModalOpen(true);
  };

  const handleDelete = (letterId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا الخطاب؟ لا يمكن التراجع عن هذا الإجراء.')) {
      onDelete(letterId);
      addToast('تم حذف الخطاب بنجاح.', 'error');
    }
  };

  const handlePrint = (letter: Letter) => {
    setPrintingLetter(letter);
    setIsPrintModalOpen(true);
  };

  const handleSave = (letterData: Omit<Letter, 'id'> | Letter) => {
    onSave(letterData);
    addToast('id' in letterData ? 'تم تحديث الخطاب بنجاح.' : 'تم إنشاء الخطاب بنجاح.');
    setIsFormModalOpen(false);
  };

  const sortedLetters = useMemo(() => {
    return [...letters].sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime());
  }, [letters]);

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">سجل الخطابات</h1>
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <button onClick={() => onExport(sortedLetters, addToast)} className="btn btn-secondary" disabled={sortedLetters.length === 0}>
                <ExportIcon className="w-5 h-5 me-2"/>
                <span>تنزيل السجل</span>
            </button>
            <button onClick={handleAdd} className="btn btn-primary">
              <PlusIcon className="w-5 h-5 me-2" />
              <span>إنشاء خطاب جديد</span>
            </button>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        {sortedLetters.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right text-slate-500">
              <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                <tr>
                  <th scope="col" className="px-6 py-3">الرقم المرجعي</th>
                  <th scope="col" className="px-6 py-3">شأن الخطاب</th>
                  <th scope="col" className="px-6 py-3">موجه إلى</th>
                  <th scope="col" className="px-6 py-3">تاريخ الإنشاء</th>
                  <th scope="col" className="px-6 py-3 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {sortedLetters.map(letter => (
                  <tr key={letter.id} className="bg-white border-b hover:bg-slate-50">
                    <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                      {letter.referenceNumber}
                    </th>
                    <td className="px-6 py-4">{letter.subject}</td>
                    <td className="px-6 py-4">{letter.addresseeName}</td>
                    <td className="px-6 py-4">{new Date(letter.creationDate).toLocaleDateString('ar-EG')}</td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                       <button onClick={() => handlePrint(letter)} title="عرض وطباعة" className="p-2 text-slate-500 hover:text-primary-600 rounded-full hover:bg-primary-100 transition-colors"><DownloadIcon className="h-5 w-5" /></button>
                       <button onClick={() => handleEdit(letter)} title="تعديل" className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100 transition-colors"><EditIcon className="h-5 w-5" /></button>
                       <button onClick={() => handleDelete(letter.id)} title="حذف" className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-red-100 transition-colors"><TrashIcon className="h-5 w-5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-slate-400" />
            <h3 className="mt-2 text-lg font-medium text-slate-900">لا توجد خطابات محفوظة</h3>
            <p className="mt-1 text-sm text-slate-500">ابدأ بإنشاء خطاب جديد ليظهر في هذه القائمة.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} size="xl">
        <LetterForm
          onSave={handleSave}
          onCancel={() => setIsFormModalOpen(false)}
          initialData={editingLetter}
          settings={settings}
          addToast={addToast}
        />
      </Modal>

      <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} size="xl">
        {printingLetter && (
          <LetterPrintout
            letter={printingLetter}
            settings={settings}
            onClose={() => setIsPrintModalOpen(false)}
          />
        )}
      </Modal>

    </div>
  );
};

export default LettersPage;