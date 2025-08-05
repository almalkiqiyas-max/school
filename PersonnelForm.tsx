import React, { useState, useEffect, useRef } from 'react';
import { Personnel, MaritalStatus, TeachingSubject, PersonnelFile, Settings } from '../types';
import { PlusIcon } from './icons/PlusIcon';
import { CloseIcon } from './icons/CloseIcon';
import { UserIcon } from './icons/UserIcon';
import { UploadIcon } from './icons/UploadIcon';
import { FileIcon } from './icons/FileIcon';

interface PersonnelFormProps {
  onSave: (person: Omit<Personnel, 'id'> | Personnel) => void;
  onCancel: () => void;
  initialData: Personnel | null;
  employeeIdForNew?: string;
  settings: Settings;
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
        if (!ctx) {
          return reject(new Error('Could not get canvas context'));
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8)); // 80% quality JPEG
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};


const PersonnelForm: React.FC<PersonnelFormProps> = ({ onSave, onCancel, initialData, employeeIdForNew, settings }) => {
  const [formData, setFormData] = useState({
    name: '',
    employeeId: '',
    role: settings.teacherRoles[0] || settings.adminRoles[0] || '',
    customRole: '',
    nationality: 'سعودي',
    nationalId: '',
    maritalStatus: MaritalStatus.SINGLE,
    email: '',
    phone: '',
    joinDate: '',
    qualification: '',
    specialization: '',
    graduationDate: '',
    hasProfessionalLicense: false,
  });
  
  const [teachingSubjects, setTeachingSubjects] = useState<TeachingSubject[]>([{ id: `ts_${Date.now()}`, subject: '', periods: 0 }]);
  const [avatarPreview, setAvatarPreview] = useState<string>('');
  const [files, setFiles] = useState<PersonnelFile[]>([]);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        employeeId: initialData.employeeId || '',
        role: initialData.role || settings.teacherRoles[0] || settings.adminRoles[0] || '',
        customRole: initialData.customRole || '',
        nationality: initialData.nationality || 'سعودي',
        nationalId: initialData.nationalId || '',
        maritalStatus: initialData.maritalStatus || MaritalStatus.SINGLE,
        email: initialData.email || '',
        phone: initialData.phone || '',
        joinDate: initialData.joinDate || '',
        qualification: initialData.qualification || '',
        specialization: initialData.specialization || '',
        graduationDate: initialData.graduationDate || '',
        hasProfessionalLicense: initialData.hasProfessionalLicense ?? false,
      });
      setTeachingSubjects(initialData.teachingSubjects && initialData.teachingSubjects.length > 0 ? initialData.teachingSubjects : [{ id: `ts_${Date.now()}`, subject: '', periods: 0 }]);
      setFiles(initialData.files || []);
      setAvatarPreview(initialData.avatarUrl || '');
    } else {
        setFormData({
            name: '',
            employeeId: employeeIdForNew || '',
            role: settings.teacherRoles[0] || settings.adminRoles[0] || '',
            customRole: '',
            nationality: 'سعودي',
            nationalId: '',
            maritalStatus: MaritalStatus.SINGLE,
            email: '',
            phone: '',
            joinDate: '',
            qualification: '',
            specialization: '',
            graduationDate: '',
            hasProfessionalLicense: false,
        });
        setTeachingSubjects([{ id: `ts_${Date.now()}`, subject: '', periods: 0 }]);
        setFiles([]);
        setAvatarPreview('');
    }
  }, [initialData, employeeIdForNew, settings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/[^0-9+]/g, ''); // Allow only numbers and '+'
    if (value.startsWith('05')) {
        value = `+966${value.substring(1)}`;
    } else if (value.startsWith('5') && !value.startsWith('+9665') && value.length === 9) {
        value = `+966${value}`;
    }
    setFormData(prev => ({...prev, phone: value}));
  }

  const handleSubjectChange = (id: string, field: keyof Omit<TeachingSubject, 'id'>, value: string | number) => {
    setTeachingSubjects(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };
  
  const addSubject = () => setTeachingSubjects([...teachingSubjects, { id: `ts_${Date.now()}`, subject: '', periods: 0 }]);
  const removeSubject = (id: string) => {
    if (teachingSubjects.length > 1) {
      setTeachingSubjects(teachingSubjects.filter((s) => s.id !== id));
    } else {
        setTeachingSubjects([{ id: `ts_${Date.now()}`, subject: '', periods: 0 }]);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      try {
        const compressedDataUrl = await compressImage(file, 256, 256);
        setAvatarPreview(compressedDataUrl);
      } catch (error) {
        console.error("Failed to compress avatar, using original file:", error);
        const reader = new FileReader();
        reader.onloadend = () => {
          setAvatarPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
     if (e.target.files) {
        const newFilesPromises = Array.from(e.target.files).map(async (file): Promise<PersonnelFile> => {
          let type: 'pdf' | 'image' | 'doc';
          if (file.type.startsWith('image/')) type = 'image';
          else if (file.type === 'application/pdf') type = 'pdf';
          else type = 'doc';

          if (type === 'image') {
            try {
              const dataUrl = await compressImage(file, 1024, 1024);
              const newName = file.name.replace(/\.[^/.]+$/, ".jpg");
              return {
                id: `new_${Date.now()}_${newName}`,
                name: newName,
                size: `${(dataUrl.length / (1024 * 1024)).toFixed(2)} MB`,
                type,
                url: dataUrl
              };
            } catch (error) {
              console.error("Image compression failed, falling back to original file.", error);
            }
          }
          
          // Fallback for non-images or if compression fails
          return new Promise((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => {
                  resolve({
                      id: `new_${Date.now()}_${file.name}`,
                      name: file.name,
                      size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
                      type,
                      url: reader.result as string
                  });
              };
              reader.readAsDataURL(file);
          });
        });

        const resolvedNewFiles = await Promise.all(newFilesPromises);
        setFiles(prev => [...prev, ...resolvedNewFiles]);
     }
  };

  const removeFile = (fileId: string) => {
      setFiles(files.filter(f => f.id !== fileId));
  }
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalSubjects = teachingSubjects.filter(s => s.subject && s.periods > 0);
    const personData = { 
        ...formData, 
        avatarUrl: avatarPreview, 
        teachingSubjects: settings.teacherRoles.includes(formData.role) ? finalSubjects : [],
        files: files
    };

    if (initialData?.id) {
        onSave({ ...personData, id: initialData.id });
    } else {
        onSave(personData);
    }
  };

  const isTeacher = settings.teacherRoles.includes(formData.role);

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[85vh] flex flex-col">
      <h2 className="text-2xl font-bold text-slate-800">{initialData ? `تعديل بيانات: ${initialData.name}` : 'إضافة منسوب جديد'}</h2>
      
      <div className="flex-grow overflow-y-auto pr-4 -mr-4 space-y-8">
        <fieldset className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
            <legend className="sr-only">المعلومات الأساسية</legend>
            <div className="md:col-span-1 flex flex-col items-center">
                <label className="block text-sm font-medium text-slate-700 mb-2">الصورة الشخصية</label>
                <div className="relative">
                    {avatarPreview ? (
                        <img src={avatarPreview} alt="الصورة الشخصية" className="h-32 w-32 rounded-full object-cover ring-2 ring-slate-200"/>
                    ) : (
                        <div className="h-32 w-32 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border ring-2 ring-slate-200">
                            <UserIcon className="h-16 w-16"/>
                        </div>
                    )}
                    <input type="file" accept="image/*" ref={avatarInputRef} onChange={handleAvatarChange} className="hidden" />
                    <button type="button" onClick={() => avatarInputRef.current?.click()} className="absolute -bottom-1 -right-1 bg-white p-2 rounded-full shadow-md border hover:bg-slate-100">
                         <UploadIcon className="h-5 w-5 text-slate-600" />
                    </button>
                </div>
            </div>
            <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">الاسم الكامل</label>
                    <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="input-field" required />
                </div>
                <div>
                    <label htmlFor="employeeId" className="block text-sm font-medium text-slate-700 mb-1">الرقم الوظيفي</label>
                    <input 
                        type="text" name="employeeId" id="employeeId" value={formData.employeeId} onChange={handleChange} 
                        className={`input-field ${!initialData ? 'bg-slate-100' : ''}`} required readOnly={!initialData} 
                    />
                </div>
                <div>
                    <label htmlFor="nationality" className="block text-sm font-medium text-slate-700 mb-1">الجنسية</label>
                    <input type="text" name="nationality" id="nationality" value={formData.nationality} onChange={handleChange} className="input-field" />
                </div>
                 <div>
                    <label htmlFor="nationalId" className="block text-sm font-medium text-slate-700 mb-1">رقم الهوية/الإقامة</label>
                    <input type="text" name="nationalId" id="nationalId" value={formData.nationalId} onChange={handleChange} className="input-field" />
                </div>
            </div>
        </fieldset>

        <fieldset>
            <legend className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">البيانات الوظيفية والأكاديمية</legend>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <label htmlFor="role" className="block text-sm font-medium text-slate-700 mb-1">تصنيف الكادر</label>
                    <select name="role" id="role" value={formData.role} onChange={handleChange} className="input-field">
                        <optgroup label="الكادر التعليمي">
                          {settings.teacherRoles.map(roleValue => <option key={roleValue} value={roleValue}>{roleValue}</option>)}
                        </optgroup>
                        <optgroup label="الكادر الإداري">
                          {settings.adminRoles.map(roleValue => <option key={roleValue} value={roleValue}>{roleValue}</option>)}
                        </optgroup>
                    </select>
                </div>
                <div className="md:col-span-2">
                    <label htmlFor="customRole" className="block text-sm font-medium text-slate-700 mb-1">تصنيف إضافي (اختياري)</label>
                    <input type="text" name="customRole" id="customRole" value={formData.customRole || ''} onChange={handleChange} className="input-field" placeholder="مثال: منسق موهوبين" />
                </div>
                <div>
                    <label htmlFor="qualification" className="block text-sm font-medium text-slate-700 mb-1">المؤهل العلمي</label>
                    <input type="text" name="qualification" id="qualification" value={formData.qualification} onChange={handleChange} className="input-field" />
                </div>
                <div>
                    <label htmlFor="specialization" className="block text-sm font-medium text-slate-700 mb-1">التخصص</label>
                    <input type="text" name="specialization" id="specialization" value={formData.specialization} onChange={handleChange} className="input-field" />
                </div>
                <div>
                    <label htmlFor="graduationDate" className="block text-sm font-medium text-slate-700 mb-1">تاريخ التخرج</label>
                    <input type="date" name="graduationDate" id="graduationDate" value={formData.graduationDate} onChange={handleChange} className="input-field" />
                </div>
                <div>
                    <label htmlFor="joinDate" className="block text-sm font-medium text-slate-700 mb-1">تاريخ الانضمام</label>
                    <input type="date" name="joinDate" id="joinDate" value={formData.joinDate} onChange={handleChange} className="input-field" />
                </div>
                <div className="md:col-span-3">
                     <label className="block text-sm font-medium text-slate-700 mb-2">هل لديه رخصة مهنية أو ما يعادلها؟</label>
                     <div className="flex items-center space-x-4 rtl:space-x-reverse">
                         <label className="flex items-center">
                             <input type="radio" name="hasProfessionalLicense" checked={formData.hasProfessionalLicense === true} onChange={() => setFormData(p => ({...p, hasProfessionalLicense: true}))} className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300" />
                             <span className="mx-2 text-sm text-slate-700">نعم</span>
                         </label>
                         <label className="flex items-center">
                             <input type="radio" name="hasProfessionalLicense" checked={formData.hasProfessionalLicense === false} onChange={() => setFormData(p => ({...p, hasProfessionalLicense: false}))} className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300" />
                             <span className="mx-2 text-sm text-slate-700">لا</span>
                         </label>
                     </div>
                </div>
            </div>
        </fieldset>

        <fieldset>
             <legend className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">بيانات التواصل</legend>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                 <div>
                    <label htmlFor="maritalStatus" className="block text-sm font-medium text-slate-700 mb-1">الحالة الاجتماعية</label>
                    <select name="maritalStatus" id="maritalStatus" value={formData.maritalStatus} onChange={handleChange} className="input-field">
                        {Object.values(MaritalStatus).map(status => <option key={status} value={status}>{status}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1">رقم الهاتف</label>
                    <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handlePhoneChange} className="input-field" style={{direction: 'ltr', textAlign: 'right'}} />
                </div>
                <div className="md:col-span-3">
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">البريد الإلكتروني</label>
                    <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} className="input-field" style={{direction: 'ltr', textAlign: 'right'}} />
                </div>
             </div>
        </fieldset>
        
        {isTeacher && (
          <fieldset>
             <legend className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">المواد الدراسية</legend>
             <div className="space-y-2">
                 {teachingSubjects.map((item, index) => (
                    <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
                        <div className="col-span-7">
                             <label htmlFor={`subject-${item.id}`} className="sr-only">اسم المادة</label>
                             <input id={`subject-${item.id}`} type="text" value={item.subject} onChange={e => handleSubjectChange(item.id, 'subject', e.target.value)} className="input-field" placeholder="اسم المادة" />
                        </div>
                        <div className="col-span-4">
                             <label htmlFor={`periods-${item.id}`} className="sr-only">عدد الحصص</label>
                             <input id={`periods-${item.id}`} type="number" value={item.periods} onChange={e => handleSubjectChange(item.id, 'periods', parseInt(e.target.value) || 0)} className="input-field" placeholder="عدد الحصص" />
                        </div>
                        <div className="col-span-1">
                            <button type="button" onClick={() => removeSubject(item.id)} className="p-2 text-slate-400 hover:text-red-600 disabled:opacity-50" disabled={teachingSubjects.length === 1 && item.subject === ''}>
                                <CloseIcon className="w-5 h-5"/>
                            </button>
                        </div>
                    </div>
                 ))}
                 <button type="button" onClick={addSubject} className="flex items-center text-sm font-medium text-primary-600 hover:text-primary-800">
                    <PlusIcon className="w-4 h-4 me-1"/>
                    إضافة مادة
                </button>
             </div>
          </fieldset>
        )}

        <fieldset>
             <legend className="text-lg font-bold text-slate-800 border-b pb-2 mb-4">الملفات المرفقة</legend>
             <div className="space-y-3">
                {files.map(file => (
                  <div key={file.id} className="flex items-center justify-between bg-slate-100 p-2 rounded-md border">
                      <div className="flex items-center space-x-2 rtl:space-x-reverse min-w-0">
                          <FileIcon type={file.type} className="h-6 w-6 text-primary-700 flex-shrink-0" />
                          <span className="text-sm text-slate-700 truncate">{file.name}</span>
                          <span className="text-xs text-slate-500 flex-shrink-0">({file.size})</span>
                      </div>
                      <button type="button" onClick={() => removeFile(file.id)} className="p-1 text-slate-400 hover:text-red-600">
                          <CloseIcon className="w-4 h-4" />
                      </button>
                  </div>
                ))}
             </div>
             <div className="mt-4">
                <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple className="hidden" />
                <button type="button" onClick={() => fileInputRef.current?.click()} className="btn btn-secondary w-full border-dashed">
                    <PlusIcon className="w-5 h-5 me-2" />
                    <span>إضافة ملف جديد</span>
                </button>
             </div>
        </fieldset>
      </div>

      <div className="flex justify-between items-center pt-6 border-t">
        <div className="flex space-x-3 rtl:space-x-reverse">
        </div>
        <div className="flex space-x-3 rtl:space-x-reverse">
          <button type="button" onClick={onCancel} className="btn btn-secondary">إلغاء</button>
          <button type="submit" className="btn btn-primary">{initialData ? 'حفظ التعديلات' : 'إضافة المنسوب'}</button>
        </div>
      </div>
    </form>
  );
};

export default PersonnelForm;