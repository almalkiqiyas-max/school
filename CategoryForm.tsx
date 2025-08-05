
import React, { useState, useEffect } from 'react';
import { CommitteeCategory, TeamCategory } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { CloseIcon } from './icons/CloseIcon';

interface CategoryFormProps {
  onSave: (category: CommitteeCategory | TeamCategory) => void;
  onCancel: () => void;
  initialData: CommitteeCategory | TeamCategory | null;
  type: 'committee' | 'team';
}

const CategoryForm: React.FC<CategoryFormProps> = ({ onSave, onCancel, initialData, type }) => {
  const [formData, setFormData] = useState({
    name: '',
    objective: '',
    formationRules: '',
    decisionText: '',
    tasks: [''],
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        objective: initialData.objective,
        formationRules: initialData.formationRules,
        decisionText: initialData.decisionText,
        tasks: initialData.tasks.length > 0 ? [...initialData.tasks] : [''],
      });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleTaskChange = (index: number, value: string) => {
    const newTasks = [...formData.tasks];
    newTasks[index] = value;
    setFormData(prev => ({...prev, tasks: newTasks}));
  };

  const addTask = () => setFormData(prev => ({ ...prev, tasks: [...prev.tasks, ''] }));
  const removeTask = (index: number) => {
    if (formData.tasks.length > 1) {
        setFormData(prev => ({ ...prev, tasks: formData.tasks.filter((_, i) => i !== index) }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTasks = formData.tasks.map(t => t.trim()).filter(t => t);
    const categoryData = { ...initialData, ...formData, tasks: finalTasks };
    onSave(categoryData as CommitteeCategory | TeamCategory);
  };

  const typeName = type === 'committee' ? 'اللجنة' : 'الفريق';

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[85vh] flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800">{initialData ? `تعديل قالب: ${initialData.name}` : `إضافة قالب ${typeName} جديد`}</h2>
      
      <div className="flex-grow overflow-y-auto pr-4 -mr-4 space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">اسم {typeName}</label>
          <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="input-field" required />
        </div>
        <div>
          <label htmlFor="objective" className="block text-sm font-medium text-slate-700 mb-1">هدف {typeName}</label>
          <textarea name="objective" id="objective" value={formData.objective} onChange={handleChange} rows={3} className="input-field"></textarea>
        </div>
        <div>
          <label htmlFor="formationRules" className="block text-sm font-medium text-slate-700 mb-1">قواعد تشكيل {typeName}</label>
          <textarea name="formationRules" id="formationRules" value={formData.formationRules} onChange={handleChange} rows={3} className="input-field"></textarea>
        </div>
        <div>
          <label htmlFor="decisionText" className="block text-sm font-medium text-slate-700 mb-1">نص قرار التكليف</label>
          <textarea name="decisionText" id="decisionText" value={formData.decisionText} onChange={handleChange} rows={4} className="input-field"></textarea>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">المهام الأساسية</label>
          <div className="space-y-2">
            {formData.tasks.map((task, index) => (
              <div key={index} className="flex items-center space-x-2 rtl:space-x-reverse">
                <input type="text" value={task} onChange={e => handleTaskChange(index, e.target.value)} className="input-field" placeholder={`مهمة ${index + 1}`} />
                <button type="button" onClick={() => removeTask(index)} className="p-2 text-slate-400 hover:text-red-600 disabled:opacity-50" disabled={formData.tasks.length <= 1}><CloseIcon className="w-5 h-5"/></button>
              </div>
            ))}
            <button type="button" onClick={addTask} className="flex items-center text-sm font-medium text-primary-600 hover:text-primary-800">
              <PlusIcon className="w-4 h-4 ms-1" />
              إضافة مهمة
            </button>
          </div>
        </div>
      </div>
      
      <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t border-slate-200">
        <button type="button" onClick={onCancel} className="btn btn-secondary">إلغاء</button>
        <button type="submit" className="btn btn-primary">حفظ القالب</button>
      </div>
    </form>
  );
};

export default CategoryForm;
