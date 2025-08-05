import React, { useState } from 'react';
import { OperationalPlan, Settings, Personnel, Committee, Team, SwotItem, SwotAnalysis, OperationalObjective, Initiative } from '../types';
import { SaveIcon } from './icons/SaveIcon';
import { ClipboardListIcon } from './icons/ClipboardListIcon';
import { PlusIcon } from './icons/PlusIcon';
import { CloseIcon } from './icons/CloseIcon';
import Modal from './Modal';
import { DownloadIcon } from './icons/DownloadIcon';
import OperationalPlanPrintout from './OperationalPlanPrintout';
import InitiativeForm from './InitiativeForm';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { TargetIcon } from './icons/TargetIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { GoogleGenAI, Type } from "@google/genai";

interface OperationalPlanPageProps {
  plan: OperationalPlan;
  settings: Settings;
  personnelList: Personnel[];
  committees: Committee[];
  teams: Team[];
  onSave: (plan: OperationalPlan) => void;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h2 className="text-xl font-bold text-slate-800 mb-6 border-b pb-3">{title}</h2>
        {children}
    </div>
);

const SwotSection: React.FC<{ 
    swot: SwotAnalysis, 
    onChange: (swot: SwotAnalysis) => void,
    settings: Settings,
    addToast: (message: string, type?: 'success' | 'error') => void 
}> = ({ swot, onChange, settings, addToast }) => {
    const [isGeneratingSwot, setIsGeneratingSwot] = useState(false);
    
    const handleGenerateSwot = async () => {
        setIsGeneratingSwot(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `
                بصفتك خبير استراتيجي في التخطيط التعليمي، قم بإعداد تحليل SWOT مبدئي لمدرسة بالبيانات التالية:
                - اسم المدرسة: ${settings.schoolName}
                - المرحلة الدراسية: ${settings.schoolStage}
                - عدد الطلاب: ${settings.studentCount}
                - عدد الفصول: ${settings.classroomCount}
                
                اقترح 3-4 نقاط لكل قسم من أقسام SWOT (نقاط القوة، نقاط الضعف، الفرص، التهديدات). يجب أن تكون النقاط عامة ومناسبة لنوع المدرسة المحدد.
                أعد النتائج بصيغة JSON حصراً.
            `;

            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.OBJECT,
                        properties: {
                            strengths: { type: Type.ARRAY, description: "قائمة بنقاط القوة", items: { type: Type.STRING } },
                            weaknesses: { type: Type.ARRAY, description: "قائمة بنقاط الضعف", items: { type: Type.STRING } },
                            opportunities: { type: Type.ARRAY, description: "قائمة بالفرص", items: { type: Type.STRING } },
                            threats: { type: Type.ARRAY, description: "قائمة بالتهديدات", items: { type: Type.STRING } },
                        },
                        required: ["strengths", "weaknesses", "opportunities", "threats"]
                    },
                },
            });

            const jsonResponse = JSON.parse(response.text.trim());
            
            if (jsonResponse) {
                const newSwot: SwotAnalysis = {
                    strengths: [...swot.strengths.filter(s => s.text.trim()), ...jsonResponse.strengths.map((text: string) => ({ id: `swot_${Date.now()}_s_${Math.random()}`, text }))],
                    weaknesses: [...swot.weaknesses.filter(s => s.text.trim()), ...jsonResponse.weaknesses.map((text: string) => ({ id: `swot_${Date.now()}_w_${Math.random()}`, text }))],
                    opportunities: [...swot.opportunities.filter(s => s.text.trim()), ...jsonResponse.opportunities.map((text: string) => ({ id: `swot_${Date.now()}_o_${Math.random()}`, text }))],
                    threats: [...swot.threats.filter(s => s.text.trim()), ...jsonResponse.threats.map((text: string) => ({ id: `swot_${Date.now()}_t_${Math.random()}`, text }))],
                };
                onChange(newSwot);
                addToast('تم إنشاء تحليل SWOT المقترح بنجاح!');
            } else {
                addToast('لم يتمكن المساعد الذكي من إنشاء تحليل SWOT.', 'error');
            }
        } catch (error) {
            console.error("Error generating SWOT:", error);
            addToast('حدث خطأ أثناء الاتصال بالمساعد الذكي.', 'error');
        } finally {
            setIsGeneratingSwot(false);
        }
    };

    const handleItemChange = (type: keyof SwotAnalysis, index: number, text: string) => {
        const newSwot = { ...swot };
        newSwot[type][index].text = text;
        onChange(newSwot);
    };

    const addItem = (type: keyof SwotAnalysis) => {
        const newSwot = { ...swot };
        newSwot[type].push({ id: `swot_${Date.now()}`, text: '' });
        onChange(newSwot);
    };

    const removeItem = (type: keyof SwotAnalysis, id: string) => {
        const newSwot = { ...swot };
        newSwot[type] = newSwot[type].filter(item => item.id !== id);
        onChange(newSwot);
    };

    const renderList = (type: keyof SwotAnalysis, title: string, color: string) => (
        <div className={`bg-slate-50 p-4 rounded-lg border-t-4 ${color}`}>
            <h3 className="font-bold text-slate-700 mb-3">{title}</h3>
            <div className="space-y-2">
                {(swot[type] || []).map((item, index) => (
                    <div key={item.id} className="flex items-center space-x-2 rtl:space-x-reverse">
                        <input
                            type="text"
                            value={item.text}
                            onChange={(e) => handleItemChange(type, index, e.target.value)}
                            className="input-field flex-grow"
                            placeholder={`البند ${index + 1}`}
                        />
                        <button type="button" onClick={() => removeItem(type, item.id)} className="p-2 text-slate-400 hover:text-red-600">
                            <CloseIcon className="w-5 h-5"/>
                        </button>
                    </div>
                ))}
            </div>
             <button type="button" onClick={() => addItem(type)} className="btn btn-secondary text-sm mt-3 w-full border-dashed">
                <PlusIcon className="w-4 h-4 me-2"/> إضافة
            </button>
        </div>
    );
    
    return (
         <>
            <div className="flex justify-end mb-4">
                <button
                    type="button"
                    onClick={handleGenerateSwot}
                    disabled={isGeneratingSwot}
                    className="btn btn-secondary text-sm py-1 px-3 !transform-none !shadow-sm flex items-center border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:opacity-50 disabled:cursor-wait"
                >
                    <SparklesIcon className="w-4 h-4 me-2" />
                    {isGeneratingSwot ? 'جارٍ الإنشاء...' : 'اقتراح تحليل SWOT بالذكاء الاصطناعي'}
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {renderList('strengths', 'نقاط القوة (Strengths)', 'border-green-500')}
                {renderList('weaknesses', 'نقاط الضعف (Weaknesses)', 'border-red-500')}
                {renderList('opportunities', 'الفرص (Opportunities)', 'border-blue-500')}
                {renderList('threats', 'التهديدات (Threats)', 'border-amber-500')}
            </div>
        </>
    );
};


