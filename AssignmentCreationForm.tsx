
import React, { useState, useMemo } from 'react';
import { Personnel, Settings, AssignmentTemplate } from '../types';

interface AssignmentCreationFormProps {
  onCancel: () => void;
  onCreate: (template: AssignmentTemplate, person: Personnel) => void;
  personnelList: Personnel[];
  settings: Settings;
}

const AssignmentCreationForm: React.FC<AssignmentCreationFormProps> = ({ onCancel, onCreate, personnelList, settings }) => {
  const [type, setType] = useState<'teacher' | 'admin'>('admin');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [selectedPersonnelId, setSelectedPersonnelId] = useState('');

  const availableTemplates = useMemo(() => {
    return settings.assignmentTemplates.filter(t => t.type === type);
  }, [settings.assignmentTemplates, type]);
  
  const availablePersonnel = useMemo(() => {
      const roles = type === 'admin' ? settings.adminRoles : settings.teacherRoles;
      return personnelList.filter(p => roles.includes(p.role) && !p.disabledOn);
  }, [personnelList, settings, type]);

  const handleTypeChange = (newType: 'teacher' | 'admin') => {
      setType(newType);
      setSelectedTemplateId('');
      setSelectedPersonnelId('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const template = availableTemplates.find(t => t.id === selectedTemplateId);
    const person = availablePersonnel.find(p => p.id === selectedPersonnelId);
    if (template && person) {
      onCreate(template, person);
    }
  };
  
  return (
    <form onSubmit={handleSubmit} className="p-4">
      <h2 className="text-2xl font-bold text-slate-800 mb-6">إنشاء تكليف جديد</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">1. اختر نوع الكادر</label>
           <div className="flex items-center space-x-2 rtl:space-x-reverse bg-slate-100 p-1 rounded-lg w-full">
                <button type="button" onClick={() => handleTypeChange('admin')} className={`flex-1 px-3 py-1.5 rounded-md text-sm font-semibold flex items-center justify-center ${type === 'admin' ? 'bg-white shadow-sm text-primary-700' : 'text-slate-600 hover:bg-white/50'}`}>
                    كادر إداري
                </button>
               <button type="button" onClick={() => handleTypeChange('teacher')} className={`flex-1 px-3 py-1.5 rounded-md text-sm font-semibold flex items-center justify-center ${type === 'teacher' ? 'bg-white shadow-sm text-primary-700' : 'text-slate-600 hover:bg-white/50'}`}>
                    كادر تعليمي
                </button>
           </div>
        </div>

        <div>
          <label htmlFor="template" className="block text-sm font-medium text-slate-700 mb-1">2. اختر قالب التكليف</label>
          <select id="template" value={selectedTemplateId} onChange={(e) => setSelectedTemplateId(e.target.value)} className="input-field" required>
            <option value="" disabled>-- اختر قالب --</option>
            {availableTemplates.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="personnel" className="block text-sm font-medium text-slate-700 mb-1">3. اختر المنسوب</label>
          <select id="personnel" value={selectedPersonnelId} onChange={(e) => setSelectedPersonnelId(e.target.value)} className="input-field" required>
            <option value="" disabled>-- اختر منسوب --</option>
            {availablePersonnel.map(p => <option key={p.id} value={p.id}>{p.name} - ({p.role})</option>)}
          </select>
        </div>
      </div>
      <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-6 mt-6 border-t">
        <button type="button" onClick={onCancel} className="btn btn-secondary">إلغاء</button>
        <button type="submit" className="btn btn-primary" disabled={!selectedTemplateId || !selectedPersonnelId}>إنشاء وحفظ التكليف</button>
      </div>
    </form>
  );
};

export default AssignmentCreationForm;