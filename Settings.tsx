

import React, { useState, useRef, useEffect } from 'react';
import { Settings, Personnel, Committee, CommitteeCategory, TeamCategory, Team, AssignmentTemplate, SchoolEvent } from '../types';
import { UploadIcon } from './icons/UploadIcon';
import { SaveIcon } from './icons/SaveIcon';
import { PlusIcon } from './icons/PlusIcon';
import { EditIcon } from './icons/EditIcon';
import { CloseIcon } from './icons/CloseIcon';
import Modal from './Modal';
import CategoryForm from './CategoryForm';
import AssignmentTemplateForm from './AssignmentTemplateForm';

interface SettingsProps {
  initialData: Settings;
  onSave: (settings: Settings) => void;
  personnelList: Personnel[];
  committees: Committee[];
  teams: Team[];
}

const RoleManager: React.FC<{
  title: string;
  roles: string[];
  onRolesChange: (newRoles: string[]) => void;
}> = ({ title, roles, onRolesChange }) => {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState('');

  const handleAdd = () => {
    onRolesChange([...roles, '']);
    setEditingIndex(roles.length);
    setEditingValue('');
  };

  const handleEdit = (index: number, value: string) => {
    setEditingIndex(index);
    setEditingValue(value);
  };

  const handleDelete = (index: number) => {
    if (window.confirm('هل أنت متأكد من حذف هذا المسمى الوظيفي؟')) {
      onRolesChange(roles.filter((_, i) => i !== index));
    }
  };

  const handleSaveEdit = (index: number) => {
    const newRoles = [...roles];
    newRoles[index] = editingValue;
    onRolesChange(newRoles.filter(r => r.trim() !== '')); // Remove empty ones
    setEditingIndex(null);
  };

  return (
    <div>
      <h4 className="font-bold text-slate-700 mb-3">{title}</h4>
      <div className="space-y-2">
        {roles.map((role, index) => (
          <div key={index} className="flex justify-between items-center p-2 bg-slate-50 rounded-lg border">
            {editingIndex === index ? (
              <input 
                type="text" 
                value={editingValue}
                onChange={(e) => setEditingValue(e.target.value)}
                onBlur={() => handleSaveEdit(index)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(index)}
                className="input-field py-1 flex-grow"
                autoFocus
              />
            ) : (
              <span className="font-semibold flex-grow">{role}</span>
            )}
            <div className="flex items-center">
              <button type="button" onClick={() => handleEdit(index, role)} className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100"><EditIcon className="w-5 h-5"/></button>
              <button type="button" onClick={() => handleDelete(index)} className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-red-100"><CloseIcon className="w-5 h-5"/></button>
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={handleAdd} className="btn btn-secondary text-sm mt-3 w-full border-dashed">
        <PlusIcon className="w-4 h-4 me-2"/> إضافة مسمى وظيفي
      </button>
    </div>
  );
};


const SettingsComponent: React.FC<SettingsProps> = ({ initialData, onSave, personnelList, committees, teams }) => {
  const [settings, setSettings] = useState<Settings>(initialData);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingCategory, setEditingCategory] = useState<{ type: 'committee' | 'team', data: CommitteeCategory | TeamCategory | null } | null>(null);
  const [editingAssignmentTemplate, setEditingAssignmentTemplate] = useState<AssignmentTemplate | null>(null);


  useEffect(() => {
    setSettings(initialData);
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setSettings(prev => ({
        ...prev,
        [name]: type === 'number' ? (parseInt(value, 10) || 0) : value,
    }));
  };
  
  const handleRolesChange = (type: 'teacher' | 'admin', newRoles: string[]) => {
      if (type === 'teacher') {
          setSettings(prev => ({ ...prev, teacherRoles: newRoles }));
      } else {
          setSettings(prev => ({ ...prev, adminRoles: newRoles }));
      }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings(prev => ({ ...prev, logoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEventChange = (index: number, field: keyof Omit<SchoolEvent, 'id'>, value: string) => {
    setSettings(prev => {
        const newEvents = [...(prev.events || [])];
        const eventToUpdate = { ...newEvents[index] };
        (eventToUpdate as any)[field] = value;
        newEvents[index] = eventToUpdate;
        return { ...prev, events: newEvents };
    });
  };

  const handleAddEvent = () => {
      setSettings(prev => ({
          ...prev,
          events: [...(prev.events || []), { id: `evt_${Date.now()}`, name: '', startDate: '', color: '#bae6fd' }]
      }));
  };

  const handleDeleteEvent = (id: string) => {
      setSettings(prev => ({
          ...prev,
          events: (prev.events || []).filter(event => event.id !== id)
      }));
  };
  
  const handleSaveCategory = (categoryData: CommitteeCategory | TeamCategory) => {
    if (editingCategory?.type === 'committee') {
      setSettings(prev => ({
        ...prev,
        committeeCategories: prev.committeeCategories.map(c => c.id === categoryData.id ? (categoryData as CommitteeCategory) : c)
      }));
    } else if (editingCategory?.type === 'team') {
       setSettings(prev => ({
        ...prev,
        teamCategories: prev.teamCategories.map(c => c.id === categoryData.id ? (categoryData as TeamCategory) : c)
      }));
    }
    setEditingCategory(null);
  };
  
  const handleSaveAssignmentTemplate = (templateData: AssignmentTemplate) => {
    setSettings(prev => ({
      ...prev,
      assignmentTemplates: prev.assignmentTemplates.map(t => t.id === templateData.id ? templateData : t)
    }));
    setEditingAssignmentTemplate(null);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(settings);
  };

  return (
    <div className="animate-fade-in">
      <form onSubmit={handleFormSubmit}>
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mb-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6">الإعدادات العامة</h2>
          
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                    <label htmlFor="schoolName" className="block text-sm font-medium text-slate-700 mb-1">اسم المدرسة</label>
                    <input type="text" name="schoolName" id="schoolName" value={settings.schoolName} onChange={handleChange} className="input-field" />
                </div>
                <div>
                    <label htmlFor="principalName" className="block text-sm font-medium text-slate-700 mb-1">اسم مدير المدرسة</label>
                    <input type="text" name="principalName" id="principalName" value={settings.principalName} onChange={handleChange} className="input-field" placeholder="ادخل اسم المدير" />
                </div>
                <div>
                    <label htmlFor="schoolStage" className="block text-sm font-medium text-slate-700 mb-1">المرحلة الدراسية</label>
                    <input type="text" name="schoolStage" id="schoolStage" value={settings.schoolStage} onChange={handleChange} className="input-field" placeholder="مثال: ابتدائية، متوسطة" />
                </div>
                <div>
                    <label htmlFor="educationDirectorate" className="block text-sm font-medium text-slate-700 mb-1">إدارة التعليم</label>
                    <input type="text" name="educationDirectorate" id="educationDirectorate" value={settings.educationDirectorate} onChange={handleChange} className="input-field" />
                </div>
                <div>
                    <label htmlFor="ministryNumber" className="block text-sm font-medium text-slate-700 mb-1">الرقم الوزاري</label>
                    <input type="text" name="ministryNumber" id="ministryNumber" value={settings.ministryNumber} onChange={handleChange} className="input-field" />
                </div>
                <div>
                    <label htmlFor="academicYear" className="block text-sm font-medium text-slate-700 mb-1">العام الدراسي</label>
                    <input type="text" name="academicYear" id="academicYear" value={settings.academicYear} onChange={handleChange} className="input-field" placeholder="مثال: 1445-1446" />
                </div>
                <div>
                    <label htmlFor="studentCount" className="block text-sm font-medium text-slate-700 mb-1">عدد الطلاب</label>
                    <input type="number" name="studentCount" id="studentCount" value={settings.studentCount} onChange={handleChange} className="input-field" min="0" />
                </div>
                <div>
                    <label htmlFor="gradeCount" className="block text-sm font-medium text-slate-700 mb-1">عدد الصفوف الدراسية</label>
                    <input type="number" name="gradeCount" id="gradeCount" value={settings.gradeCount} onChange={handleChange} className="input-field" min="0" />
                </div>
                <div>
                    <label htmlFor="classroomCount" className="block text-sm font-medium text-slate-700 mb-1">عدد الفصول الدراسية (الحجرات)</label>
                    <input type="number" name="classroomCount" id="classroomCount" value={settings.classroomCount} onChange={handleChange} className="input-field" min="0" />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t">
                <div>
                    <label htmlFor="ministryEmail" className="block text-sm font-medium text-slate-700 mb-1">البريد الوزاري</label>
                    <input type="email" name="ministryEmail" id="ministryEmail" value={settings.ministryEmail || ''} onChange={handleChange} className="input-field" placeholder="example@moe.gov.sa" style={{direction: 'ltr', textAlign: 'right'}} />
                </div>
                <div>
                    <label htmlFor="contactPhone" className="block text-sm font-medium text-slate-700 mb-1">رقم التواصل</label>
                    <input type="tel" name="contactPhone" id="contactPhone" value={settings.contactPhone || ''} onChange={handleChange} className="input-field" placeholder="011-xxx-xxxx" style={{direction: 'ltr', textAlign: 'right'}} />
                </div>
                <div>
                    <label htmlFor="district" className="block text-sm font-medium text-slate-700 mb-1">الحي</label>
                    <input type="text" name="district" id="district" value={settings.district || ''} onChange={handleChange} className="input-field" placeholder="مثال: حي الملك فهد" />
                </div>
                <div>
                    <label htmlFor="city" className="block text-sm font-medium text-slate-700 mb-1">المدينة</label>
                    <input type="text" name="city" id="city" value={settings.city || ''} onChange={handleChange} className="input-field" placeholder="مثال: الرياض" />
                </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">شعار المدرسة</label>
              <div className="flex items-center space-x-4 rtl:space-x-reverse">
                <div className="h-24 w-24 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border ring-2 ring-slate-200 overflow-hidden">
                  {settings.logoUrl ? <img src={settings.logoUrl} alt="الشعار الحالي" className="h-full w-full object-cover"/> : <span>شعار</span>}
                </div>
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                <button type="button" onClick={() => fileInputRef.current?.click()} className="btn btn-secondary">
                   <UploadIcon className="w-5 h-5 me-2" />
                   <span>تغيير الشعار</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mb-8">
            <h3 className="text-xl font-bold text-slate-800 mb-6 border-b pb-3">إعدادات التقويم والمناسبات</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div>
                    <label htmlFor="academicYearStartDate" className="block text-sm font-medium text-slate-700 mb-1">تاريخ بداية العام الدراسي</label>
                    <input type="date" name="academicYearStartDate" id="academicYearStartDate" value={settings.academicYearStartDate || ''} onChange={handleChange} className="input-field" />
                </div>
                 <div>
                    <label htmlFor="firstSemesterEndDate" className="block text-sm font-medium text-slate-700 mb-1">تاريخ نهاية الفصل الأول</label>
                    <input type="date" name="firstSemesterEndDate" id="firstSemesterEndDate" value={settings.firstSemesterEndDate || ''} onChange={handleChange} className="input-field" />
                </div>
                <div>
                    <label htmlFor="secondSemesterEndDate" className="block text-sm font-medium text-slate-700 mb-1">تاريخ نهاية الفصل الثاني</label>
                    <input type="date" name="secondSemesterEndDate" id="secondSemesterEndDate" value={settings.secondSemesterEndDate || ''} onChange={handleChange} className="input-field" />
                </div>
            </div>
             <div className="mt-6">
                <h4 className="font-bold text-slate-700 mb-3">المناسبات الهامة (اليوم الوطني، الإجازات، الاختبارات...)</h4>
                <div className="space-y-2">
                    {(settings.events || []).map((event, index) => (
                       <div key={event.id} className="grid grid-cols-12 gap-2 items-center">
                           <div className="col-span-4">
                               <input 
                                   type="text" 
                                   value={event.name} 
                                   onChange={(e) => handleEventChange(index, 'name', e.target.value)} 
                                   className="input-field" 
                                   placeholder="اسم المناسبة"
                                />
                           </div>
                           <div className="col-span-3">
                               <input 
                                   type="date" 
                                   value={event.startDate || ''} 
                                   onChange={(e) => handleEventChange(index, 'startDate', e.target.value)} 
                                   className="input-field"
                                   title="من تاريخ"
                                />
                           </div>
                           <div className="col-span-3">
                               <input 
                                   type="date" 
                                   value={event.endDate || ''} 
                                   onChange={(e) => handleEventChange(index, 'endDate', e.target.value)} 
                                   className="input-field"
                                   title="إلى تاريخ (اختياري)"
                                   placeholder="اختياري"
                                />
                           </div>
                           <div className="col-span-1">
                                <input
                                    type="color"
                                    value={event.color || '#bae6fd'}
                                    onChange={(e) => handleEventChange(index, 'color', e.target.value)}
                                    className="input-field h-10 w-full p-1"
                                    title="اختر لون المناسبة"
                                />
                           </div>
                           <div className="col-span-1">
                               <button type="button" onClick={() => handleDeleteEvent(event.id)} className="p-2 text-slate-400 hover:text-red-600">
                                   <CloseIcon className="w-5 h-5"/>
                               </button>
                           </div>
                       </div>
                    ))}
                </div>
                <button type="button" onClick={handleAddEvent} className="btn btn-secondary text-sm mt-3 w-full border-dashed">
                    <PlusIcon className="w-4 h-4 me-2"/> إضافة مناسبة جديدة
                </button>
            </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mb-8">
            <h3 className="text-xl font-bold text-slate-800 mb-6 border-b pb-3">إدارة الكادر الوظيفي</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <RoleManager title="الكادر التعليمي" roles={settings.teacherRoles} onRolesChange={(newRoles) => handleRolesChange('teacher', newRoles)} />
                <RoleManager title="الكادر الإداري" roles={settings.adminRoles} onRolesChange={(newRoles) => handleRolesChange('admin', newRoles)} />
            </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mb-8">
            <h3 className="text-xl font-bold text-slate-800 mb-6 border-b pb-3">إدارة اللجان والفرق</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                    <h4 className="font-bold text-slate-700 mb-3">قوالب اللجان المدرسية</h4>
                    <div className="space-y-2">
                        {settings.committeeCategories.map(cat => (
                           <div key={cat.id} className="flex justify-between items-center p-2 bg-slate-50 rounded-lg border">
                               <span className="font-semibold flex-grow">{cat.name}</span>
                               <button type="button" onClick={() => setEditingCategory({ type: 'committee', data: cat })} className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100"><EditIcon className="w-5 h-5"/></button>
                           </div>
                        ))}
                    </div>
                </div>
                 <div>
                    <h4 className="font-bold text-slate-700 mb-3">قوالب الفرق المدرسية</h4>
                     <div className="space-y-2">
                        {settings.teamCategories.map(cat => (
                           <div key={cat.id} className="flex justify-between items-center p-2 bg-slate-50 rounded-lg border">
                               <span className="font-semibold flex-grow">{cat.name}</span>
                               <button type="button" onClick={() => setEditingCategory({ type: 'team', data: cat })} className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100"><EditIcon className="w-5 h-5"/></button>
                           </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 mb-8">
            <h3 className="text-xl font-bold text-slate-800 mb-6 border-b pb-3">إدارة قوالب التكليفات</h3>
            <div className="space-y-2">
              {settings.assignmentTemplates.map(template => (
                 <div key={template.id} className="flex justify-between items-center p-2 bg-slate-50 rounded-lg border">
                     <span className="font-semibold flex-grow">{template.name} ({template.type === 'admin' ? 'إداري' : 'تعليمي'})</span>
                     <button type="button" onClick={() => setEditingAssignmentTemplate(template)} className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100"><EditIcon className="w-5 h-5"/></button>
                 </div>
              ))}
            </div>
        </div>

        <div className="flex justify-end mt-8">
            <button type="submit" className="btn btn-primary btn-lg px-8 py-3 text-base">
                <SaveIcon className="w-6 h-6 me-2" />
                <span>حفظ جميع الإعدادات</span>
            </button>
        </div>
      </form>

      <Modal isOpen={!!editingCategory} onClose={() => setEditingCategory(null)}>
        {editingCategory?.data && (
          <CategoryForm 
            initialData={editingCategory.data}
            type={editingCategory.type}
            onSave={handleSaveCategory}
            onCancel={() => setEditingCategory(null)}
          />
        )}
      </Modal>

      <Modal isOpen={!!editingAssignmentTemplate} onClose={() => setEditingAssignmentTemplate(null)}>
          {editingAssignmentTemplate && (
            <AssignmentTemplateForm
              initialData={editingAssignmentTemplate}
              onSave={handleSaveAssignmentTemplate}
              onCancel={() => setEditingAssignmentTemplate(null)}
            />
          )}
      </Modal>
    </div>
  );
};

export default SettingsComponent;