import React, { useState, useMemo } from 'react';
import { Settings, Visit, Personnel } from '../types';
import { GoogleGenAI, Type } from "@google/genai";
import Modal from './Modal';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import PrintableEvaluation from './PrintableEvaluation';
import { SaveIcon } from './icons/SaveIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { CloseIcon } from './icons/CloseIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { PrintFooter } from './PrintFooter';

interface InteractiveEvaluationFormProps {
  settings: Settings;
  visit: Visit;
  teacher: Personnel;
  onClose: () => void;
  onSave: (visit: Visit) => void;
}

const evaluationData = {
    planning: {
        title: 'أولاً: التخطيط والإعداد للدرس',
        items: [
            { indicator: 'تحليل المحتوى وتحديد الأهداف التعليمية بوضوح.' },
            { indicator: 'إعداد استراتيجيات وأنشطة تعليمية متنوعة ومناسبة.' },
            { indicator: 'تجهيز الوسائل والمواد التعليمية اللازمة بفعالية.' },
        ]
    },
    strategies: {
        title: 'ثانياً: استراتيجيات التدريس وتنفيذ الدرس',
        items: [
            { indicator: 'جودة التمهيد للدرس وجذب انتباه الطلاب.' },
            { indicator: 'توظيف استراتيجيات تدريس متنوعة تناسب المحتوى والطلاب.' },
            { indicator: 'فعالية استخدام الوسائل التعليمية والتقنيات الحديثة.' },
            { indicator: 'طرح أسئلة مثيرة للتفكير وتنمية المهارات العليا.' },
            { indicator: 'مراعاة الفروق الفردية بين الطلاب.' },
        ]
    },
    management: {
        title: 'ثالثاً: إدارة الصف وبيئة التعلم',
        items: [
            { indicator: 'تهيئة بيئة تعلم آمنة ومحفزة وإيجابية.' },
            { indicator: 'إدارة وقت الحصة بكفاءة وفعالية.' },
            { indicator: 'جذب انتباه الطلاب والمحافظة على تفاعلهم.' },
            { indicator: 'التعامل مع سلوكيات الطلاب بأسلوب تربوي.' },
        ]
    },
    assessment: {
        title: 'رابعاً: تقويم تعلم الطلاب',
        items: [
            { indicator: 'استخدام أدوات تقويم متنوعة (بنائية وختامية).' },
            { indicator: 'التحقق من فهم الطلاب وتحقيق الأهداف.' },
            { indicator: 'تقديم تغذية راجعة بناءة وموجهة للطلاب.' },
        ]
    },
    professionalism: {
        title: 'خامساً: السمات المهنية',
        items: [
            { indicator: 'التمكن من المادة العلمية والثقة في الأداء.' },
            { indicator: 'الالتزام بأخلاقيات المهنة والتعامل الإيجابي.' },
        ]
    }
};

const scoreLabels: { [key: number]: string } = { 4: 'متميز', 3: 'متقدم', 2: 'متوسط', 1: 'يحتاج تحسين' };
const scoreColors: { [key: number]: string } = { 4: 'bg-green-100 text-green-800', 3: 'bg-blue-100 text-blue-800', 2: 'bg-yellow-100 text-yellow-800', 1: 'bg-red-100 text-red-800' };

