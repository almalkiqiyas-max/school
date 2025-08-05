import React, { useState, useEffect, useMemo } from 'react';
import { PerformanceEvaluation, Personnel, Settings, PerformanceEvaluationTemplate, PerformanceCycle, PerformanceLevel, PerformanceSection } from '../types';
import { SaveIcon } from './icons/SaveIcon';
import { CloseIcon } from './icons/CloseIcon';
import { GoogleGenAI, Type } from "@google/genai";
import { SparklesIcon } from './icons/SparklesIcon';

interface PerformanceEvaluationModalProps {
  onSave: (evaluation: Omit<PerformanceEvaluation, 'id'> | PerformanceEvaluation) => void;
  onCancel: () => void;
  initialData: PerformanceEvaluation | null;
  personnelList: Personnel[];
  settings: Settings;
}

const scoreLabels: { [key: number]: string } = { 5: 'متميز', 4: 'متقدم', 3: 'مرضي', 2: 'يحتاج تطوير', 1: 'غير مرضي' };
const scoreColors: { [key: number]: string } = { 5: 'bg-green-100 text-green-800', 4: 'bg-blue-100 text-blue-800', 3: 'bg-yellow-100 text-yellow-800', 2: 'bg-orange-100 text-orange-800', 1: 'bg-red-100 text-red-800' };

