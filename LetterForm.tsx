import React, { useState, useEffect, useRef } from 'react';
import { Letter, Settings, AddresseeHonorific, LetterTableData, LetterDistribution } from '../types';
import { UploadIcon } from './icons/UploadIcon';
import { CloseIcon } from './icons/CloseIcon';
import { PlusIcon } from './icons/PlusIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { GoogleGenAI } from "@google/genai";


interface LetterFormProps {
  onSave: (letter: Omit<Letter, 'id'> | Letter) => void;
  onCancel: () => void;
  initialData: Letter | null;
  settings: Settings;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

const fileToBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
});


const LetterForm: React.FC<LetterFormProps> = ({ onSave, onCancel, initialData, settings, addToast }) => {
  const [formData, setFormData] = useState({
    referenceNumber: '',
    subject: '',
    title: '',
    addresseeHonorific: AddresseeHonorific.RESPECTED,
    addresseeName: '',
    body: '',
    tableData: undefined as LetterTableData | undefined,
    senderName: settings.principalName || '',
    senderTitle: 'مدير المدرسة',
    attachmentsCount: 0,
    signatureUrl: undefined as string | undefined,
    sealUrl: undefined as string | undefined,
    qrCodeUrl: undefined as string | undefined,
    distributionList: [{ id: `dist_${Date.now()}`, type: 'أصل' as 'أصل' | 'صورة', recipient: '' }],
  });
  
  const [isGenerating, setIsGenerating] = useState(false);

  const signatureRef = useRef<HTMLInputElement>(null);
  const sealRef = useRef<HTMLInputElement>(null);
  const qrRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialData) {
      const { id, creationDate, ...rest } = initialData;
      setFormData(prev => ({ ...prev, ...rest }));
    }
  }, [initialData]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
     setFormData(prev => ({ ...prev, [name]: type === 'number' ? (parseInt(value, 10) || 0) : value }));
  };
  
  const handleAttachmentChange = async (e: React.ChangeEvent<HTMLInputElement>, field: 'signatureUrl' | 'sealUrl' | 'qrCodeUrl') => {
      if (e.target.files && e.target.files[0]) {
          const base64 = await fileToBase64(e.target.files[0]);
          setFormData(prev => ({...prev, [field]: base64}));
      }
  }

  const handleGenerateBody = async () => {
    if (!formData.subject.trim() && !formData.title.trim()) {
        addToast("الرجاء كتابة عنوان أو شأن للخطاب أولاً.", 'error');
        return;
    }
    setIsGenerating(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `
بصفتك خبيرًا في المراسلات الإدارية الرسمية، قم بكتابة **صلب الموضوع فقط** لخطاب رسمي بناءً على التفاصيل التالية:
- **الموضوع الرئيسي (شأن الخطاب):** "${formData.subject || formData.title}"
- **المرسل إليه:** ${formData.addresseeHonorific} / ${formData.addresseeName}

**المطلوب:**
- اكتب نصًا واضحًا ومباشرًا يشرح بالتفصيل ما يتعلق بالموضوع الرئيسي.
- **لا تقم** بكتابة أي تحية افتتاحية (مثل السلام عليكم) أو تحية ختامية (مثل وتقبلوا التقدير).
- يجب أن يكون الأسلوب مهنيًا ولغة الكتابة سليمة وخالية من الأخطاء.
- النص الناتج يجب أن يكون جاهزًا لوضعه مباشرة في حقل محتوى الخطاب.
`;
        
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        const generatedText = response.text;
        if (generatedText) {
            setFormData(prev => ({ ...prev, body: generatedText.trim() }));
            addToast('تم إنشاء المحتوى بنجاح!', 'success');
        } else {
             addToast('لم يتمكن المساعد الذكي من إنشاء محتوى.', 'error');
        }

    } catch (error) {
        console.error("Error generating letter body:", error);
        addToast('حدث خطأ أثناء الاتصال بالمساعد الذكي.', 'error');
    } finally {
        setIsGenerating(false);
    }
  };


  const handleTableToggle = (checked: boolean) => {
      if (checked) {
          setFormData(prev => ({...prev, tableData: { headers: [''], rows: [['']]}}));
      } else {
          setFormData(prev => ({...prev, tableData: undefined}));
      }
  };
  
  const handleTableDimChange = (type: 'cols' | 'rows', value: number) => {
    setFormData(prev => {
        if (!prev.tableData) return prev;
        const { headers, rows } = prev.tableData;
        if (type === 'cols') {
            const newHeaders = Array.from({ length: value }, (_, i) => headers[i] || '');
            const newRows = rows.map(row => Array.from({ length: value }, (_, i) => row[i] || ''));
            return {...prev, tableData: { headers: newHeaders, rows: newRows }};
        } else {
            const newRows = Array.from({ length: value }, (_, i) => rows[i] || Array(headers.length).fill(''));
            return {...prev, tableData: { headers, rows: newRows }};
        }
    });
  }
  
  const handleTableCellChange = (type: 'header' | 'cell', rowIndex: number, colIndex: number, value: string) => {
      setFormData(prev => {
        if (!prev.tableData) return prev;
        let newTableData = JSON.parse(JSON.stringify(prev.tableData));
        if (type === 'header') {
            newTableData.headers[colIndex] = value;
        } else {
            newTableData.rows[rowIndex][colIndex] = value;
        }
        return { ...prev, tableData: newTableData };
      });
  }

  const handleDistributionChange = (id: string, field: 'type' | 'recipient', value: string) => {
      setFormData(prev => ({
          ...prev,
          distributionList: prev.distributionList.map(d => d.id === id ? {...d, [field]: value} : d)
      }));
  }
  
  const addDistribution = () => {
      setFormData(prev => ({
          ...prev,
          distributionList: [...prev.distributionList, { id: `dist_${Date.now()}`, type: 'صورة', recipient: '' }]
      }));
  }
  
  const removeDistribution = (id: string) => {
    setFormData(prev => ({
        ...prev,
        distributionList: prev.distributionList.filter(d => d.id !== id)
    }));
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const letterData = { ...formData, creationDate: new Date().toISOString() };
    onSave(initialData ? { ...initialData, ...letterData } : letterData);
  };
  
  const attachmentFields: {
    field: 'signatureUrl' | 'sealUrl' | 'qrCodeUrl';
    ref: React.RefObject<HTMLInputElement>;
    label: string;
  }[] = [
    { field: 'signatureUrl', ref: signatureRef, label: 'التوقيع' },
    { field: 'sealUrl', ref: sealRef, label: 'الختم' },
    { field: 'qrCodeUrl', ref: qrRef, label: 'QR' },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[85vh] flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800">{initialData ? 'تعديل الخطاب' : 'إنشاء خطاب جديد'}</h2>
      
      <div className="flex-grow overflow-y-auto pr-4 -mr-4 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">عنوان الخطاب (داخلي)</label>
              <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label htmlFor="subject" className="block text-sm font-medium text-slate-700 mb-1">شأن الخطاب (رسمي)</label>
              <input type="text" name="subject" id="subject" value={formData.subject} onChange={handleChange} className="input-field" required placeholder='مثال: بشأن المشاركة المجتمعية' />
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="addresseeHonorific" className="block text-sm font-medium text-slate-700 mb-1">لقب المرسل إليه</label>
                <select name="addresseeHonorific" id="addresseeHonorific" value={formData.addresseeHonorific} onChange={handleChange} className="input-field">
                    {Object.values(AddresseeHonorific).map(h => <option key={h} value={h}>{h}</option>)}
                </select>
            </div>
             <div>
                <label htmlFor="addresseeName" className="block text-sm font-medium text-slate-700 mb-1">اسم المرسل إليه</label>
                <input type="text" name="addresseeName" id="addresseeName" value={formData.addresseeName} onChange={handleChange} className="input-field" />
            </div>
        </div>
        <div>
          <label htmlFor="body" className="block text-sm font-medium text-slate-700 mb-1">محتوى الخطاب</label>
           <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <textarea name="body" id="body" value={formData.body} onChange={handleChange} rows={8} className="input-field" />
                <button type="button" onClick={handleGenerateBody} disabled={isGenerating} className="btn btn-secondary !shadow-sm border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:opacity-50 flex-shrink-0 self-start">
                    <SparklesIcon className="w-5 h-5" />
                </button>
           </div>
        </div>
        
        <div>
            <label className="flex items-center cursor-pointer">
                <input type="checkbox" checked={!!formData.tableData} onChange={e => handleTableToggle(e.target.checked)} className="h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"/>
                <span className="mx-2 text-sm font-medium text-slate-700">إدراج جدول في الخطاب</span>
            </label>
            {formData.tableData && (
                <div className="mt-2 p-4 border rounded-lg bg-slate-50 space-y-4 animate-fade-in-fast">
                    <div className="flex items-center gap-4">
                        <label className="text-sm">الأعمدة: <input type="number" min="1" value={formData.tableData.headers.length} onChange={e => handleTableDimChange('cols', parseInt(e.target.value) || 1)} className="input-field w-16 text-center py-1" /></label>
                        <label className="text-sm">الصفوف: <input type="number" min="1" value={formData.tableData.rows.length} onChange={e => handleTableDimChange('rows', parseInt(e.target.value) || 1)} className="input-field w-16 text-center py-1" /></label>
                    </div>
                    <div className="overflow-x-auto">
                         <table className="w-full text-sm">
                            <thead>
                                <tr>
                                    {formData.tableData.headers.map((_, colIndex) => (
                                        <th key={colIndex} className="p-1"><input type="text" value={formData.tableData!.headers[colIndex]} onChange={e => handleTableCellChange('header', 0, colIndex, e.target.value)} className="input-field py-1 font-bold" placeholder={`رأس ${colIndex+1}`}/></th>
                                    ))}
                                </tr>
                            </thead>
                             <tbody>
                                {formData.tableData.rows.map((_, rowIndex) => (
                                    <tr key={rowIndex}>
                                        {formData.tableData!.headers.map((__, colIndex) => (
                                            <td key={colIndex} className="p-1"><input type="text" value={formData.tableData!.rows[rowIndex][colIndex]} onChange={e => handleTableCellChange('cell', rowIndex, colIndex, e.target.value)} className="input-field py-1" placeholder="بيانات"/></td>
                                        ))}
                                    </tr>
                                ))}
                             </tbody>
                         </table>
                    </div>
                </div>
            )}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="senderName" className="block text-sm font-medium text-slate-700 mb-1">مقدم الخطاب (الاسم)</label>
                <input type="text" name="senderName" id="senderName" value={formData.senderName} onChange={handleChange} className="input-field" />
            </div>
            <div>
                <label htmlFor="senderTitle" className="block text-sm font-medium text-slate-700 mb-1">صفة مقدم الخطاب</label>
                <input type="text" name="senderTitle" id="senderTitle" value={formData.senderTitle} onChange={handleChange} className="input-field" />
            </div>
        </div>
        
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">المرفقات</label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                     <label htmlFor="attachmentsCount" className="block text-xs font-medium text-slate-600 mb-1">عدد المرفقات</label>
                     <input type="number" name="attachmentsCount" id="attachmentsCount" value={formData.attachmentsCount} onChange={handleChange} className="input-field" min="0" />
                </div>
                {attachmentFields.map(({ field, ref, label }) => (
                  <div key={field}>
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <button type="button" onClick={() => ref.current?.click()} className="btn btn-secondary border-dashed w-full">
                        <UploadIcon className="w-5 h-5 me-2" />
                        <span>{label}</span>
                      </button>
                      {formData[field] && (
                        <div className="relative flex-shrink-0">
                          <img src={formData[field] as string} alt={label} className="h-12 w-12 rounded-md object-contain bg-slate-100 p-1" />
                          <button type="button" onClick={() => setFormData(p => ({...p, [field]: undefined}))} className="absolute -top-1 -right-1 bg-white p-0.5 rounded-full shadow text-red-500 hover:bg-red-50">
                            <CloseIcon className="w-3 h-3" />
                          </button>
                        </div>
                      )}
                    </div>
                    <input type="file" accept="image/*" ref={ref} onChange={(e) => handleAttachmentChange(e, field)} className="hidden" />
                  </div>
                ))}
            </div>
        </div>
        
        <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">قائمة التوزيع</label>
            <div className="space-y-2">
            {formData.distributionList.map(dist => (
                <div key={dist.id} className="grid grid-cols-12 gap-2 items-center">
                    <div className="col-span-4">
                        <select value={dist.type} onChange={e => handleDistributionChange(dist.id, 'type', e.target.value)} className="input-field">
                            <option value="أصل">أصل</option>
                            <option value="صورة">صورة</option>
                        </select>
                    </div>
                    <div className="col-span-7">
                        <input type="text" value={dist.recipient} onChange={e => handleDistributionChange(dist.id, 'recipient', e.target.value)} placeholder="الجهة المستلمة" className="input-field" />
                    </div>
                    <div className="col-span-1">
                        <button type="button" onClick={() => removeDistribution(dist.id)} className="p-2 text-slate-400 hover:text-red-600"><CloseIcon className="w-5 h-5"/></button>
                    </div>
                </div>
            ))}
             <button type="button" onClick={addDistribution} className="btn btn-secondary text-sm w-full border-dashed"><PlusIcon className="w-4 h-4 me-2"/> إضافة توزيع</button>
            </div>
        </div>

      </div>

      <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-4 border-t">
        <button type="button" onClick={onCancel} className="btn btn-secondary">إلغاء</button>
        <button type="submit" className="btn btn-primary">{initialData ? 'حفظ التعديلات' : 'حفظ الخطاب'}</button>
      </div>
    </form>
  );
};

export default LetterForm;