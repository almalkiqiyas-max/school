import React, { useState, useEffect } from 'react';
import { Visit, Personnel } from '../types';

interface VisitFormProps {
  onSave: (visit: Omit<Visit, 'id'> | Visit) => void;
  onCancel: () => void;
  initialData: Visit | null;
  teacherList: Personnel[];
}

const VisitForm: React.FC<VisitFormProps> = ({ onSave, onCancel, initialData, teacherList }) => {
    const defaultFormState = {
        teacherId: '',
        executionStatus: 'مخطط لها' as Visit['executionStatus'],
        visitDay: '',
        visitDate: new Date().toISOString().split('T')[0],
        subject: '',
        period: '',
        grade: '',
        needsFollowUp: false,
        notes: ''
    };
    
    const [formData, setFormData] = useState(defaultFormState);

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData(defaultFormState);
        }
    }, [initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        
        if (type === 'checkbox') {
            const { checked } = e.target as HTMLInputElement;
            setFormData(prev => ({...prev, [name]: checked}));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const date = new Date(e.target.value);
        const dayName = date.toLocaleDateString('ar-EG', { weekday: 'long' });
        setFormData(prev => ({...prev, visitDate: e.target.value, visitDay: dayName}));
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (formData.teacherId === '') {
            alert('الرجاء اختيار معلم أولاً.');
            return;
        }

        if (initialData) {
            onSave({ ...initialData, ...formData });
        } else {
            onSave(formData);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 max-h-[85vh] flex flex-col">
            <h2 className="text-2xl font-bold text-slate-800">{initialData ? 'تعديل زيارة صفية' : 'إضافة زيارة صفية جديدة'}</h2>
            
            <div className="flex-grow overflow-y-auto pr-4 -mr-4 space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="teacherId" className="block text-sm font-medium text-slate-700 mb-1">المعلم</label>
                        <select name="teacherId" id="teacherId" value={formData.teacherId} onChange={handleChange} className="input-field" required>
                            <option value="" disabled>-- اختر معلم --</option>
                            {teacherList.map(teacher => (
                                <option key={teacher.id} value={teacher.id}>{teacher.name}</option>
                            ))}
                        </select>
                    </div>
                     <div>
                        <label htmlFor="executionStatus" className="block text-sm font-medium text-slate-700 mb-1">حالة التنفيذ</label>
                        <select name="executionStatus" id="executionStatus" value={formData.executionStatus} onChange={handleChange} className="input-field">
                            <option value="مخطط لها">مخطط لها</option>
                            <option value="تمت">تمت</option>
                            <option value="ملغاة">ملغاة</option>
                        </select>
                    </div>
                </div>
                 <fieldset>
                    <legend className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">جدول الزيارة</legend>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="visitDate" className="block text-sm font-medium text-slate-700 mb-1">التاريخ</label>
                            <input type="date" name="visitDate" id="visitDate" value={formData.visitDate} onChange={handleDateChange} className="input-field" required />
                        </div>
                        <div>
                             <label htmlFor="visitDay" className="block text-sm font-medium text-slate-700 mb-1">اليوم</label>
                             <input type="text" name="visitDay" id="visitDay" value={formData.visitDay} readOnly className="input-field bg-slate-100" />
                        </div>
                        <div>
                            <label htmlFor="subject" className="block text-sm font-medium text-slate-700 mb-1">المادة</label>
                            <input type="text" name="subject" id="subject" value={formData.subject} onChange={handleChange} className="input-field" placeholder="مثال: رياضيات" />
                        </div>
                         <div>
                            <label htmlFor="grade" className="block text-sm font-medium text-slate-700 mb-1">الصف</label>
                            <input type="text" name="grade" id="grade" value={formData.grade} onChange={handleChange} className="input-field" placeholder="مثال: أول ثانوي" />
                        </div>
                         <div>
                            <label htmlFor="period" className="block text-sm font-medium text-slate-700 mb-1">الحصة</label>
                            <input type="text" name="period" id="period" value={formData.period} onChange={handleChange} className="input-field" placeholder="مثال: الثالثة" />
                        </div>
                    </div>
                </fieldset>

                <div>
                    <label htmlFor="notes" className="block text-sm font-medium text-slate-700 mb-1">ملاحظات</label>
                    <textarea name="notes" id="notes" value={formData.notes} onChange={handleChange} rows={4} className="input-field" placeholder="سجل ملاحظاتك هنا..."></textarea>
                </div>

                 <div>
                    <label className="flex items-center">
                        <input type="checkbox" name="needsFollowUp" checked={formData.needsFollowUp} onChange={handleChange} className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded" />
                        <span className="mx-2 text-sm text-slate-700">يحتاج إلى زيارة أخرى للمتابعة</span>
                    </label>
                </div>
            </div>

            <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t">
                <button type="button" onClick={onCancel} className="btn btn-secondary">إلغاء</button>
                <button type="submit" className="btn btn-primary">{initialData ? 'حفظ التعديلات' : 'إضافة الزيارة'}</button>
            </div>
        </form>
    );
};
export default VisitForm;
