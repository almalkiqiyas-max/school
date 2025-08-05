import React, { useState, useMemo } from 'react';
import { Committee, Personnel, Settings, MeetingMinute, MemberRole } from '../types';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { ClipboardListIcon } from './icons/ClipboardListIcon';
import { UsersIcon } from './icons/UsersIcon';
import { PrintIcon } from './icons/PrintIcon';
import { PlusIcon } from './icons/PlusIcon';
import { EditIcon } from './icons/EditIcon';
import { CloseIcon } from './icons/CloseIcon';
import Modal from './Modal';
import MeetingMinuteForm from './MeetingMinuteForm';
import MeetingMinutePrintout from './MeetingMinutePrintout';
import CollectiveAssignmentLetter from './CollectiveAssignmentLetter';

interface CommitteeDetailProps {
  committee: Committee;
  personnelList: Personnel[];
  settings: Settings;
  onBack: () => void;
  onEdit: () => void;
  onSaveMinute: (committeeId: string, minute: Omit<MeetingMinute, 'id'> | MeetingMinute) => void;
  onDeleteMinute: (committeeId: string, minuteId: string) => void;
}

const CommitteeDetail: React.FC<CommitteeDetailProps> = ({ committee, personnelList, settings, onBack, onEdit, onSaveMinute, onDeleteMinute }) => {
  const [isCollectiveLetterModalOpen, setIsCollectiveLetterModalOpen] = useState(false);
  const [isMinuteModalOpen, setIsMinuteModalOpen] = useState(false);
  const [editingMinute, setEditingMinute] = useState<MeetingMinute | null>(null);
  const [viewingMinute, setViewingMinute] = useState<MeetingMinute | null>(null);

  const members = useMemo(() => {
    const roleOrder: Record<MemberRole, number> = {
        [MemberRole.CHAIRMAN]: 1,
        [MemberRole.VICE_CHAIRMAN]: 2,
        [MemberRole.RAPPORTEUR]: 3,
        [MemberRole.MEMBER]: 4,
    };

    return committee.members.map(member => {
      const person = personnelList.find(p => p.id === member.personnelId);
      return person ? { ...person, committeeRole: member.role } : null;
    })
    .filter((p): p is Personnel & { committeeRole: MemberRole } => p !== null)
    .sort((a, b) => roleOrder[a.committeeRole] - roleOrder[b.committeeRole]);
  }, [committee.members, personnelList]);
  
  const handleAddMinute = () => {
    setEditingMinute(null);
    setIsMinuteModalOpen(true);
  };
  
  const handleEditMinute = (minute: MeetingMinute) => {
    setEditingMinute(minute);
    setIsMinuteModalOpen(true);
  };

  const handleSaveMinuteForm = (minuteData: Omit<MeetingMinute, 'id'> | MeetingMinute) => {
    onSaveMinute(committee.id, minuteData);
    setIsMinuteModalOpen(false);
  }

  const sortedMinutes = useMemo(() => {
    return [...(committee.minutes || [])].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [committee.minutes]);

  return (
    <div className="animate-fade-in">
      <header className="flex items-center justify-between mb-8">
          <button onClick={onBack} className="flex items-center text-primary-700 font-semibold hover:text-primary-800 transition-colors">
            <ChevronRightIcon className="h-6 w-6 transform -scale-x-100 me-2" />
            <span>العودة إلى قائمة اللجان</span>
          </button>
           <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <button onClick={() => setIsCollectiveLetterModalOpen(true)} className="btn btn-secondary" disabled={members.length === 0}>
                    <PrintIcon className="h-5 w-5 me-2" />
                    <span>طباعة قرار التشكيل</span>
                </button>
                <button onClick={onEdit} className="btn btn-secondary">
                    <EditIcon className="h-5 w-5 me-2" />
                    <span>تعديل اللجنة</span>
                </button>
            </div>
      </header>
      
      <main className="space-y-8">
        <div className="bg-white p-6 rounded-lg border border-slate-200">
            <p className="text-sm text-slate-500">{committee.referenceNumber}</p>
            <h2 className="text-3xl font-bold text-slate-800">{committee.name}</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
                <div className="bg-white rounded-lg border border-slate-200">
                    <div className="p-5 border-b border-slate-200">
                        <h3 className="text-xl font-bold text-slate-800 flex items-center"><UsersIcon className="w-6 h-6 me-3 text-primary-700" />أعضاء اللجنة ({members.length})</h3>
                    </div>
                    <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {members.map(member => (
                            <div key={member.id} className="bg-slate-50 rounded-lg p-3 flex items-center justify-between border">
                                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                                    <img src={member.avatarUrl} alt={member.name} className="h-12 w-12 rounded-full object-cover" />
                                    <div>
                                        <p className="font-bold text-slate-800">{member.name}</p>
                                        <p className="text-sm font-semibold text-primary-700">{member.committeeRole}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-lg border border-slate-200">
                    <div className="p-5 border-b border-slate-200 flex justify-between items-center">
                        <h3 className="text-xl font-bold text-slate-800 flex items-center"><ClipboardListIcon className="w-6 h-6 me-3 text-primary-700" />محاضر الاجتماعات</h3>
                        <button onClick={handleAddMinute} className="btn btn-secondary py-1 px-3 text-sm">
                            <PlusIcon className="w-4 h-4 me-1" />
                            <span>إضافة محضر</span>
                        </button>
                    </div>
                    <div className="p-5 space-y-3">
                         {sortedMinutes.length > 0 ? sortedMinutes.map(minute => (
                             <div key={minute.id} className="bg-slate-50 p-4 rounded-lg group border border-slate-200 flex justify-between items-center">
                                <div onClick={() => setViewingMinute(minute)} className="cursor-pointer flex-grow">
                                    <span className="font-semibold text-slate-700">{minute.title}</span> - <span className="text-sm text-slate-500">{new Date(minute.date).toLocaleDateString('ar-EG')}</span>
                                </div>
                                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                                    <button onClick={(e) => { e.preventDefault(); handleEditMinute(minute);}} className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100" title="تعديل"><EditIcon className="h-4 w-4" /></button>
                                    <button onClick={(e) => { e.preventDefault(); onDeleteMinute(committee.id, minute.id);}} className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-red-100" title="حذف"><CloseIcon className="h-4 w-4" /></button>
                                </div>
                             </div>
                         )) : <p className="text-slate-500 text-center py-4">لا توجد محاضر اجتماعات مسجلة.</p>}
                    </div>
                </div>
            </div>
            
            <div className="space-y-8">
                <div className="bg-white rounded-lg border border-slate-200">
                    <div className="p-5 border-b border-slate-200">
                         <h3 className="text-xl font-bold text-slate-800 flex items-center"><ClipboardListIcon className="w-6 h-6 me-3 text-primary-700" />مهام اللجنة</h3>
                    </div>
                    <div className="p-5">
                        {committee.tasks.length > 0 ? (
                            <div className="space-y-3 text-slate-700">
                                {committee.tasks.map((task, index) => (
                                    <div key={index} className="flex items-start">
                                        <span className="text-primary-700 font-bold me-2">•</span>
                                        <p className="flex-1">{task}</p>
                                    </div>
                                ))}
                            </div>
                        ) : <p className="text-slate-500">لا توجد مهام محددة لهذه اللجنة.</p>}
                    </div>
                </div>
            </div>
        </div>
      </main>
      
      {isCollectiveLetterModalOpen && (
          <Modal isOpen={isCollectiveLetterModalOpen} onClose={() => setIsCollectiveLetterModalOpen(false)} size="lg">
              <CollectiveAssignmentLetter
                committeeOrTeam={committee}
                members={members}
                settings={settings}
                onClose={() => setIsCollectiveLetterModalOpen(false)}
               />
          </Modal>
      )}

      {isMinuteModalOpen && (
           <Modal isOpen={isMinuteModalOpen} onClose={() => setIsMinuteModalOpen(false)} size="xl">
              <MeetingMinuteForm
                onSave={handleSaveMinuteForm}
                onCancel={() => setIsMinuteModalOpen(false)}
                initialData={editingMinute}
                members={members.map(m => ({id: m.id, name: m.name, role: m.committeeRole}))}
              />
           </Modal>
      )}

      {viewingMinute && (
        <Modal isOpen={!!viewingMinute} onClose={() => setViewingMinute(null)} size="xl">
            <MeetingMinutePrintout
                minute={viewingMinute}
                committeeOrTeam={committee}
                personnelList={personnelList}
                settings={settings}
                onClose={() => setViewingMinute(null)}
            />
        </Modal>
      )}
    </div>
  );
};

export default CommitteeDetail;
