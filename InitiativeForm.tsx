import React, { useState, useEffect, useMemo } from 'react';
import { Initiative, OperationalObjective, Personnel, Committee, Team, Kpi } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { CloseIcon } from './icons/CloseIcon';

interface InitiativeFormProps {
  initialData: Initiative | null;
  onSave: (initiative: Initiative) => void;
  onCancel: () => void;
  objectives: OperationalObjective[];
  personnelList: Personnel[];
  committees: Committee[];
  teams: Team[];
}

const InitiativeForm: React.FC<InitiativeFormProps> = ({ initialData, onSave, onCancel, objectives, personnelList, committees, teams }) => {
  const [formData, setFormData] = useState<Omit<Initiative, 'id'>>({
    name: '',
    description: '',
    objectiveIds: [],
    responsible: '',
    startDate: '',
    endDate: '',
    budget: 0,
    kpis: [{ id: `kpi_${Date.now()}`, text: '', target: '', currentValue: '' }],
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        kpis: initialData.kpis && initialData.kpis.length > 0 ? initialData.kpis : [{ id: `kpi_${Date.now()}`, text: '', target: '', currentValue: '' }],
      });
    } else {
       setFormData({
            name: '',
            description: '',
            objectiveIds: [],
            responsible: '',
            startDate: '',
            endDate: '',
            budget: 0,
            kpis: [{ id: `kpi_${Date.now()}`, text: '', target: '', currentValue: '' }],
       });
    }
  }, [initialData]);

  const responsibleOptions = useMemo(() => {
    const personnel = personnelList.map(p => ({ value: p.name, group: 'المنسوبون' }));
    const comms = committees.map(c => ({ value: c.name, group: 'اللجان' }));
    const teamData = teams.map(t => ({ value: t.name, group: 'الفرق' }));
    return [...personnel, ...comms, ...teamData];
  }, [personnelList, committees, teams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: name === 'budget' ? parseFloat(value) || 0 : value }));
  };
  
  const handleObjectiveToggle = (id: string) => {
    setFormData(prev => {
        const newObjectiveIds = prev.objectiveIds.includes(id)
            ? prev.objectiveIds.filter(objId => objId !== id)
            : [...prev.objectiveIds, id];
        return { ...prev, objectiveIds: newObjectiveIds };
    });
  };

  const handleKpiChange = (id: string, field: keyof Omit<Kpi, 'id'>, value: string) => {
    setFormData(prev => ({
        ...prev,
        kpis: prev.kpis.map(kpi => kpi.id === id ? { ...kpi, [field]: value } : kpi)
    }));
  };

  const addKpi = () => {
    setFormData(prev => ({
        ...prev,
        kpis: [...prev.kpis, { id: `kpi_${Date.now()}`, text: '', target: '', currentValue: '' }]
    }));
  };

  const removeKpi = (id: string) => {
    setFormData(prev => ({
        ...prev,
        kpis: prev.kpis.length > 1 ? prev.kpis.filter(kpi => kpi.id !== id) : [{ id: `kpi_${Date.now()}`, text: '', target: '', currentValue: '' }]
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalKpis = formData.kpis.filter(kpi => kpi.text.trim() !== '');
    const initiativeData: Initiative = {
        ...formData,
        kpis: finalKpis,
        id: initialData?.id || `init_${Date.now()}`
    };
    onSave(initiativeData);
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[85vh] flex flex-col">
        <h2 className="text-2xl font-bold text-slate-800">{initialData ? 'تعديل المبادرة' : 'إضافة مبادرة جديدة'}</h2>
        
        <div className="flex-grow overflow-y-auto pr-4 -mr-4 space-y-6">
            <div>
                <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">اسم المبادرة / البرنامج</label>
                <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="input-field" required />
            </div>
            <div>
                <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">وصف المبادرة</label>
                <textarea name="description" id="description" value={formData.description} onChange={handleChange} rows={3} className="input-field"></textarea>
            </div>
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">الأهداف التشغيلية المرتبطة</label>
                <div className="max-h-32 overflow-y-auto border p-2 rounded-md space-y-1">
                {objectives.map(obj => (
                    <label key={obj.id} className="flex items-center p-1.5 rounded-md hover:bg-slate-50 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={formData.objectiveIds.includes(obj.id)}
                            onChange={() => handleObjectiveToggle(obj.id)}
                            className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500 ms-2"
                        />
                        <span className="mx-2 text-sm text-slate-700">{obj.text}</span>
                    </label>
                ))}
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <label htmlFor="responsible" className="block text-sm font-medium text-slate-700 mb-1">الجهة المسؤولة</label>
                    <select name="responsible" id="responsible" value={formData.responsible} onChange={handleChange} className="input-field">
                        <option value="">-- اختر --</option>
                        <optgroup label="المنسوبون">
                          {responsibleOptions.filter(o=>o.group === 'المنسوبون').map(opt => <option key={opt.value} value={opt.value}>{opt.value}</option>)}
                        </optgroup>
                         <optgroup label="اللجان">
                          {responsibleOptions.filter(o=>o.group === 'اللجان').map(opt => <option key={opt.value} value={opt.value}>{opt.value}</option>)}
                        </optgroup>
                        <optgroup label="الفرق">
                          {responsibleOptions.filter(o=>o.group === 'الفرق').map(opt => <option key={opt.value} value={opt.value}>{opt.value}</option>)}
                        </optgroup>
                    </select>
                </div>
                 <div>
                    <label htmlFor="budget" className="block text-sm font-medium text-slate-700 mb-1">الميزانية (ر.س)</label>
                    <input type="number" name="budget" id="budget" value={formData.budget} onChange={handleChange} className="input-field" min="0" />
                </div>
                <div>
                    <label htmlFor="startDate" className="block text-sm font-medium text-slate-700 mb-1">تاريخ البدء</label>
                    <input type="date" name="startDate" id="startDate" value={formData.startDate} onChange={handleChange} className="input-field" />
                </div>
                <div>
                    <label htmlFor="endDate" className="block text-sm font-medium text-slate-700 mb-1">تاريخ الانتهاء</label>
                    <input type="date" name="endDate" id="endDate" value={formData.endDate} onChange={handleChange} className="input-field" />
                </div>
            </div>
            
             <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">مؤشرات الأداء (KPIs)</label>
                <div className="space-y-3">
                    {formData.kpis.map(kpi => (
                        <div key={kpi.id} className="p-3 bg-slate-50 rounded-lg border space-y-2">
                             <div className="flex items-center space-x-2 rtl:space-x-reverse">
                                <textarea
                                    value={kpi.text}
                                    onChange={(e) => handleKpiChange(kpi.id, 'text', e.target.value)}
                                    className="input-field" placeholder="نص المؤشر"
                                    rows={1}
                                />
                                <button type="button" onClick={() => removeKpi(kpi.id)} className="p-1 text-slate-400 hover:text-red-600 flex-shrink-0"><CloseIcon className="w-4 h-4"/></button>
                             </div>
                             <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="text"
                                    value={kpi.target}
                                    onChange={(e) => handleKpiChange(kpi.id, 'target', e.target.value)}
                                    className="input-field" placeholder="المستهدف" />
                                <input
                                    type="text"
                                    value={kpi.currentValue}
                                    onChange={(e) => handleKpiChange(kpi.id, 'currentValue', e.target.value)}
                                    className="input-field" placeholder="القيمة الحالية" />
                             </div>
                        </div>
                    ))}
                    <button type="button" onClick={addKpi} className="btn btn-secondary text-sm w-full border-dashed"><PlusIcon className="w-4 h-4 me-2"/> إضافة مؤشر أداء</button>
                </div>
             </div>

        </div>

        <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t border-slate-200">
            <button type="button" onClick={onCancel} className="btn btn-secondary">إلغاء</button>
            <button type="submit" className="btn btn-primary">{initialData ? 'حفظ التعديلات' : 'إضافة المبادرة'}</button>
        </div>
    </form>
  );
};

export default InitiativeForm;
