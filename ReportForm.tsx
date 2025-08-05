import React, { useState, useEffect, useRef } from 'react';
import { Report, Settings, ReportDomain, Semester } from '../types';
import { SparklesIcon } from './icons/SparklesIcon';
import { UploadIcon } from './icons/UploadIcon';
import { CloseIcon } from './icons/CloseIcon';
import { GoogleGenAI, Type } from "@google/genai";

interface ReportFormProps {
  onSave: (report: Omit<Report, 'id'> | Report) => void;
  onCancel: () => void;
  initialData: Report | null;
  settings: Settings;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

const compressImage = (file: File, maxWidth: number, maxHeight: number): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        if (width > height) {
          if (width > maxWidth) {
            height *= maxWidth / width;
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width *= maxHeight / height;
            height = maxHeight;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Could not get canvas context'));
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

const ReportForm: React.FC<ReportFormProps> = ({ onSave, onCancel, initialData, settings, addToast }) => {
  const [formData, setFormData] = useState<Omit<Report, 'id'>>({
    title: '',
    domain: ReportDomain.TEACHING_LEARNING,
    academicWeek: 'الأسبوع الأول',
    date: new Date().toISOString().split('T')[0],
    semester: Semester.FIRST,
    implementer: '',
    beneficiary: '',
    objective: '',
    description: '',
    evidenceImage1: undefined,
    evidenceImage2: undefined,
    creatorName: settings.principalName || '',
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const image1Ref = useRef<HTMLInputElement>(null);
  const image2Ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>, field: 'evidenceImage1' | 'evidenceImage2') => {
      if (e.target.files && e.target.files[0]) {
          try {
              const compressedDataUrl = await compressImage(e.target.files[0], 1024, 1024);
              setFormData(prev => ({...prev, [field]: compressedDataUrl}));
          } catch (error) {
              addToast('فشل ضغط الصورة.', 'error');
              console.error(error);
          }
      }
  }

  const handleGenerate = async () => {
    if (!formData.title.trim()) {
      addToast('الرجاء كتابة عنوان للتقرير أولاً.', 'error');
      return;
    }
    setIsGenerating(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `بناءً على عنوان التقرير التالي: "${formData.title}"، قم باقتراح هدف مناسب للتقرير، ووصف موجز للتقرير، وحدد الفصل الدراسي الأنسب (الفصل الأول، الفصل الثاني، الفصل الثالث). أعد النتائج بصيغة JSON.`;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        objective: { type: Type.STRING, description: 'الهدف المقترح للتقرير.' },
                        description: { type: Type.STRING, description: 'وصف موجز ومناسب للتقرير.' },
                        semester: { type: Type.STRING, description: 'الفصل الدراسي المقترح.', enum: Object.values(Semester) },
                    },
                    required: ["objective", "description", "semester"]
                },
            },
        });
        
        const jsonResponse = JSON.parse(response.text.trim());
        if (jsonResponse) {
            setFormData(prev => ({
                ...prev,
                objective: jsonResponse.objective || prev.objective,
                description: jsonResponse.description || prev.description,
                semester: jsonResponse.semester || prev.semester,
            }));
            addToast('تم إنشاء الاقتراحات بنجاح!', 'success');
        }

    } catch (error) {
        console.error("Error generating report details:", error);
        addToast('حدث خطأ أثناء الاتصال بالمساعد الذكي.', 'error');
    } finally {
        setIsGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(initialData ? { ...initialData, ...formData } : formData);
  };
  
  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[85vh] flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800">{initialData ? 'تعديل التقرير' : 'إضافة تقرير جديد'}</h2>
      
