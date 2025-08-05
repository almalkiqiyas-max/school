
import React, { useState, useEffect } from 'react';
import { AssignmentTemplate } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { CloseIcon } from './icons/CloseIcon';

interface AssignmentTemplateFormProps {
  onSave: (template: AssignmentTemplate) => void;
  onCancel: () => void;
  initialData: AssignmentTemplate | null;
}

const AssignmentTemplateForm: React.FC<AssignmentTemplateFormProps> = ({ onSave, onCancel, initialData }) => {
  const [formData, setFormData] = useState({
    name: '',
    type: 'admin' as 'admin' | 'teacher',
    organizationalLink: '',
    objective: '',
    qualification: '',
    tasks: [''],
    decisionText: '',
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        type: initialData.type,
        organizationalLink: initialData.organizationalLink,
        objective: initialData.objective,
        qualification: initialData.qualification,
        tasks: initialData.tasks.length > 0 ? [...initialData.tasks] : [''],
        decisionText: initialData.decisionText || '',
      });
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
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
    const templateData = { ...initialData, ...formData, tasks: finalTasks };
    onSave(templateData as AssignmentTemplate);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[85vh] flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800">{initialData ? `تعديل قالب: ${initialData.name}` : `إضافة قالب تكليف جديد`}</h2>
      
      <div className="flex-grow overflow-y-auto pr-4 -mr-4 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">اسم التكليف</label>
            <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="input-field" required />
          </div>
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-slate-700 mb-1">نوع الكادر</label>
            <select name="type" id="type" value={formData.type} onChange={handleChange} className="input-field">
              <option value="admin">إداري</option>
              <option value="teacher">تعليمي</option>
            </select>
          </div>
        </div>
        <div>
          <label htmlFor="organizationalLink" className="block text-sm font-medium text-slate-700 mb-1">الارتباط التنظيمي</label>
          <input type="text" name="organizationalLink" id="organizationalLink" value={formData.organizationalLink} onChange={handleChange} className="input-field" />
        </div>
        <div>
          <label htmlFor="objective" className="block text-sm font-medium text-slate-700 mb-1">الهدف من الوظيفة</label>
          <textarea name="objective" id="objective" value={formData.objective} onChange={handleChange} rows={3} className="input-field"></textarea>
        </div>
         <div>
          <label htmlFor="qualification" className="block text-sm font-medium text-slate-700 mb-1">المؤهل المطلوب</label>
          <textarea name="qualification" id="qualification" value={formData.qualification} onChange={handleChange} rows={3} className="input-field"></textarea>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">المهام والمسؤوليات (للخطاب التقليدي)</label>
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
        <div>
          <label htmlFor="decisionText" className="block text-sm font-medium text-slate-700 mb-1">نص قرار التكليف (اختياري)</label>
          <p className="text-xs text-slate-500 mb-2">
            إذا تم ملء هذا الحقل، سيتم استخدامه لإنشاء القرار. استخدم المتغيرات مثل:
            <code className="text-xs" dir="ltr">{`{{person_name}}, {{position_name}}, {{objective}}, {{principal_name}}, {{national_id}}, {{day_name}}, {{hijri_date}}`}</code>
          </p>
          <textarea name="decisionText" id="decisionText" value={formData.decisionText || ''} onChange={handleChange} rows={10} className="input-field" placeholder="ادخل نص القرار الرسمي هنا..."></textarea>
        </div>
      </div>
      
      <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t border-slate-200">
        <button type="button" onClick={onCancel} className="btn btn-secondary">إلغاء</button>
        <button type="submit" className="btn btn-primary">حفظ القالب</button>
      </div>
    </form>
  );
};

export default AssignmentTemplateForm;
