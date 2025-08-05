
import React, { useState, useEffect, useMemo } from 'react';
import { Committee, Personnel, Settings, CommitteeCategory, CommitteeMember, MemberRole } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { CloseIcon } from './icons/CloseIcon';

interface CommitteeFormProps {
  onSave: (committee: Omit<Committee, 'id'> | Committee) => void;
  onCancel: () => void;
  initialData: Committee | null;
  personnelList: Personnel[];
  settings: Settings;
}

const CommitteeForm: React.FC<CommitteeFormProps> = ({ onSave, onCancel, initialData, personnelList, settings }) => {
  const [selectedCategory, setSelectedCategory] = useState<CommitteeCategory | null>(null);
  const [name, setName] = useState('');
  const [referenceNumber, setReferenceNumber] = useState('');
  const [tasks, setTasks] = useState<string[]>(['']);
  const [members, setMembers] = useState<CommitteeMember[]>([]);

  useEffect(() => {
    if (initialData) {
      const category = settings.committeeCategories.find(c => c.name === initialData.category);
      setSelectedCategory(category || null);
      setName(initialData.name);
      setReferenceNumber(initialData.referenceNumber);
      setTasks(initialData.tasks.length > 0 ? initialData.tasks : ['']);
      setMembers(initialData.members);
    } else {
      const suggestedRef = `ل/${settings.academicYear.split('-')[0]}/${new Date().getFullYear()}-${Math.floor(Math.random()*100)}`;
      setReferenceNumber(suggestedRef);
      setName('');
      setTasks(['']);
      setMembers([]);
      setSelectedCategory(null);
    }
  }, [initialData, settings]);
  
  const handleCategorySelect = (categoryId: string) => {
      const category = settings.committeeCategories.find(c => c.id === categoryId);
      if (category) {
          setSelectedCategory(category);
          setName(category.name); // Default name to category name
          setTasks(category.tasks.length > 0 ? [...category.tasks] : ['']);
      }
  }

  const handleTaskChange = (index: number, value: string) => {
    const newTasks = [...tasks];
    newTasks[index] = value;
    setTasks(newTasks);
  };

  const addTask = () => setTasks([...tasks, '']);
  const removeTask = (index: number) => {
    if (tasks.length > 1) {
      setTasks(tasks.filter((_, i) => i !== index));
    }
  };

  const handleMemberToggle = (personnelId: string, isChecked: boolean) => {
    if (isChecked) {
        setMembers(prev => [...prev, { personnelId, role: MemberRole.MEMBER }]);
    } else {
        setMembers(prev => prev.filter(m => m.personnelId !== personnelId));
    }
  };

  const handleRoleChange = (personnelId: string, role: MemberRole) => {
    setMembers(prev => prev.map(m => m.personnelId === personnelId ? { ...m, role } : m));
  };
  
  const membersMap = useMemo(() => new Map(members.map(m => [m.personnelId, m])), [members]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!initialData && !selectedCategory) {
        alert("الرجاء اختيار تصنيف للجنة أولاً.");
        return;
    }

    const finalTasks = tasks.map(t => t.trim()).filter(t => t);
    const committeeData = { 
        category: initialData?.category || selectedCategory!.name,
        name,
        referenceNumber, 
        tasks: finalTasks, 
        members, 
        minutes: initialData?.minutes || [] 
    };
    
    if (initialData) {
      onSave({ ...initialData, ...committeeData });
    } else {
      onSave(committeeData);
    }
  };

  if (!initialData && !selectedCategory) {
    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold text-slate-800 mb-4">إضافة لجنة جديدة</h2>
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-1">الخطوة 1: اختر تصنيف اللجنة</label>
              <select 
                id="category"
                onChange={(e) => handleCategorySelect(e.target.value)} 
                className="input-field"
                defaultValue=""
              >
                  <option value="" disabled>-- اختر تصنيف --</option>
                  {settings.committeeCategories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
              </select>
            </div>
             <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 mt-4 border-t border-slate-200">
                <button type="button" onClick={onCancel} className="btn btn-secondary">إلغاء</button>
             </div>
        </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[80vh] flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800">{initialData ? 'تعديل اللجنة' : `إضافة: ${selectedCategory?.name}`}</h2>
      
      <div className="flex-grow overflow-y-auto pr-4 -mr-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">اسم اللجنة (يمكن تخصيصه)</label>
              <input type="text" name="name" id="name" value={name} onChange={e => setName(e.target.value)} className="input-field" required />
            </div>
            <div>
              <label htmlFor="referenceNumber" className="block text-sm font-medium text-slate-700 mb-1">الرقم المرجعي</label>
              <input type="text" name="referenceNumber" id="referenceNumber" value={referenceNumber} onChange={e => setReferenceNumber(e.target.value)} className="input-field" required />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">مهام اللجنة (من القالب)</label>
            <div className="space-y-2">
                {tasks.map((task, index) => (
                    <div key={index} className="flex items-center space-x-2 rtl:space-x-reverse">
                        <input type="text" value={task} onChange={e => handleTaskChange(index, e.target.value)} className="input-field" placeholder={`مهمة ${index + 1}`} />
                        <button type="button" onClick={() => removeTask(index)} className="p-2 text-slate-400 hover:text-red-600 disabled:opacity-50" disabled={tasks.length <= 1}><CloseIcon className="w-5 h-5"/></button>
                    </div>
                ))}
                <button type="button" onClick={addTask} className="flex items-center text-sm font-medium text-primary-600 hover:text-primary-800">
                    <PlusIcon className="w-4 h-4 ms-1" />
                    إضافة مهمة أخرى
                </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">أعضاء اللجنة</label>
            <div className="max-h-60 overflow-y-auto border border-slate-200 rounded-md p-2 space-y-1">
                {personnelList.filter(p => !p.disabledOn).map(person => {
                    const memberData = membersMap.get(person.id);
                    const isMember = !!memberData;
                    return (
                        <div key={person.id} className="flex items-center p-2 rounded-md hover:bg-slate-50">
                            <input type="checkbox" checked={isMember} onChange={(e) => handleMemberToggle(person.id, e.target.checked)} className="ms-3 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                            <img src={person.avatarUrl} alt={person.name} className="h-8 w-8 rounded-full object-cover mx-3" />
                            <span className="text-slate-800 font-medium">{person.name}</span>
                            <span className="text-slate-500 text-sm me-auto">{person.role}</span>
                            {isMember && (
                              <select 
                                value={memberData.role} 
                                onChange={(e) => handleRoleChange(person.id, e.target.value as MemberRole)} 
                                className="input-field py-1 px-2 text-sm w-32 me-2"
                                onClick={e => e.stopPropagation()} // Prevent label click from toggling checkbox
                              >
                                {Object.values(MemberRole).map(role => (
                                    <option key={role} value={role}>{role}</option>
                                ))}
                              </select>
                            )}
                        </div>
                    );
                })}
            </div>
          </div>
      </div>
      
      <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t border-slate-200">
        <button type="button" onClick={onCancel} className="btn btn-secondary">إلغاء</button>
        <button type="submit" className="btn btn-primary">{initialData ? 'حفظ التعديلات' : 'إضافة اللجنة'}</button>
      </div>
    </form>
  );
};

export default CommitteeForm;