      <div className="flex-grow overflow-y-auto pr-4 -mr-4 space-y-6">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">عنوان التقرير</label>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} className="input-field" required />
            <button type="button" onClick={handleGenerate} disabled={isGenerating} className="btn btn-secondary !shadow-sm border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:opacity-50 flex-shrink-0">
              <SparklesIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
                <label htmlFor="domain" className="block text-sm font-medium text-slate-700 mb-1">المجال</label>
                <select name="domain" id="domain" value={formData.domain} onChange={handleChange} className="input-field">
                    {Object.values(ReportDomain).map(d => <option key={d} value={d}>{d}</option>)}
                </select>
            </div>
             <div>
                <label htmlFor="academicWeek" className="block text-sm font-medium text-slate-700 mb-1">الأسبوع الدراسي</label>
                <select name="academicWeek" id="academicWeek" value={formData.academicWeek} onChange={handleChange} className="input-field">
                    {Array.from({length: 13}, (_, i) => <option key={i+1} value={`الأسبوع ${i+1}`}>الأسبوع {i+1}</option>)}
                </select>
            </div>
             <div>
                <label htmlFor="date" className="block text-sm font-medium text-slate-700 mb-1">التاريخ</label>
                <input type="date" name="date" id="date" value={formData.date} onChange={handleChange} className="input-field" required />
            </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div>
                <label htmlFor="implementer" className="block text-sm font-medium text-slate-700 mb-1">المنفذ</label>
                <input type="text" name="implementer" id="implementer" value={formData.implementer} onChange={handleChange} className="input-field" />
            </div>
             <div>
                <label htmlFor="beneficiary" className="block text-sm font-medium text-slate-700 mb-1">المستفيد</label>
                <input type="text" name="beneficiary" id="beneficiary" value={formData.beneficiary} onChange={handleChange} className="input-field" />
            </div>
        </div>

        <div>
            <label htmlFor="objective" className="block text-sm font-medium text-slate-700 mb-1">الهدف</label>
            <textarea name="objective" id="objective" value={formData.objective} onChange={handleChange} rows={2} className="input-field"></textarea>
        </div>
        <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">الوصف</label>
            <textarea name="description" id="description" value={formData.description} onChange={handleChange} rows={4} className="input-field"></textarea>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">الشواهد (صور)</label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2].map(i => (
                <div key={i} className="flex items-center space-x-2 rtl:space-x-reverse">
                    <button type="button" onClick={() => (i === 1 ? image1Ref : image2Ref).current?.click()} className="btn btn-secondary border-dashed w-full">
                        <UploadIcon className="w-5 h-5 me-2" />
                        <span>{`اختيار صورة ${i}`}</span>
                    </button>
                    {formData[`evidenceImage${i as 1|2}`] && (
                        <div className="relative flex-shrink-0">
                            <img src={formData[`evidenceImage${i as 1|2}`]} alt={`شاهد ${i}`} className="h-12 w-12 rounded-md object-cover"/>
                            <button type="button" onClick={() => setFormData(p => ({...p, [`evidenceImage${i as 1|2}`]: undefined}))} className="absolute -top-1 -right-1 bg-white p-0.5 rounded-full shadow text-red-500 hover:bg-red-50">
                                <CloseIcon className="w-3 h-3"/>
                            </button>
                        </div>
                    )}
                </div>
            ))}
             <input type="file" accept="image/*" ref={image1Ref} onChange={(e) => handleImageChange(e, 'evidenceImage1')} className="hidden" />
             <input type="file" accept="image/*" ref={image2Ref} onChange={(e) => handleImageChange(e, 'evidenceImage2')} className="hidden" />
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="creatorName" className="block text-sm font-medium text-slate-700 mb-1">معد التقرير</label>
                <input type="text" name="creatorName" id="creatorName" value={formData.creatorName} onChange={handleChange} className="input-field" />
            </div>
             <div>
                <label htmlFor="semester" className="block text-sm font-medium text-slate-700 mb-1">الفصل الدراسي</label>
                <select name="semester" id="semester" value={formData.semester} onChange={handleChange} className="input-field">
                     {Object.values(Semester).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>
        </div>

      </div>

      <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t">
        <button type="button" onClick={onCancel} className="btn btn-secondary">إلغاء</button>
        <button type="submit" className="btn btn-primary">{initialData ? 'حفظ التعديلات' : 'حفظ التقرير'}</button>
      </div>
    </form>
  );
};

export default ReportForm;
