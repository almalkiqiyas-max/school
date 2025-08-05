
import React, { useState, useMemo } from 'react';
import { Personnel, Settings, AssignmentTemplate, CreatedAssignment } from '../types';
import Modal from './Modal';
import { PlusIcon } from './icons/PlusIcon';
import { ClipboardCheckIcon } from './icons/ClipboardCheckIcon';
import AssignmentCreationForm from './AssignmentCreationForm';
import GeneratedAssignmentLetter from './GeneratedAssignmentLetter';
import { TrashIcon } from './icons/TrashIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { ClipboardListIcon } from './icons/ClipboardListIcon';
import AssignmentTasksPrintout from './AssignmentTasksPrintout';


interface AssignmentsPageProps {
  personnelList: Personnel[];
  settings: Settings;
  createdAssignments: CreatedAssignment[];
  onSave: (assignment: Omit<CreatedAssignment, 'id' | 'status' | 'endDate'>) => CreatedAssignment;
  onDelete: (assignmentId: string) => void;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

type LetterData = {
  template: AssignmentTemplate,
  person: Personnel
}

const AssignmentsPage: React.FC<AssignmentsPageProps> = ({ personnelList, settings, createdAssignments, onSave, onDelete, addToast }) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [generatedLetter, setGeneratedLetter] = useState<LetterData | null>(null);
  const [tasksToView, setTasksToView] = useState<LetterData | null>(null);
  
  const handleSaveAndShowLetter = (template: AssignmentTemplate, person: Personnel) => {
      onSave({
        personnelId: person.id,
        templateId: template.id,
        assignmentName: template.name,
        personnelName: person.name,
        creationDate: new Date().toISOString()
      });
      setGeneratedLetter({ template, person });
      setIsCreateModalOpen(false);
      addToast('تم حفظ التكليف بنجاح.', 'success');
  };

  const handleViewLetter = (assignment: CreatedAssignment) => {
      const template = settings.assignmentTemplates.find(t => t.id === assignment.templateId);
      const person = personnelList.find(p => p.id === assignment.personnelId);

      if (template && person) {
          setGeneratedLetter({ template, person });
      } else {
          addToast('لا يمكن العثور على القالب أو الموظف لهذا التكليف.', 'error');
      }
  };

  const handleViewTasks = (assignment: CreatedAssignment) => {
      const template = settings.assignmentTemplates.find(t => t.id === assignment.templateId);
      const person = personnelList.find(p => p.id === assignment.personnelId);

      if (template && person) {
          setTasksToView({ template, person });
      } else {
          addToast('لا يمكن العثور على القالب أو الموظف لهذا التكليف.', 'error');
      }
  };
  
  const handleDeleteAssignment = (assignmentId: string) => {
      if(window.confirm('هل أنت متأكد من حذف هذا التكليف؟ لا يمكن التراجع عن هذا الإجراء.')) {
          onDelete(assignmentId);
          addToast('تم حذف التكليف.', 'error');
      }
  }
  
  const sortedAssignments = useMemo(() => {
    return [...createdAssignments].sort((a, b) => new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime());
  }, [createdAssignments]);


  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">سجل التكليفات المدرسية</h1>
        <button 
          onClick={() => setIsCreateModalOpen(true)}
          className="btn btn-primary"
        >
          <PlusIcon className="w-5 h-5 me-2" />
          <span>إنشاء تكليف جديد</span>
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        {sortedAssignments.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right text-slate-500">
                <thead className="text-xs text-slate-700 uppercase bg-slate-50">
                    <tr>
                        <th scope="col" className="px-6 py-3">اسم التكليف</th>
                        <th scope="col" className="px-6 py-3">اسم المنسوب</th>
                        <th scope="col" className="px-6 py-3">الحالة</th>
                        <th scope="col" className="px-6 py-3">تاريخ الإنشاء</th>
                        <th scope="col" className="px-6 py-3 text-center">إجراءات</th>
                    </tr>
                </thead>
                <tbody>
                    {sortedAssignments.map(assignment => (
                        <tr key={assignment.id} className="bg-white border-b hover:bg-slate-50">
                            <th scope="row" className="px-6 py-4 font-medium text-slate-900 whitespace-nowrap">
                                {assignment.assignmentName}
                            </th>
                            <td className="px-6 py-4">
                                {assignment.personnelName}
                            </td>
                            <td className="px-6 py-4">
                                {assignment.status === 'active' ? (
                                    <span className="px-2 py-1 text-xs font-semibold leading-5 text-green-800 bg-green-100 rounded-full">
                                        ساري
                                    </span>
                                ) : (
                                    <div className="flex flex-col items-start">
                                        <span className="px-2 py-1 text-xs font-semibold leading-5 text-slate-800 bg-slate-100 rounded-full">
                                            منتهي
                                        </span>
                                         <span className="text-xs text-slate-500 mt-1">
                                            {assignment.endDate ? new Date(assignment.endDate).toLocaleDateString('ar-EG') : ''}
                                        </span>
                                    </div>
                                )}
                            </td>
                            <td className="px-6 py-4">
                                {new Date(assignment.creationDate).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}
                            </td>
                            <td className="px-6 py-4 text-center space-x-2 rtl:space-x-reverse whitespace-nowrap">
                                <button onClick={() => handleViewTasks(assignment)} title="عرض المهام" className="font-medium text-teal-600 hover:text-teal-800 inline-flex items-center px-2 py-1">
                                   <ClipboardListIcon className="w-4 h-4 ms-2"/> عرض المهام
                                </button>
                                <button onClick={() => handleViewLetter(assignment)} title="عرض قرار التكليف" className="font-medium text-primary-600 hover:text-primary-800 inline-flex items-center px-2 py-1">
                                  <DownloadIcon className="w-4 h-4 ms-2"/> عرض القرار
                                </button>
                                <button onClick={() => handleDeleteAssignment(assignment.id)} title="حذف التكليف" className="font-medium text-red-600 hover:text-red-800 inline-flex items-center px-2 py-1">
                                  <TrashIcon className="w-4 h-4 ms-2"/> حذف
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16">
            <ClipboardCheckIcon className="mx-auto h-12 w-12 text-slate-400" />
            <h3 className="mt-2 text-lg font-medium text-slate-900">لا توجد تكليفات محفوظة</h3>
            <p className="mt-1 text-sm text-slate-500">ابدأ بإنشاء تكليف جديد ليظهر في هذه القائمة.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)}>
        <AssignmentCreationForm 
            onCancel={() => setIsCreateModalOpen(false)}
            onCreate={handleSaveAndShowLetter}
            personnelList={personnelList}
            settings={settings}
        />
      </Modal>

      <Modal isOpen={!!generatedLetter} onClose={() => setGeneratedLetter(null)} size="lg">
          {generatedLetter && (
              <GeneratedAssignmentLetter
                template={generatedLetter.template}
                person={generatedLetter.person}
                settings={settings}
                onClose={() => setGeneratedLetter(null)}
              />
          )}
      </Modal>

      <Modal isOpen={!!tasksToView} onClose={() => setTasksToView(null)} size="lg">
        {tasksToView && (
            <AssignmentTasksPrintout
              template={tasksToView.template}
              person={tasksToView.person}
              settings={settings}
              onClose={() => setTasksToView(null)}
            />
        )}
      </Modal>
    </div>
  );
};

export default AssignmentsPage;