const EditableNoteList: React.FC<{ title: string; notes: string[]; setNotes: React.Dispatch<React.SetStateAction<string[]>> }> = ({ title, notes, setNotes }) => {
    const handleNoteChange = (index: number, value: string) => {
        const newNotes = [...notes];
        newNotes[index] = value;
        setNotes(newNotes);
    };
    const addNote = () => setNotes([...notes, '']);
    const removeNote = (index: number) => setNotes(notes.filter((_, i) => i !== index));

    return (
        <div>
            <h3 className="text-lg font-bold text-slate-700 mb-2">{title}</h3>
            <div className="space-y-2">
                {notes.map((note, index) => (
                    <div key={index} className="flex items-center space-x-2 rtl:space-x-reverse">
                        <input type="text" value={note} onChange={e => handleNoteChange(index, e.target.value)} className="input-field" placeholder={`البند ${index + 1}`} />
                        <button type="button" onClick={() => removeNote(index)} className="p-2 text-slate-400 hover:text-red-600"><CloseIcon className="w-5 h-5"/></button>
                    </div>
                ))}
                <button type="button" onClick={addNote} className="btn btn-secondary text-sm border-dashed w-full">إضافة بند</button>
            </div>
        </div>
    );
};

const InteractiveEvaluationForm: React.FC<InteractiveEvaluationFormProps> = ({ settings, visit, teacher, onClose, onSave }) => {
    const [scores, setScores] = useState<{ [key: string]: number }>(visit.evaluationScores || {});
    const [strengths, setStrengths] = useState<string[]>(visit.evaluationStrengths || []);
    const [improvements, setImprovements] = useState<string[]>(visit.evaluationImprovements || []);
    const [recommendations, setRecommendations] = useState<string[]>(visit.evaluationRecommendations || []);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

    const handleScoreChange = (indicator: string, score: number) => {
        setScores(prev => ({...prev, [indicator]: score }));
    };

    const handleGenerateAnalysis = async () => {
        if (Object.keys(scores).length === 0) {
            alert('الرجاء تقييم مؤشر واحد على الأقل لاستخدام المساعد الذكي.');
            return;
        }
        setIsGenerating(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const evaluatedIndicators = Object.entries(scores).map(([indicator, score]) => `- ${indicator}: ${scoreLabels[score] || score}`).join('\n');
            
            const prompt = `
بصفتك خبيرًا تربويًا ومشرفًا تعليميًا، قم بتحليل بيانات تقييم الزيارة الصفية التالية:
- اسم المعلم: ${teacher.name}
- المادة: ${visit.subject}
- الصف: ${visit.grade}
- درجات التقييم (4=متميز, 1=يحتاج تحسين):
${evaluatedIndicators}

المطلوب: بناءً على الدرجات، قم بكتابة ما يلي في نقاط موجزة وواضحة (بين 2 إلى 4 نقاط لكل قسم):
1. أبرز جوانب القوة والتميز في أداء المعلم.
2. الجوانب التي تحتاج إلى تحسين وتطوير.
3. توصيات إجرائية وعملية لتحسين الأداء.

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
                            improvements: { type: Type.ARRAY, description: "قائمة بالنقاط التي تحتاج تحسين", items: { type: Type.STRING } },
                            recommendations: { type: Type.ARRAY, description: "قائمة بالتوصيات", items: { type: Type.STRING } },
                        },
                        required: ["strengths", "improvements", "recommendations"],
                    },
                },
            });

            const jsonResponse = JSON.parse(response.text.trim());
            
            if (jsonResponse) {
                setStrengths(jsonResponse.strengths || []);
                setImprovements(jsonResponse.improvements || []);
                setRecommendations(jsonResponse.recommendations || []);
                alert('تم إنشاء التحليل بنجاح!');
            } else {
                alert('لم يتمكن المساعد الذكي من إنشاء التحليل.');
            }
        } catch (error) {
            console.error("Error generating analysis:", error);
            alert('حدث خطأ أثناء الاتصال بالمساعد الذكي.');
        } finally {
            setIsGenerating(false);
        }
    };
    
    const handleSaveChanges = () => {
        const updatedVisit: Visit = {
            ...visit,
            evaluationScores: scores,
            evaluationStrengths: strengths,
            evaluationImprovements: improvements,
            evaluationRecommendations: recommendations,
        };
        onSave(updatedVisit);
    };

    const allData = useMemo(() => ({
      ...visit,
      evaluationScores: scores,
      evaluationStrengths: strengths,
      evaluationImprovements: improvements,
      evaluationRecommendations: recommendations,
    }), [visit, scores, strengths, improvements, recommendations]);


    return (
        <div className="flex flex-col max-h-[85vh]">
            <div className="p-4 border-b border-slate-200">
                <h2 className="text-2xl font-bold text-slate-800">استمارة تقييم الزيارة الصفية</h2>
                <p className="text-slate-500">للمعلم/ة: {teacher.name} - المادة: {visit.subject}</p>
            </div>
            
            <div className="flex-grow overflow-y-auto p-4 space-y-6">
                {Object.entries(evaluationData).map(([key, section]) => (
                    <div key={key}>
                        <h3 className="text-lg font-bold bg-slate-100 p-2 my-2 border border-slate-300 rounded-md">{section.title}</h3>
                        <div className="space-y-3 p-2">
                        {section.items.map((item) => (
                            <div key={item.indicator} className="p-3 bg-white border rounded-lg shadow-sm">
                                <p className="font-semibold text-slate-800 mb-2">{item.indicator}</p>
                                <div className="flex justify-around items-center gap-2">
                                    {Object.entries(scoreLabels).reverse().map(([score, label]) => (
                                        <button
                                            key={score}
                                            type="button"
                                            onClick={() => handleScoreChange(item.indicator, Number(score))}
                                            className={`flex-1 text-sm font-bold py-2 px-3 rounded-md transition-all duration-200 ${scores[item.indicator] === Number(score) ? `${scoreColors[Number(score)]} ring-2 ring-offset-1 ${scoreColors[Number(score)].replace('bg-', 'ring-').replace('-100', '-400')}` : 'bg-slate-50 hover:bg-slate-200'}`}
                                        >
                                            {label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                        </div>
                    </div>
                ))}

                <div className="border-t pt-6 space-y-4">
                     <div className="flex justify-end">
                        <button type="button" onClick={handleGenerateAnalysis} disabled={isGenerating} className="btn btn-secondary text-sm py-1 px-3 !transform-none !shadow-sm flex items-center border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:opacity-50 disabled:cursor-wait">
                            <SparklesIcon className="w-4 h-4 me-2" />
                            {isGenerating ? 'جارٍ التحليل...' : 'تحليل المستوى بالذكاء الاصطناعي'}
                        </button>
                     </div>
                    <EditableNoteList title="نقاط القوة والتميز" notes={strengths} setNotes={setStrengths} />
                    <EditableNoteList title="نقاط تحتاج إلى تحسين" notes={improvements} setNotes={setImprovements} />
                    <EditableNoteList title="التوصيات والإجراءات المقترحة" notes={recommendations} setNotes={setRecommendations} />
                </div>

            </div>

            <div className="flex justify-between items-center p-4 border-t border-slate-200">
                <button onClick={handleSaveChanges} className="btn btn-primary">
                    <SaveIcon className="w-5 h-5 me-2" />
                    حفظ التقييم
                </button>
                <div className="flex space-x-2 rtl:space-x-reverse">
                    <button onClick={() => setIsPrintModalOpen(true)} className="btn btn-secondary">
                        <DownloadIcon className="w-5 h-5 me-2" />
                        تنزيل PDF
                    </button>
                    <button onClick={onClose} className="btn btn-secondary">
                        <CloseIcon className="w-5 h-5 me-2" />
                        إغلاق
                    </button>
                </div>
            </div>

            <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} size="xl">
                <PrintLayout
                    onClose={() => setIsPrintModalOpen(false)}
                    documentTitle={`تقييم زيارة - ${teacher.name}`}
                    header={<PrintHeader settings={settings} />}
                    content={<PrintableEvaluation settings={settings} visit={allData} teacher={teacher} />}
                    footer={<PrintFooter settings={settings} />}
                />
            </Modal>
        </div>
    );
};

export default InteractiveEvaluationForm;