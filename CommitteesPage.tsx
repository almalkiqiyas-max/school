
import React, { useState, useMemo } from 'react';
import { Committee, Personnel, Settings, MeetingMinute } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { UsersIcon } from './icons/UsersIcon';
import { EditIcon } from './icons/EditIcon';
import { CloseIcon } from './icons/CloseIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import CommitteeDetail from './CommitteeDetail';
import Modal from './Modal';
import CommitteeForm from './CommitteeForm';

interface CommitteesPageProps {
  committees: Committee[];
  personnelList: Personnel[];
  settings: Settings;
  onSaveCommittee: (committee: Omit<Committee, 'id'> | Committee) => void;
  onDeleteCommittee: (committeeId: string) => void;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

const CommitteesPage: React.FC<CommitteesPageProps> = ({ 
  committees, 
  personnelList, 
  settings, 
  onSaveCommittee, 
  onDeleteCommittee,
  addToast,
}) => {
  const [selectedCommittee, setSelectedCommittee] = useState<Committee | null>(null);
  const [editingCommittee, setEditingCommittee] = useState<Committee | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleEdit = (committee: Committee) => {
    setEditingCommittee(committee);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingCommittee(null);
    setIsModalOpen(true);
  };

  const handleSave = (committeeData: Omit<Committee, 'id'> | Committee) => {
    onSaveCommittee(committeeData);
    if (selectedCommittee && 'id' in committeeData && selectedCommittee.id === committeeData.id) {
        const updatedCommittee = committees.find(c => c.id === committeeData.id) || committeeData;
        setSelectedCommittee(updatedCommittee as Committee);
    }
    setIsModalOpen(false);
  };
  
  const handleDelete = (committeeId: string) => {
    onDeleteCommittee(committeeId);
    if(selectedCommittee?.id === committeeId) {
        setSelectedCommittee(null);
    }
  }

  const handleSaveMinute = (committeeId: string, minute: Omit<MeetingMinute, 'id'> | MeetingMinute) => {
      const committee = committees.find(c => c.id === committeeId);
      if (!committee) return;

      let updatedMinutes;
      const isEdit = 'id' in minute;
      if(isEdit) {
          updatedMinutes = committee.minutes.map(m => m.id === minute.id ? minute : m);
      } else {
          const newMinute = { ...minute, id: `m_${Date.now()}` };
          updatedMinutes = [...committee.minutes, newMinute];
      }
      const updatedCommittee = { ...committee, minutes: updatedMinutes };
      onSaveCommittee(updatedCommittee);
      addToast(isEdit ? 'تم تحديث المحضر' : 'تم إضافة محضر جديد');
  }
  
  const handleDeleteMinute = (committeeId: string, minuteId: string) => {
    const committee = committees.find(c => c.id === committeeId);
    if (!committee) return;
    if (window.confirm('هل أنت متأكد من حذف هذا المحضر؟')) {
        const updatedMinutes = committee.minutes.filter(m => m.id !== minuteId);
        const updatedCommittee = { ...committee, minutes: updatedMinutes };
        onSaveCommittee(updatedCommittee);
        addToast('تم حذف المحضر', 'error');
    }
  }

  const currentCommittee = useMemo(() => {
    if (!selectedCommittee) return null;
    return committees.find(c => c.id === selectedCommittee.id) || null;
  }, [selectedCommittee, committees]);


  if (currentCommittee) {
    return (
      <CommitteeDetail
        committee={currentCommittee}
        personnelList={personnelList}
        settings={settings}
        onBack={() => setSelectedCommittee(null)}
        onEdit={() => handleEdit(currentCommittee)}
        onSaveMinute={handleSaveMinute}
        onDeleteMinute={handleDeleteMinute}
      />
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="flex justify-end mb-6">
        <button
          onClick={handleAdd}
          className="btn btn-primary"
        >
          <PlusIcon className="w-5 h-5 me-2" />
          <span>إضافة لجنة</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {committees.map(committee => (
          <div key={committee.id} className="card flex flex-col group overflow-hidden">
            <div className="p-6 flex-grow">
              <p className="text-xs text-slate-500 mb-2">{committee.referenceNumber}</p>
              <h3 className="text-xl font-bold text-slate-800 mb-2">{committee.name}</h3>
              <div className="flex items-center text-slate-500 text-sm">
                <UsersIcon className="w-4 h-4 me-2" />
                <span>{committee.members.length} أعضاء</span>
              </div>
            </div>
            <div className="bg-slate-50/70 border-t border-slate-200 p-3 flex justify-between items-center">
               <div className="flex items-center space-x-1 rtl:space-x-reverse opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <button onClick={() => handleEdit(committee)} className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100 transition-colors" title="تعديل"><EditIcon className="h-5 w-5" /></button>
                  <button onClick={() => handleDelete(committee.id)} className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-red-100 transition-colors" title="حذف"><CloseIcon className="h-5 w-5" /></button>
               </div>
               <button
                onClick={() => setSelectedCommittee(committee)}
                className="flex items-center text-sm font-semibold text-primary-700 hover:text-primary-800 transition-colors"
              >
                <span>عرض التفاصيل</span>
                <ChevronRightIcon className="h-5 w-5 ms-1 transform rtl:-scale-x-100 group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
          <CommitteeForm 
            onSave={handleSave}
            onCancel={() => setIsModalOpen(false)}
            initialData={editingCommittee}
            personnelList={personnelList}
            settings={settings}
          />
      </Modal>
    </div>
  );
};

export default CommitteesPage;