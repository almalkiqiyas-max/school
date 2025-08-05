
import React, { useState, useMemo } from 'react';
import { Team, Personnel, Settings, MeetingMinute } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { UsersIcon } from './icons/UsersIcon';
import { EditIcon } from './icons/EditIcon';
import { CloseIcon } from './icons/CloseIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import TeamDetail from './TeamDetail';
import Modal from './Modal';
import TeamForm from './TeamForm';

interface TeamsPageProps {
  teams: Team[];
  personnelList: Personnel[];
  settings: Settings;
  onSaveTeam: (team: Omit<Team, 'id'> | Team) => void;
  onDeleteTeam: (teamId: string) => void;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

const TeamsPage: React.FC<TeamsPageProps> = ({ 
  teams, 
  personnelList, 
  settings, 
  onSaveTeam, 
  onDeleteTeam,
  addToast,
}) => {
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleEdit = (team: Team) => {
    setEditingTeam(team);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingTeam(null);
    setIsModalOpen(true);
  };

  const handleSave = (teamData: Omit<Team, 'id'> | Team) => {
    onSaveTeam(teamData);
    if (selectedTeam && 'id' in teamData && selectedTeam.id === teamData.id) {
        const updatedTeam = teams.find(t => t.id === teamData.id) || teamData;
        setSelectedTeam(updatedTeam as Team);
    }
    setIsModalOpen(false);
  };
  
  const handleDelete = (teamId: string) => {
    onDeleteTeam(teamId);
    if(selectedTeam?.id === teamId) {
        setSelectedTeam(null);
    }
  }

  const handleSaveMinute = (teamId: string, minute: Omit<MeetingMinute, 'id'> | MeetingMinute) => {
      const team = teams.find(t => t.id === teamId);
      if (!team) return;

      let updatedMinutes;
      const isEdit = 'id' in minute;
      if(isEdit) {
          updatedMinutes = team.minutes.map(m => m.id === minute.id ? minute : m);
      } else {
          const newMinute = { ...minute, id: `m_${Date.now()}` };
          updatedMinutes = [...team.minutes, newMinute];
      }
      const updatedTeam = { ...team, minutes: updatedMinutes };
      onSaveTeam(updatedTeam);
      addToast(isEdit ? 'تم تحديث المحضر' : 'تم إضافة محضر جديد');
  }
  
  const handleDeleteMinute = (teamId: string, minuteId: string) => {
    const team = teams.find(t => t.id === teamId);
    if (!team) return;
    if (window.confirm('هل أنت متأكد من حذف هذا المحضر؟')) {
        const updatedMinutes = team.minutes.filter(m => m.id !== minuteId);
        const updatedTeam = { ...team, minutes: updatedMinutes };
        onSaveTeam(updatedTeam);
        addToast('تم حذف المحضر', 'error');
    }
  }

  const currentTeam = useMemo(() => {
    if (!selectedTeam) return null;
    return teams.find(c => c.id === selectedTeam.id) || null;
  }, [selectedTeam, teams]);


  if (currentTeam) {
    return (
      <TeamDetail
        team={currentTeam}
        personnelList={personnelList}
        settings={settings}
        onBack={() => setSelectedTeam(null)}
        onEdit={() => handleEdit(currentTeam)}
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
          <span>إضافة فريق</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {teams.map(team => (
          <div key={team.id} className="card flex flex-col group overflow-hidden">
            <div className="p-6 flex-grow">
              <p className="text-xs text-slate-500 mb-2">{team.referenceNumber}</p>
              <h3 className="text-xl font-bold text-slate-800 mb-2">{team.name}</h3>
              <div className="flex items-center text-slate-500 text-sm">
                <UsersIcon className="w-4 h-4 me-2" />
                <span>{team.members.length} أعضاء</span>
              </div>
            </div>
            <div className="bg-slate-50/70 border-t border-slate-200 p-3 flex justify-between items-center">
               <div className="flex items-center space-x-1 rtl:space-x-reverse opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <button onClick={() => handleEdit(team)} className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100 transition-colors" title="تعديل"><EditIcon className="h-5 w-5" /></button>
                  <button onClick={() => handleDelete(team.id)} className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-red-100 transition-colors" title="حذف"><CloseIcon className="h-5 w-5" /></button>
               </div>
               <button
                onClick={() => setSelectedTeam(team)}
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
          <TeamForm 
            onSave={handleSave}
            onCancel={() => setIsModalOpen(false)}
            initialData={editingTeam}
            personnelList={personnelList}
            settings={settings}
          />
      </Modal>
    </div>
  );
};

export default TeamsPage;