const OperationalPlanPage: React.FC<OperationalPlanPageProps> = ({ plan, settings, personnelList, committees, teams, onSave, addToast }) => {
    const [draftPlan, setDraftPlan] = useState<OperationalPlan>(plan);
    const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
    const [isInitiativeModalOpen, setIsInitiativeModalOpen] = useState(false);
    const [editingInitiative, setEditingInitiative] = useState<Initiative | null>(null);
    const [isGeneratingObjectives, setIsGeneratingObjectives] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setDraftPlan(prev => ({ ...prev, [name]: value }));
    };

    const handleSwotChange = (newSwot: SwotAnalysis) => {
        setDraftPlan(prev => ({ ...prev, swot: newSwot }));
    }
    
    const handleObjectiveChange = (index: number, text: string) => {
        const newObjectives = [...draftPlan.objectives];
        newObjectives[index].text = text;
        setDraftPlan(p => ({...p, objectives: newObjectives}));
    };
    const addObjective = () => {
        const newObjectives = [...draftPlan.objectives, {id: `obj_${Date.now()}`, text: ''}];
        setDraftPlan(p => ({...p, objectives: newObjectives}));
    };
    const removeObjective = (id: string) => {
        const newObjectives = draftPlan.objectives.filter(o => o.id !== id);
        setDraftPlan(p => ({...p, objectives: newObjectives}));
    }

    const isSwotEmpty = 
        draftPlan.swot.strengths.every(s => !s.text.trim()) &&
        draftPlan.swot.weaknesses.every(w => !w.text.trim()) &&
        draftPlan.swot.opportunities.every(o => !o.text.trim()) &&
        draftPlan.swot.threats.every(t => !t.text.trim());

    const handleGenerateObjectives = async () => {
        setIsGeneratingObjectives(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const swotText = `
                نقاط القوة: ${draftPlan.swot.strengths.map(s => s.text).filter(Boolean).join(', ') || 'لا يوجد'}
                نقاط الضعف: ${draftPlan.swot.weaknesses.map(w => w.text).filter(Boolean).join(', ') || 'لا يوجد'}
                الفرص: ${draftPlan.swot.opportunities.map(o => o.text).filter(Boolean).join(', ') || 'لا يوجد'}
                التهديدات: ${draftPlan.swot.threats.map(t => t.text).filter(Boolean).join(', ') || 'لا يوجد'}
            `;

            const prompt = `
                بصفتك خبير استراتيجي في التخطيط التعليمي، قم بتحليل البيانات التالية لخطة تشغيلية لمدرسة:
                - رؤية المدرسة: "${draftPlan.vision}"
                - رسالة المدرسة: "${draftPlan.mission}"
                - تحليل SWOT:
                ${swotText}

                بناءً على هذا التحليل، اقترح قائمة من 5 إلى 7 أهداف تشغيلية ذكية (SMART)، واضحة، وقابلة للقياس تساهم في تحقيق رؤية ورسالة المدرسة وتعالج نقاط الضعف وتستغل الفرص المتاحة.
                يجب أن تكون الأهداف بصيغة "تحقيق/رفع/تطوير..."
                
                أعد النتائج بصيغة JSON حصراً على شكل مصفوفة من النصوص.
            `;
            
            const response = await ai.models.generateContent({
                model: "gemini-2.5-flash",
                contents: prompt,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.STRING,
                            description: "نص الهدف التشغيلي المقترح"
                        },
                    },
                },
            });

            const jsonStr = response.text.trim();
            const suggestedObjectives = JSON.parse(jsonStr);
            
            if (Array.isArray(suggestedObjectives) && suggestedObjectives.length > 0) {
                const newObjectives = suggestedObjectives.map(text => ({ id: `obj_${Date.now()}_${Math.random()}`, text }));
                setDraftPlan(p => ({
                    ...p,
                    objectives: [...p.objectives.filter(o => o.text.trim() !== ''), ...newObjectives]
                }));
                addToast('تم إنشاء الأهداف المقترحة بنجاح!');
            } else {
                addToast('لم يتمكن المساعد الذكي من إنشاء أهداف. حاول مرة أخرى.', 'error');
            }
        } catch (error) {
            console.error("Error generating objectives:", error);
            addToast('حدث خطأ أثناء الاتصال بالمساعد الذكي. يرجى التأكد من صحة مفتاح API والمحاولة مرة أخرى.', 'error');
        } finally {
            setIsGeneratingObjectives(false);
        }
    };
    
    const handleAddInitiative = () => {
        setEditingInitiative(null);
        setIsInitiativeModalOpen(true);
    };

    const handleEditInitiative = (initiative: Initiative) => {
        setEditingInitiative(initiative);
        setIsInitiativeModalOpen(true);
    };
    
    const handleDeleteInitiative = (id: string) => {
        if (window.confirm('هل أنت متأكد من حذف هذه المبادرة؟')) {
            const newInitiatives = draftPlan.initiatives.filter(i => i.id !== id);
            setDraftPlan(p => ({ ...p, initiatives: newInitiatives }));
            addToast('تم حذف المبادرة.', 'error');
        }
    };

    const handleSaveInitiative = (initiativeData: Initiative) => {
        const isEdit = draftPlan.initiatives.some(i => i.id === initiativeData.id);
        let newInitiatives;
        if (isEdit) {
            newInitiatives = draftPlan.initiatives.map(i => i.id === initiativeData.id ? initiativeData : i);
        } else {
            newInitiatives = [...draftPlan.initiatives, initiativeData];
        }
        setDraftPlan(p => ({ ...p, initiatives: newInitiatives }));
        setIsInitiativeModalOpen(false);
        setEditingInitiative(null);
        addToast(isEdit ? 'تم تحديث المبادرة.' : 'تمت إضافة المبادرة.');
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(draftPlan);
        addToast('تم حفظ الخطة التشغيلية بنجاح.');
    };

    return (
        <div className="animate-fade-in">
            <form onSubmit={handleFormSubmit}>
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold text-slate-800 flex items-center">
                        <ClipboardListIcon className="w-8 h-8 me-3 text-primary-600" />
                        الخطة التشغيلية للمدرسة
                    </h1>
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <button type="button" onClick={() => setIsPrintModalOpen(true)} className="btn btn-secondary">
                            <DownloadIcon className="w-5 h-5 me-2"/>
                            طباعة الخطة
                        </button>
                        <button type="submit" className="btn btn-primary">
                            <SaveIcon className="w-5 h-5 me-2"/>
                            حفظ الخطة
                        </button>
                    </div>
                </div>

                <div className="space-y-8">
                    <Section title="البيانات العامة والرؤية والرسالة">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 bg-slate-50 p-4 rounded-md border">
                            <div><p className="text-sm font-semibold text-slate-500">اسم المدرسة</p><p className="text-lg text-slate-800">{settings.schoolName}</p></div>
                            <div><p className="text-sm font-semibold text-slate-500">العام الدراسي</p><p className="text-lg text-slate-800">{settings.academicYear}</p></div>
                            <div><p className="text-sm font-semibold text-slate-500">مدير/ة المدرسة</p><p className="text-lg text-slate-800">{settings.principalName}</p></div>
                             <div><p className="text-sm font-semibold text-slate-500">عدد الطلاب</p><p className="text-lg text-slate-800">{settings.studentCount}</p></div>
                        </div>
                        <div>
                            <label htmlFor="vision" className="block text-base font-bold text-slate-700 mb-2">رؤية المدرسة</label>
                            <textarea name="vision" id="vision" value={draftPlan.vision} onChange={handleChange} rows={3} className="input-field"></textarea>
                        </div>
                        <div className="mt-4">
                            <label htmlFor="mission" className="block text-base font-bold text-slate-700 mb-2">رسالة المدرسة</label>
                            <textarea name="mission" id="mission" value={draftPlan.mission} onChange={handleChange} rows={3} className="input-field"></textarea>
                        </div>
                    </Section>

                    <Section title="تحليل (SWOT)">
                        <SwotSection swot={draftPlan.swot} onChange={handleSwotChange} settings={settings} addToast={addToast} />
                    </Section>
                    
                    <Section title="الأهداف التشغيلية">
                         <div className="flex justify-end mb-4">
                            <button
                                type="button"
                                onClick={handleGenerateObjectives}
                                disabled={isGeneratingObjectives || isSwotEmpty}
                                className="btn btn-secondary text-sm py-1 px-3 !transform-none !shadow-sm flex items-center border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                title={isSwotEmpty ? "الرجاء ملء تحليل SWOT أولاً" : "اقتراح أهداف باستخدام الذكاء الاصطناعي"}
                            >
                                <SparklesIcon className="w-4 h-4 me-2" />
                                {isGeneratingObjectives ? 'جارٍ الإنشاء...' : 'اقتراح أهداف بالذكاء الاصطناعي'}
                            </button>
                        </div>
                        <div className="space-y-2">
                        {(draftPlan.objectives || []).map((obj, index) => (
                            <div key={obj.id} className="flex items-center space-x-2 rtl:space-x-reverse">
                                <input type="text" value={obj.text} onChange={e => handleObjectiveChange(index, e.target.value)} className="input-field" placeholder={`الهدف ${index + 1}`} />
                                <button type="button" onClick={() => removeObjective(obj.id)} className="p-2 text-slate-400 hover:text-red-600"><CloseIcon className="w-5 h-5"/></button>
                            </div>
                        ))}
                         <button type="button" onClick={addObjective} className="btn btn-secondary text-sm mt-3 w-full border-dashed"><PlusIcon className="w-4 h-4 me-2"/> إضافة هدف</button>
                        </div>
                    </Section>

                     <Section title="المبادرات والبرامج">
                        <div className="space-y-4">
                            {(draftPlan.initiatives || []).map(initiative => (
                                <div key={initiative.id} className="card !transform-none !shadow-sm p-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h3 className="text-lg font-bold text-primary-800">{initiative.name}</h3>
                                            <p className="text-sm text-slate-600 mt-1">{initiative.description}</p>
                                        </div>
                                        <div className="flex-shrink-0 flex items-center space-x-1 rtl:space-x-reverse">
                                            <button type="button" onClick={() => handleEditInitiative(initiative)} className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100" title="تعديل"><EditIcon className="w-4 h-4" /></button>
                                            <button type="button" onClick={() => handleDeleteInitiative(initiative.id)} className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-red-100" title="حذف"><TrashIcon className="w-4 h-4" /></button>
                                        </div>
                                    </div>
                                    <div className="mt-3 text-xs grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
                                        <div className="bg-slate-100 p-2 rounded">
                                            <p className="font-semibold text-slate-500">المسؤول</p>
                                            <p className="font-bold text-slate-700">{initiative.responsible}</p>
                                        </div>
                                        <div className="bg-slate-100 p-2 rounded">
                                            <p className="font-semibold text-slate-500">من</p>
                                            <p className="font-bold text-slate-700">{initiative.startDate ? new Date(initiative.startDate + 'T00:00:00').toLocaleDateString('ar-EG') : '-'}</p>
                                        </div>
                                        <div className="bg-slate-100 p-2 rounded">
                                            <p className="font-semibold text-slate-500">إلى</p>
                                            <p className="font-bold text-slate-700">{initiative.endDate ? new Date(initiative.endDate + 'T00:00:00').toLocaleDateString('ar-EG') : '-'}</p>
                                        </div>
                                        <div className="bg-slate-100 p-2 rounded">
                                            <p className="font-semibold text-slate-500">الميزانية</p>
                                            <p className="font-bold text-slate-700">{initiative.budget.toLocaleString('ar-SA')} ر.س</p>
                                        </div>
                                    </div>
                                    {(initiative.kpis && initiative.kpis.length > 0) && (
                                        <div className="mt-3">
                                            <h4 className="font-semibold text-sm text-slate-600 mb-2 flex items-center"><TargetIcon className="w-4 h-4 me-2"/>مؤشرات الأداء</h4>
                                            <div className="space-y-2">
                                            {initiative.kpis.map(kpi => (
                                                <div key={kpi.id} className="grid grid-cols-3 gap-2 text-xs bg-slate-50 p-2 rounded border">
                                                    <p className="col-span-3 sm:col-span-1 text-slate-700"><span className="font-semibold">المؤشر:</span> {kpi.text}</p>
                                                    <p className="text-slate-700"><span className="font-semibold">المستهدف:</span> {kpi.target}</p>
                                                    <p className="text-slate-700"><span className="font-semibold">الحالي:</span> {kpi.currentValue}</p>
                                                </div>
                                            ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                            <button type="button" onClick={handleAddInitiative} className="btn btn-secondary text-sm w-full border-dashed"><PlusIcon className="w-4 h-4 me-2"/> إضافة مبادرة جديدة</button>
                        </div>
                    </Section>

                    <Section title="أدوات المتابعة والتحسين والتقارير">
                         <div>
                            <label htmlFor="monitoringTools" className="block text-base font-bold text-slate-700 mb-2">أدوات المتابعة</label>
                            <textarea name="monitoringTools" id="monitoringTools" value={draftPlan.monitoringTools} onChange={handleChange} rows={4} className="input-field"></textarea>
                        </div>
                        <div className="mt-4">
                            <label htmlFor="improvementTools" className="block text-base font-bold text-slate-700 mb-2">أدوات التحسين</label>
                            <textarea name="improvementTools" id="improvementTools" value={draftPlan.improvementTools} onChange={handleChange} rows={4} className="input-field"></textarea>
                        </div>
                    </Section>
                </div>
            </form>

            <Modal isOpen={isInitiativeModalOpen} onClose={() => { setIsInitiativeModalOpen(false); setEditingInitiative(null); }}>
                <InitiativeForm
                    initialData={editingInitiative}
                    onSave={handleSaveInitiative}
                    onCancel={() => { setIsInitiativeModalOpen(false); setEditingInitiative(null); }}
                    objectives={draftPlan.objectives}
                    personnelList={personnelList}
                    committees={committees}
                    teams={teams}
                />
            </Modal>
            
            <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} size="xl">
                <OperationalPlanPrintout
                    plan={draftPlan}
                    settings={settings}
                    onClose={() => setIsPrintModalOpen(false)}
                />
            </Modal>
        </div>
    );
};

export default OperationalPlanPage;
