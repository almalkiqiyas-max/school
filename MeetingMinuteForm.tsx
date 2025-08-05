import React, { useState, useEffect } from 'react';
import { MeetingMinute, Recommendation, MemberRole } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { CloseIcon } from './icons/CloseIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { GoogleGenAI, Type } from "@google/genai";

interface MeetingMinuteFormProps {
  onSave: (minute: Omit<MeetingMinute, 'id'> | MeetingMinute) => void;
  onCancel: () => void;
  initialData: MeetingMinute | null;
  members: { id: string; name: string; role: MemberRole }[];
}

const MeetingMinuteForm: React.FC<MeetingMinuteFormProps> = ({ onSave, onCancel, initialData, members }) => {
  const [formData, setFormData] = useState({
    title: '',
    meetingNumber: '',
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit'}),
    duration: '1',
    location: 'غرفة الاجتماعات',
  });
  
  const [attendees, setAttendees] = useState<string[]>([]);
  const [agenda, setAgenda] = useState<string[]>(['']);
  const [recommendations, setRecommendations] = useState<Omit<Recommendation, 'id'>[]>([{ text: '', responsibleParty: '', executionDuration: '' }]);
  const [isGenerating, setIsGenerating] = useState(false);


  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title,
        meetingNumber: initialData.meetingNumber,
        date: initialData.date,
        time: initialData.time,
        duration: initialData.duration,
        location: initialData.location,
      });
      setAttendees(initialData.attendees);
      setAgenda(initialData.agenda.length > 0 ? initialData.agenda : ['']);
      setRecommendations(initialData.recommendations.length > 0 ? initialData.recommendations : [{ text: '', responsibleParty: '', executionDuration: '' }]);
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAttendeeToggle = (personnelId: string, isChecked: boolean) => {
      setAttendees(prev => isChecked ? [...prev, personnelId] : prev.filter(id => id !== personnelId));
  }
  
  const handleAgendaChange = (index: number, value: string) => {
    const newAgenda = [...agenda];
    newAgenda[index] = value;
    setAgenda(newAgenda);
  };
  const addAgendaItem = () => setAgenda([...agenda, '']);
  const removeAgendaItem = (index: number) => {
      if(agenda.length > 1) setAgenda(agenda.filter((_, i) => i !== index));
      else setAgenda(['']);
  };
  
  const handleRecommendationChange = (index: number, field: keyof Omit<Recommendation, 'id'>, value: string) => {
    const newRecs = [...recommendations];
    newRecs[index][field] = value;
    setRecommendations(newRecs);
  };
  const addRecommendation = () => setRecommendations([...recommendations, { text: '', responsibleParty: '', executionDuration: '' }]);
  const removeRecommendation = (index: number) => {
      if(recommendations.length > 1) setRecommendations(recommendations.filter((_, i) => i !== index));
      else setRecommendations([{ text: '', responsibleParty: '', executionDuration: '' }]);
  };

  const handleGenerateRecommendations = async () => {
    if (!formData.title || agenda.every(a => a.trim() === '')) {
        alert('الرجاء إدخال عنوان الاجتماع وبند واحد على الأقل في جدول الأعمال لتتمكن من استخدام المساعد الذكي.');
        return;
    }
    setIsGenerating(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        const prompt = `
            بصفتك خبيرًا في الإدارة المدرسية، قم بتحليل المعلومات التالية عن اجتماع قادم:
            - عنوان الاجتماع: "${formData.title}"
            - بنود جدول الأعمال:
            ${agenda.map((item, index) => `  - ${item}`).join('\n')}
            
            بناءً على هذا التحليل، اقترح قائمة من التوصيات العملية والواضحة التي يمكن أن تنتج عن هذا الاجتماع. يجب أن تكون كل توصية قابلة للتنفيذ ومحددة.
            قم بإرجاع النتائج بصيغة JSON حصراً.
        `;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            text: {
                                type: Type.STRING,
                                description: "نص التوصية بشكل واضح وموجز وقابل للتنفيذ."
                            },
                            responsibleParty: {
                                type: Type.STRING,
                                description: "الجهة أو الشخص المسؤول عن تنفيذ التوصية. مثال: 'رئيس اللجنة', 'الأعضاء', 'الموجه الطلابي'."
                            },
                            executionDuration: {
                                type: Type.STRING,
                                description: "المدة الزمنية المقترحة لتنفيذ التوصية. مثال: 'أسبوع', 'فوري', 'نهاية الشهر الحالي'."
                            },
                        },
                        required: ["text", "responsibleParty", "executionDuration"]
                    },
                },
            },
        });

        const jsonStr = response.text.trim();
        const jsonResponse = JSON.parse(jsonStr);
        
        if (Array.isArray(jsonResponse) && jsonResponse.length > 0) {
            const existingRecs = recommendations.filter(r => r.text.trim() !== '');
            const newGeneratedRecs = jsonResponse.map(r => ({ ...r, id: `rec_gen_${Date.now()}_${Math.random()}` }));
            setRecommendations([...existingRecs, ...newGeneratedRecs]);
            alert('تم إنشاء التوصيات بنجاح!');
        } else {
            alert('لم يتمكن المساعد الذكي من إنشاء توصيات. حاول مرة أخرى أو قم بتعديل المدخلات.');
        }
    } catch (error) {
        console.error("Error generating recommendations:", error);
        alert('حدث خطأ أثناء الاتصال بالمساعد الذكي. يرجى التأكد من صحة مفتاح API والمحاولة مرة أخرى.');
    } finally {
        setIsGenerating(false);
    }
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalAgenda = agenda.filter(item => item.trim() !== '');
    const finalRecommendations = recommendations
        .filter(rec => rec.text.trim() !== '')
        .map(rec => ({...rec, id: `rec_${Date.now()}_${Math.random()}`}));

    const minuteData = {
        ...formData,
        attendees,
        agenda: finalAgenda,
        recommendations: finalRecommendations
    };

    if (initialData) {
      onSave({ ...initialData, ...minuteData });
    } else {
      onSave(minuteData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[85vh] flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800">{initialData ? 'تعديل محضر الاجتماع' : 'إضافة محضر اجتماع جديد'}</h2>
      
      <div className="flex-grow overflow-y-auto pr-4 -mr-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">عنوان الاجتماع</label>
              <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} className="input-field" required />
            </div>
             <div>
              <label htmlFor="meetingNumber" className="block text-sm font-medium text-slate-700 mb-1">رقم الاجتماع</label>
              <input type="text" name="meetingNumber" id="meetingNumber" value={formData.meetingNumber} onChange={handleChange} className="input-field" required placeholder='مثال: 1' />
            </div>
             <div>
              <label htmlFor="date" className="block text-sm font-medium text-slate-700 mb-1">تاريخ الاجتماع</label>
              <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label htmlFor="location" className="block text-sm font-medium text-slate-700 mb-1">مقر الاجتماع</label>
              <input type="text" name="location" id="location" value={formData.location} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label htmlFor="time" className="block text-sm font-medium text-slate-700 mb-1">موعد الاجتماع (وقت البدء)</label>
              <input type="time" name="time" id="time" value={formData.time} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label htmlFor="duration" className="block text-sm font-medium text-slate-700 mb-1">مدة الاجتماع (بالساعة)</label>
              <input type="number" name="duration" id="duration" value={formData.duration} onChange={handleChange} className="input-field" min="0.5" step="0.5" required />
            </div>
          </div>
          
          <div>
            <h3 className="block text-sm font-medium text-slate-700 mb-2">تسجيل الحضور</h3>
            <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-md p-2 space-y-1">
                 {members.map(person => (
                    <label key={person.id} className="flex items-center p-2 rounded-md hover:bg-slate-50 cursor-pointer">
                        <input type="checkbox" checked={attendees.includes(person.id)} onChange={(e) => handleAttendeeToggle(person.id, e.target.checked)} className="ms-3 h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                        <span className="text-slate-800 font-medium mx-3">{person.name}</span>
                        <span className="text-slate-500 text-sm me-auto">({person.role})</span>
                    </label>
                ))}
            </div>
          </div>

          <div>
             <h3 className="block text-sm font-medium text-slate-700 mb-2">جدول أعمال الاجتماع</h3>
             <div className="space-y-2">
                {agenda.map((item, index) => (
                    <div key={index} className="flex items-center space-x-2 rtl:space-x-reverse">
                        <input type="text" value={item} onChange={(e) => handleAgendaChange(index, e.target.value)} className="input-field" placeholder={`البند ${index + 1}`} />
                        <button type="button" onClick={() => removeAgendaItem(index)} className="p-2 text-slate-400 hover:text-red-600 disabled:opacity-50" disabled={agenda.length === 1 && agenda[0] === ''}><CloseIcon className="w-5 h-5"/></button>
                    </div>
                ))}
                <button type="button" onClick={addAgendaItem} className="flex items-center text-sm font-medium text-primary-600 hover:text-primary-800">
                    <PlusIcon className="w-4 h-4 ms-1" /> إضافة بند جديد
                </button>
             </div>
          </div>

          <div>
             <div className="flex justify-between items-center mb-2">
                <h3 className="block text-sm font-medium text-slate-700">التوصيات والقرارات</h3>
                <button 
                    type="button" 
                    onClick={handleGenerateRecommendations}
                    disabled={isGenerating}
                    className="btn btn-secondary text-sm py-1 px-3 !transform-none !shadow-sm flex items-center border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:opacity-50 disabled:cursor-wait"
                >
                    <SparklesIcon className="w-4 h-4 me-2" />
                    {isGenerating ? 'جارٍ الإنشاء...' : 'اقتراح توصيات بالذكاء الاصطناعي'}
                </button>
            </div>
             <div className="space-y-3">
                 {recommendations.map((rec, index) => (
                     <div key={index} className="p-3 bg-slate-50 rounded-lg border space-y-2">
                         <textarea 
                            value={rec.text} 
                            onChange={(e) => handleRecommendationChange(index, 'text', e.target.value)} 
                            className="input-field" placeholder={`نص التوصية ${index + 1}`} 
                            rows={2} required />
                         <div className="grid grid-cols-2 gap-2">
                            <input 
                                type="text" 
                                value={rec.responsibleParty}
                                onChange={(e) => handleRecommendationChange(index, 'responsibleParty', e.target.value)}
                                className="input-field" placeholder="جهة التنفيذ" />
                            <input 
                                type="text" 
                                value={rec.executionDuration}
                                onChange={(e) => handleRecommendationChange(index, 'executionDuration', e.target.value)}
                                className="input-field" placeholder="مدة التنفيذ" />
                         </div>
                         <button type="button" onClick={() => removeRecommendation(index)} className="text-xs text-red-500 hover:text-red-700" disabled={recommendations.length === 1}>حذف التوصية</button>
                     </div>
                 ))}
                 <button type="button" onClick={addRecommendation} className="flex items-center text-sm font-medium text-primary-600 hover:text-primary-800">
                    <PlusIcon className="w-4 h-4 ms-1" /> إضافة توصية جديدة
                </button>
             </div>
          </div>
      </div>
      
      <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t border-slate-200">
        <button type="button" onClick={onCancel} className="btn btn-secondary">إلغاء</button>
        <button type="submit" className="btn btn-primary">{initialData ? 'حفظ التعديلات' : 'إضافة المحضر'}</button>
      </div>
    </form>
  );
};

export default MeetingMinuteForm;