const PerformanceEvaluationModal: React.FC<PerformanceEvaluationModalProps> = ({ onSave, onCancel, initialData, personnelList, settings }) => {
  const [personnelId, setPersonnelId] = useState(initialData?.personnelId || '');
  const [evaluationCycle, setEvaluationCycle] = useState(initialData?.evaluationCycle || PerformanceCycle.FIRST);
  const [scores, setScores] = useState(initialData?.scores || {});
  const [strengths, setStrengths] = useState(initialData?.strengths || '');
  const [improvementAreas, setImprovementAreas] = useState(initialData?.improvementAreas || '');
  const [recommendations, setRecommendations] = useState(initialData?.recommendations || '');
  const [isGenerating, setIsGenerating] = useState(false);

  const template = useMemo(() => {
    if (!personnelId) return null;
    const person = personnelList.find(p => p.id === personnelId);
    if (!person) return null;
    return settings.performanceEvaluationTemplates?.find(t => t.jobRole === person.role) || null;
  }, [personnelId, personnelList, settings.performanceEvaluationTemplates]);
  
  useEffect(() => {
    if (initialData) {
      setPersonnelId(initialData.personnelId);
      setEvaluationCycle(initialData.evaluationCycle);
      setScores(initialData.scores);
      setStrengths(initialData.strengths);
      setImprovementAreas(initialData.improvementAreas);
      setRecommendations(initialData.recommendations);
    }
  }, [initialData]);

  const handleScoreChange = (criterionId: string, score: number) => {
    setScores(prev => ({ ...prev, [criterionId]: score }));
  };

    const handleGenerateAnalysis = async () => {
        if (!personnelId || !template || Object.keys(scores).length === 0) {
            alert("الرجاء اختيار موظف وتقييم عنصر واحد على الأقل قبل استخدام المساعد الذكي.");
            return;
        }
        setIsGenerating(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const person = personnelList.find(p => p.id === personnelId);
            const allCriteria = template.sections.flatMap(s => s.criteria);

            const evaluatedCriteria = allCriteria
                .filter(c => scores[c.id] !== undefined)
                .map(c => `- ${c.text}: ${scores[c.id]} (${scoreLabels[scores[c.id]]})`)
                .join('\n');

            const prompt = `
                بصفتك مشرفًا تربويًا خبيرًا، قم بتحليل تقييم الأداء التالي للموظف:
                - الاسم: ${person?.name}
                - الوظيفة: ${person?.role}

                تم تقييم المعايير التالية (التقييم من 5=متميز إلى 1=غير مرضي):
                ${evaluatedCriteria}

                بناءً على الدرجات الممنوحة، قم بإنشاء ما يلي:
                1.  **أبرز نقاط القوة (strengths):** قائمة من 2-4 نقاط قوة واضحة ومحددة كنقاط في مصفوفة.
                2.  **الجوانب التي تحتاج إلى تحسين (improvementAreas):** قائمة من 2-4 جوانب محددة تتطلب تطويرًا كنقاط في مصفوفة.
                3.  **التوصيات (recommendations):** قائمة من 2-4 توصيات عملية وإجرائية للموظف ومدير المدرسة كنقاط في مصفوفة.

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
                            strengths: { type: Type.ARRAY, description: "قائمة بنقاط القوة كنقاط منفصلة.", items: { type: Type.STRING } },
                            improvementAreas: { type: Type.ARRAY, description: "قائمة بالجوانب التي تحتاج تحسين كنقاط منفصلة.", items: { type: Type.STRING } },
                            recommendations: { type: Type.ARRAY, description: "قائمة بالتوصيات كنقاط منفصلة.", items: { type: Type.STRING } },
                        },
                        required: ["strengths", "improvementAreas", "recommendations"]
                    },
                },
            });

            const jsonResponse = JSON.parse(response.text.trim());
            if (jsonResponse) {
                setStrengths((jsonResponse.strengths || []).join('\n'));
                setImprovementAreas((jsonResponse.improvementAreas || []).join('\n'));
                setRecommendations((jsonResponse.recommendations || []).join('\n'));
                alert('تم تحليل التقييم وملء الحقول بنجاح.');
            }
        } catch (error) {
            console.error("Error generating analysis:", error);
            alert('حدث خطأ أثناء الاتصال بالمساعد الذكي.');
        } finally {
            setIsGenerating(false);
        }
    };

  const calculateResults = () => {
    if (!template) return { finalScore: 0, performanceLevel: PerformanceLevel.UNSATISFACTORY };
    
    const allCriteria = template.sections.flatMap(s => s.criteria);
    const totalWeight = allCriteria.reduce((sum, c) => sum + c.weight, 0);
    if (totalWeight === 0) return { finalScore: 0, performanceLevel: PerformanceLevel.UNSATISFACTORY };

    const totalScore = allCriteria.reduce((sum, c) => {
        const scoreValue = scores[c.id] || 0; // default to 0 if not scored
        return sum + (scoreValue * c.weight);
    }, 0);
    
    const finalScore = (totalScore / (totalWeight * 5)) * 100; // Convert weighted 1-5 scale to 0-100
    
    let performanceLevel: PerformanceLevel;
    if (finalScore >= 90) performanceLevel = PerformanceLevel.EXCELLENT;
    else if (finalScore >= 80) performanceLevel = PerformanceLevel.ADVANCED;
    else if (finalScore >= 70) performanceLevel = PerformanceLevel.SATISFACTORY;
    else if (finalScore >= 60) performanceLevel = PerformanceLevel.NEEDS_IMPROVEMENT;
    else performanceLevel = PerformanceLevel.UNSATISFACTORY;

    return { finalScore, performanceLevel };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personnelId || !template) {
        alert("الرجاء اختيار الموظف أولاً.");
        return;
    }
    const { finalScore, performanceLevel } = calculateResults();

    const evaluationData = {
        personnelId,
        templateId: template.id,
        evaluationCycle,
        evaluationDate: new Date().toISOString(),
        scores,
        finalScore,
        performanceLevel,
        strengths,
        improvementAreas,
        recommendations,
    };

    if (initialData) {
        onSave({ ...initialData, ...evaluationData });
    } else {
        onSave(evaluationData);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col max-h-[85vh]">
        <h2 className="text-2xl font-bold text-slate-800 p-6 pb-4 border-b">
            {initialData ? 'تعديل تقييم الأداء' : 'إضافة تقييم أداء جديد'}
        </h2>
        <div className="flex-grow overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="personnelId" className="block text-sm font-medium text-slate-700 mb-1">المنسوب</label>
                    <select id="personnelId" value={personnelId} onChange={e => setPersonnelId(e.target.value)} className="input-field" required disabled={!!initialData}>
                        <option value="" disabled>-- اختر منسوب --</option>
                        {personnelList.map(p => <option key={p.id} value={p.id}>{p.name} - ({p.role})</option>)}
                    </select>
                </div>
                 <div>
                    <label htmlFor="evaluationCycle" className="block text-sm font-medium text-slate-700 mb-1">دورة التقييم</label>
                    <select id="evaluationCycle" value={evaluationCycle} onChange={e => setEvaluationCycle(e.target.value as PerformanceCycle)} className="input-field" required>
                        {Object.values(PerformanceCycle).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </div>

            {template ? (
                <div className="space-y-4">
                    {template.sections.map(section => (
                        <div key={section.id}>
                            <h3 className="text-lg font-bold bg-slate-100 p-2 my-2 border border-slate-300 rounded-md">{section.title}</h3>
                            <div className="space-y-3 p-2">
                                {section.criteria.map(criterion => (
                                    <div key={criterion.id} className="p-3 bg-white border rounded-lg shadow-sm">
                                        <div className="flex justify-between items-center mb-2 gap-4">
                                            <p className="font-semibold text-slate-800">{criterion.text}</p>
                                            <span className="text-sm font-bold text-primary-700 bg-primary-100 px-2 py-1 rounded-md flex-shrink-0">
                                                {criterion.weight}%
                                            </span>
                                        </div>
                                        <div className="flex justify-around items-center gap-2">
                                            {Object.entries(scoreLabels).reverse().map(([score, label]) => (
                                                <button
                                                    key={score}
                                                    type="button"
                                                    onClick={() => handleScoreChange(criterion.id, Number(score))}
                                                    className={`flex-1 text-sm font-bold py-2 px-3 rounded-md transition-all duration-200 ${scores[criterion.id] === Number(score) ? `${scoreColors[Number(score)]} ring-2 ring-offset-1 ${scoreColors[Number(score)].replace('bg-', 'ring-').replace('-100', '-400')}` : 'bg-slate-50 hover:bg-slate-200'}`}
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
                            <button
                                type="button"
                                onClick={handleGenerateAnalysis}
                                disabled={isGenerating || Object.keys(scores).length === 0}
                                className="btn btn-secondary text-sm py-1 px-3 !transform-none !shadow-sm flex items-center border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100 disabled:opacity-50 disabled:cursor-wait"
                                title={Object.keys(scores).length === 0 ? "قم بتقييم بعض العناصر أولاً" : ""}
                            >
                                <SparklesIcon className="w-4 h-4 me-2" />
                                {isGenerating ? 'جارٍ التحليل...' : 'تحليل التقييم وملء الحقول بالذكاء الاصطناعي'}
                            </button>
                        </div>
                         <div>
                            <label htmlFor="strengths" className="block text-sm font-medium text-slate-700 mb-1">أبرز نقاط القوة</label>
                            <textarea id="strengths" value={strengths} onChange={e => setStrengths(e.target.value)} rows={3} className="input-field" placeholder="اكتب هنا نقاط القوة..."></textarea>
                        </div>
                         <div>
                            <label htmlFor="improvementAreas" className="block text-sm font-medium text-slate-700 mb-1">الجوانب التي تحتاج إلى تحسين</label>
                            <textarea id="improvementAreas" value={improvementAreas} onChange={e => setImprovementAreas(e.target.value)} rows={3} className="input-field" placeholder="اكتب هنا الجوانب التي تحتاج تحسين..."></textarea>
                        </div>
                        <div>
                            <label htmlFor="recommendations" className="block text-sm font-medium text-slate-700 mb-1">التوصيات</label>
                            <textarea id="recommendations" value={recommendations} onChange={e => setRecommendations(e.target.value)} rows={3} className="input-field" placeholder="اكتب هنا التوصيات..."></textarea>
                        </div>
                    </div>
                </div>
            ) : (
                personnelId && <div className="text-center py-10 text-slate-500">لا يوجد قالب تقييم متاح لهذا الدور الوظيفي. يرجى إضافة قالب من صفحة الإعدادات.</div>
            )}
        </div>
        <div className="flex justify-between items-center p-6 border-t bg-slate-50 rounded-b-xl">
          <button type="button" onClick={onCancel} className="btn btn-secondary">
            <CloseIcon className="w-5 h-5 me-2"/>
            إلغاء
          </button>
          <button type="submit" className="btn btn-primary" disabled={!template}>
             <SaveIcon className="w-5 h-5 me-2"/>
            {initialData ? 'حفظ التعديلات' : 'حفظ التقييم'}
          </button>
        </div>
    </form>
  );
};

export default PerformanceEvaluationModal;
