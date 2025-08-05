
import React, { useState, useMemo } from 'react';
import { Report, Settings } from '../types';
import Modal from './Modal';
import { PlusIcon } from './icons/PlusIcon';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import ReportForm from './ReportForm';
import ReportPrintout from './ReportPrintout';

interface ReportsPageProps {
  reports: Report[];
  settings: Settings;
  onSave: (report: Omit<Report, 'id'> | Report) => void;
  onDelete: (reportId: string) => void;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

const ReportsPage: React.FC<ReportsPageProps> = ({ reports, settings, onSave, onDelete, addToast }) => {
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [editingReport, setEditingReport] = useState<Report | null>(null);
  const [printingReport, setPrintingReport] = useState<Report | null>(null);

  const handleAdd = () => {
    setEditingReport(null);
    setIsFormModalOpen(true);
  };

  const handleEdit = (report: Report) => {
    setEditingReport(report);
    setIsFormModalOpen(true);
  };

  const handleDelete = (reportId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا التقرير؟ لا يمكن التراجع عن هذا الإجراء.')) {
      onDelete(reportId);
      addToast('تم حذف التقرير بنجاح.', 'error');
    }
  };

  const handlePrint = (report: Report) => {
    setPrintingReport(report);
    setIsPrintModalOpen(true);
  };

  const handleSave = (reportData: Omit<Report, 'id'> | Report) => {
    onSave(reportData);
    addToast('id' in reportData ? 'تم تحديث التقرير بنجاح.' : 'تم إنشاء التقرير بنجاح.');
    setIsFormModalOpen(false);
  };

  const sortedReports = useMemo(() => {
    return [...reports].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [reports]);

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">سجل التقارير</h1>
        <button onClick={handleAdd} className="btn btn-primary">
          <PlusIcon className="w-5 h-5 me-2" />
          <span>إضافة تقرير جديد</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        {sortedReports.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right text-slate-500">
              <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                <tr>
                  <th scope="col" className="px-6 py-3">عنوان التقرير</th>
                  <th scope="col" className="px-6 py-3">المجال</th>
                  <th scope="col" className="px-6 py-3">التاريخ</th>
                  <th scope="col" className="px-6 py-3">معد التقرير</th>
                  <th scope="col" className="px-6 py-3 text-center">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {sortedReports.map(report => (
                  <tr key={report.id} className="bg-white border-b hover:bg-slate-50">
                    <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                      {report.title}
                    </th>
                    <td className="px-6 py-4">{report.domain}</td>
                    <td className="px-6 py-4">{new Date(report.date).toLocaleDateString('ar-EG')}</td>
                    <td className="px-6 py-4">{report.creatorName}</td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                       <button onClick={() => handlePrint(report)} title="عرض وطباعة" className="p-2 text-slate-500 hover:text-primary-600 rounded-full hover:bg-primary-100 transition-colors"><DownloadIcon className="h-5 w-5" /></button>
                       <button onClick={() => handleEdit(report)} title="تعديل" className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100 transition-colors"><EditIcon className="h-5 w-5" /></button>
                       <button onClick={() => handleDelete(report.id)} title="حذف" className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-red-100 transition-colors"><TrashIcon className="h-5 w-5" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-slate-400" />
            <h3 className="mt-2 text-lg font-medium text-slate-900">لا توجد تقارير محفوظة</h3>
            <p className="mt-1 text-sm text-slate-500">ابدأ بإنشاء تقرير جديد ليظهر في هذه القائمة.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isFormModalOpen} onClose={() => setIsFormModalOpen(false)} size="lg">
        <ReportForm
          onSave={handleSave}
          onCancel={() => setIsFormModalOpen(false)}
          initialData={editingReport}
          settings={settings}
          addToast={addToast}
        />
      </Modal>

      <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} size="xl">
        {printingReport && (
          <ReportPrintout
            report={printingReport}
            settings={settings}
            onClose={() => setIsPrintModalOpen(false)}
          />
        )}
      </Modal>

    </div>
  );
};

export default ReportsPage;
