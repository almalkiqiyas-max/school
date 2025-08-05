

import React, { useState, useEffect, useMemo } from 'react';
import { SupervisionRecord, Supervisor, Personnel, Settings, Semester, BreakTime, SupervisionStatus, MorningBroadcastSupervision } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { TrashIcon } from './icons/TrashIcon';
import { WhatsappIcon } from './icons/WhatsappIcon';

interface SupervisionFormProps {
  onSave: (record: Omit<SupervisionRecord, 'id'> | SupervisionRecord) => void;
  onCancel: () => void;
  initialData: SupervisionRecord | null;
  settings: Settings;
  personnelList: Personnel[];
}

const roleSuggestions = ['الساحة', 'المدخل', 'المقصف', 'دورات المياه', 'الساحة الداخلية', 'المبنى 1', 'المبنى 2', 'الدور الأول', 'الدور الثاني', 'الدور الثالث'];

const SupervisionForm: React.FC<SupervisionFormProps> = ({ onSave, onCancel, initialData, settings, personnelList }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    academicWeek: 'الأسبوع الأول',
    semester: Semester.FIRST,
    breakTime: undefined as BreakTime | undefined,
    notes: '',
    creatorName: settings.principalName || '',
  });
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [morningBroadcast, setMorningBroadcast] = useState<MorningBroadcastSupervision>({ status: SupervisionStatus.PRESENT });
  const [selectedSupervisor, setSelectedSupervisor] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
        date: initialData.date,
        academicWeek: initialData.academicWeek,
        semester: initialData.semester,
        breakTime: initialData.breakTime,
        notes: initialData.notes || '',
        creatorName: initialData.creatorName,
      });
      setSupervisors(initialData.supervisors);
      setMorningBroadcast(initialData.morningBroadcast || { status: SupervisionStatus.PRESENT });
    } else {
      setMorningBroadcast({ status: SupervisionStatus.PRESENT });
    }
  }, [initialData]);

  const personnelMap = useMemo(() => new Map(personnelList.map(p => [p.id, p])), [personnelList]);

  const availablePersonnel = useMemo(() => {
    const assignedIds = new Set(supervisors.map(s => s.personnelId));
    return personnelList.filter(p => !assignedIds.has(p.id));
  }, [personnelList, supervisors]);

  const broadcastSubstituteList = useMemo(() => {
    if (!morningBroadcast.supervisorId) return personnelList;
    return personnelList.filter(p => p.id !== morningBroadcast.supervisorId);
  }, [personnelList, morningBroadcast.supervisorId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value || undefined }));
  };

  const handleSupervisorChange = (id: string, field: keyof Supervisor, value: string) => {
    setSupervisors(prev => prev.map(s => s.id === id ? { ...s, [field]: value || undefined } : s));
  };

  const handleBroadcastChange = (field: keyof MorningBroadcastSupervision, value: string) => {
    setMorningBroadcast(prev => {
        const newState = { ...prev, [field]: value || undefined };
        if (field === 'status' && value === SupervisionStatus.PRESENT) {
            newState.substituteId = undefined;
        }
        return newState;
    });
  };
  
  const handleAddSupervisor = () => {
    if (selectedSupervisor && personnelMap.has(selectedSupervisor)) {
      const newSupervisor: Supervisor = {
        id: `s_${Date.now()}`,
        personnelId: selectedSupervisor,
        status: SupervisionStatus.PRESENT,
      };
      setSupervisors(prev => [...prev, newSupervisor]);
      setSelectedSupervisor('');
    }
  };

  const handleRemoveSupervisor = (id: string) => {
    setSupervisors(prev => prev.filter(s => s.id !== id));
  };
  
  const handleSendReminder = (supervisor: Supervisor) => {
    const person = personnelMap.get(supervisor.personnelId);
    if (!person || !person.phone) {
        alert(`لا يوجد رقم هاتف مسجل لـ ${person?.name || 'المشرف المحدد'}.`);
        return;
    }

    const cleanedPhoneNumber = person.phone.replace(/[\s+-]/g, '');

    const day = new Date(formData.date).toLocaleDateString('ar-EG', { weekday: 'long' });
    const date = new Date(formData.date).toLocaleDateString('ar-EG');

    const message = `السلام عليكم ورحمة الله وبركاته، أ. ${person.name}

تذكير بمناوبة الإشراف ليوم ${day} الموافق ${date}.

الموقع: ${supervisor.roleDistribution || 'لم يحدد'}
${formData.breakTime ? `الوقت: ${formData.breakTime}` : ''}

مع تحيات مدير المدرسة
${settings.principalName}`;

    const encodedMessage = encodeURIComponent(message.trim());
    const url = `https://wa.me/${cleanedPhoneNumber}?text=${encodedMessage}`;
    window.open(url, '_blank');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const day = new Date(formData.date).toLocaleDateString('ar-EG', { weekday: 'long' });
    const recordData = {
      ...formData,
      day,
      supervisors,
      morningBroadcast: morningBroadcast.supervisorId ? morningBroadcast : undefined,
    };
    onSave(initialData ? { ...initialData, ...recordData } : recordData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[85vh] flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800">{initialData ? 'تعديل بيان الإشراف' : 'إضافة بيان إشراف جديد'}</h2>

      <div className="flex-grow overflow-y-auto pr-4 -mr-4 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="date" className="block text-sm font-medium text-slate-700 mb-1">التاريخ</label>
            <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} className="input-field" required />
          </div>
          <div>
            <label htmlFor="academicWeek" className="block text-sm font-medium text-slate-700 mb-1">الأسبوع الدراسي</label>
            <select name="academicWeek" id="academicWeek" value={formData.academicWeek} onChange={handleChange} className="input-field">
              {Array.from({ length: 13 }, (_, i) => <option key={i + 1} value={`الأسبوع ${i + 1}`}>الأسبوع {i + 1}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="semester" className="block text-sm font-medium text-slate-700 mb-1">الفصل الدراسي</label>
            <select name="semester" id="semester" value={formData.semester} onChange={handleChange} className="input-field">
              {Object.values(Semester).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="breakTime" className="block text-sm font-medium text-slate-700 mb-1">الفسحة (اختياري)</label>
            <select name="breakTime" id="breakTime" value={formData.breakTime || ''} onChange={handleChange} className="input-field">
              <option value="">--</option>
              {Object.values(BreakTime).map(b => <option key={b} value={b}>{b}</option>)}
            </select>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">بيان مشرفي الفسحة</label>
          <div className="space-y-2">
            {supervisors.map(supervisor => {
                const person = personnelMap.get(supervisor.personnelId);
                return (
                    <div key={supervisor.id} className="grid grid-cols-12 gap-2 items-center p-2 bg-slate-50 border rounded-md">
                        <div className="col-span-12 sm:col-span-3 font-semibold">{person?.name}</div>
                        <div className="col-span-12 sm:col-span-3">
                            <input
                                list="role-suggestions"
                                type="text"
                                value={supervisor.roleDistribution || ''}
                                onChange={e => handleSupervisorChange(supervisor.id, 'roleDistribution', e.target.value)}
                                className="input-field py-1"
                                placeholder="توزيع الدور"
                            />
                        </div>
                        <div className="col-span-6 sm:col-span-2">
                            <select value={supervisor.status} onChange={e => handleSupervisorChange(supervisor.id, 'status', e.target.value as SupervisionStatus)} className="input-field py-1">
                                <option value={SupervisionStatus.PRESENT}>حاضر</option>
                                <option value={SupervisionStatus.ABSENT}>غائب</option>
                            </select>
                        </div>
                        <div className="col-span-6 sm:col-span-2">
                           {supervisor.status === SupervisionStatus.ABSENT && (
                                <select value={supervisor.substituteId || ''} onChange={e => handleSupervisorChange(supervisor.id, 'substituteId', e.target.value)} className="input-field py-1">
                                    <option value="">اختر بديل</option>
                                    {availablePersonnel.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                           )}
                        </div>
                        <div className="col-span-12 sm:col-span-2 text-center flex items-center justify-center">
                            <button type="button" onClick={() => handleSendReminder(supervisor)} className="p-2 text-green-500 hover:text-green-700" title="إرسال تذكير واتساب">
                                <WhatsappIcon className="w-5 h-5"/>
                            </button>
                            <button type="button" onClick={() => handleRemoveSupervisor(supervisor.id)} className="p-2 text-red-500 hover:text-red-700" title="حذف"><TrashIcon className="w-4 h-4"/></button>
                        </div>
                    </div>
                );
            })}
          </div>
           <div className="flex items-center space-x-2 rtl:space-x-reverse mt-3">
               <select value={selectedSupervisor} onChange={e => setSelectedSupervisor(e.target.value)} className="input-field flex-grow">
                   <option value="" disabled>-- اختر مشرف لإضافته للقائمة --</option>
                   {availablePersonnel.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
               </select>
               <button type="button" onClick={handleAddSupervisor} className="btn btn-secondary flex-shrink-0" disabled={!selectedSupervisor}><PlusIcon className="w-5 h-5 me-2"/> إضافة</button>
           </div>
           <datalist id="role-suggestions">
                {roleSuggestions.map(r => <option key={r} value={r} />)}
            </datalist>
        </div>
        
        <div className="pt-6 border-t mt-6">
            <label className="block text-sm font-bold text-slate-700 mb-2">إشراف الإذاعة الصباحية</label>
            <div className="grid grid-cols-12 gap-2 items-center p-2 bg-slate-50 border rounded-md">
                <div className="col-span-12 sm:col-span-3">
                    <select
                        value={morningBroadcast.supervisorId || ''}
                        onChange={e => handleBroadcastChange('supervisorId', e.target.value)}
                        className="input-field py-1"
                    >
                        <option value="">-- اختر مشرف --</option>
                        {personnelList.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                </div>
                <div className="col-span-12 sm:col-span-3">
                    <input
                        type="text"
                        value={morningBroadcast.topic || ''}
                        onChange={e => handleBroadcastChange('topic', e.target.value)}
                        className="input-field py-1"
                        placeholder="موضوع الإذاعة"
                    />
                </div>
                <div className="col-span-6 sm:col-span-2">
                    <select
                        value={morningBroadcast.status}
                        onChange={e => handleBroadcastChange('status', e.target.value as SupervisionStatus)}
                        className="input-field py-1"
                    >
                        <option value={SupervisionStatus.PRESENT}>حاضر</option>
                        <option value={SupervisionStatus.ABSENT}>غائب</option>
                    </select>
                </div>
                <div className="col-span-6 sm:col-span-4">
                    {morningBroadcast.status === SupervisionStatus.ABSENT && (
                        <select
                            value={morningBroadcast.substituteId || ''}
                            onChange={e => handleBroadcastChange('substituteId', e.target.value)}
                            className="input-field py-1"
                        >
                            <option value="">-- اختر بديل --</option>
                            {broadcastSubstituteList.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                    )}
                </div>
            </div>
        </div>
        
        <div>
            <label htmlFor="notes" className="block text-sm font-medium text-slate-700 mb-1">ملاحظات</label>
            <textarea name="notes" id="notes" value={formData.notes} onChange={handleChange} rows={3} className="input-field"></textarea>
        </div>
        
        <div>
            <label htmlFor="creatorName" className="block text-sm font-medium text-slate-700 mb-1">معد البيان</label>
            <input type="text" name="creatorName" id="creatorName" value={formData.creatorName} onChange={handleChange} className="input-field" />
        </div>
      </div>

      <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t">
        <button type="button" onClick={onCancel} className="btn btn-secondary">إلغاء</button>
        <button type="submit" className="btn btn-primary">{initialData ? 'حفظ التعديلات' : 'حفظ البيان'}</button>
      </div>
    </form>
  );
};

export default SupervisionForm;