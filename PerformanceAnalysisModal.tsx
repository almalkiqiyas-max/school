import React from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Personnel, PerformanceEvaluation, Settings } from '../types';
import Modal from './Modal';
import { SparklesIcon } from './icons/SparklesIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import PerformanceAnalysisPrintout from './PerformanceAnalysisPrintout';


interface PerformanceAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  personnel: Personnel | null;
  evaluations: PerformanceEvaluation[];
  settings: Settings;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

interface AnalysisResult {
    performanceTrend: string;
    strengths: string[];
    weaknesses: string[];
    finalRecommendation: string;
    recommendationReasoning: string;
}

const PerformanceAnalysisModal: React.FC<PerformanceAnalysisModalProps> = ({ isOpen, onClose, personnel, evaluations, settings, addToast }) => {
    const [isLoading, setIsLoading] = React.useState(false);
    const [analysisResult, setAnalysisResult] = React.useState<AnalysisResult | null>(null);
    const [isPrintModalOpen, setIsPrintModalOpen] = React.useState(false);

    React.useEffect(() => {
        if (isOpen && personnel && evaluations.length > 0) {
            generateAnalysis();
        } else {
            setAnalysisResult(null); // Reset on close or if no data
        }
    }, [isOpen, personnel]);

    const generateAnalysis = async () => {
        if (!personnel) return;
        setIsLoading(true);
        setAnalysisResult(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

            const evaluationSummary = evaluations.map(ev => {
                return `- دورة التقييم: ${ev.evaluationCycle}, التاريخ: ${new Date(ev.evaluationDate).toLocaleDateString('ar-EG')}, الدرجة النهائية: ${ev.finalScore.toFixed(2)}, مستوى الأداء: ${ev.performanceLevel}.`;
            }).join('\n');

            const prompt = `
بصفتك مستشارًا خبيرًا في الموارد البشرية والقيادة التعليمية، قم بتحليل سجل الأداء الوظيفي التالي للموظف/ة:

**بيانات الموظف:**
- الاسم: ${personnel.name}
- الوظيفة: ${personnel.role}

**سجل التقييمات:**
${evaluationSummary}

**المطلوب:**
بناءً على البيانات أعلاه، قدم تقريرًا تحليليًا شاملاً وتوصية إدارية واضحة. يجب أن يتضمن التقرير الأقسام التالية بالضبط:

1.  **اتجاه الأداء (performanceTrend):** ملخص موجز يصف مسار أداء الموظف (مثال: "يُظهر تحسنًا مستمرًا"، "أداء مستقر"، "يواجه تراجعًا في الأداء").
2.  **أبرز نقاط القوة (strengths):** قائمة من 2-3 نقاط قوة رئيسية مستخلصة من بيانات التقييم.
3.  **أبرز نقاط الضعف (weaknesses):** قائمة من 2-3 نقاط ضعف رئيسية تحتاج إلى تطوير، مستخلصة من بيانات التقييم.
4.  **التوصية النهائية (finalRecommendation):** توصية إدارية مباشرة وواضحة. يجب أن تكون واحدة من الخيارات التالية فقط: "الاحتفاظ بالموظف وتطويره"، "توجيهه لبرنامج تدريبي مكثف"، "وضعه على خطة تحسين أداء"، "نقله لوظيفة أنسب"، "التوصية بإنهاء الخدمة".
5.  **مبررات التوصية (recommendationReasoning):** شرح موجز ومقنع (2-3 أسطر) يبرر التوصية النهائية بناءً على تحليل اتجاه الأداء ونقاط القوة والضعف.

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
                            performanceTrend: { type: Type.STRING, description: "ملخص اتجاه الأداء." },
                            strengths: { type: Type.ARRAY, description: "قائمة بنقاط القوة.", items: { type: Type.STRING } },
                            weaknesses: { type: Type.ARRAY, description: "قائمة بنقاط الضعف.", items: { type: Type.STRING } },
                            finalRecommendation: { type: Type.STRING, description: "التوصية الإدارية النهائية." },
                            recommendationReasoning: { type: Type.STRING, description: "مبررات التوصية." }
                        },
                        required: ["performanceTrend", "strengths", "weaknesses", "finalRecommendation", "recommendationReasoning"]
                    },
                },
            });
            
            const jsonResponse = JSON.parse(response.text.trim());
            setAnalysisResult(jsonResponse);

        } catch (error) {
            console.error("Error generating performance analysis:", error);
            addToast('حدث خطأ أثناء تحليل الأداء. يرجى المحاولة مرة أخرى.', 'error');
            onClose();
        } finally {
            setIsLoading(false);
        }
    };

    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="text-center p-10">
                    <SparklesIcon className="w-12 h-12 mx-auto text-purple-500 animate-pulse" />
                    <p className="mt-4 font-semibold text-slate-600">يقوم المساعد الذكي بتحليل البيانات الآن...</p>
                    <p className="text-sm text-slate-500">قد يستغرق هذا بضع لحظات.</p>
                </div>
            );
        }
        if (analysisResult) {
            return (
                <div className="space-y-4">
                    <div className="bg-slate-50 p-4 rounded-lg border">
                        <h3 className="font-bold text-slate-700 mb-2">اتجاه الأداء</h3>
                        <p className="text-slate-600">{analysisResult.performanceTrend}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                             <h3 className="font-bold text-green-800 mb-2">نقاط القوة</h3>
                             <ul className="list-disc list-inside space-y-1 text-green-700">
                                {analysisResult.strengths.map((item, i) => <li key={i}>{item}</li>)}
                             </ul>
                        </div>
                         <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                             <h3 className="font-bold text-red-800 mb-2">نقاط الضعف</h3>
                             <ul className="list-disc list-inside space-y-1 text-red-700">
                                {analysisResult.weaknesses.map((item, i) => <li key={i}>{item}</li>)}
                             </ul>
                        </div>
                    </div>
                    <div className="bg-primary-50 p-4 rounded-lg border border-primary-200">
                        <h3 className="font-bold text-primary-800 mb-2">التوصية النهائية</h3>
                        <p className="text-lg font-bold text-primary-900">{analysisResult.finalRecommendation}</p>
                        <p className="text-sm text-primary-700 mt-2">{analysisResult.recommendationReasoning}</p>
                    </div>
                </div>
            );
        }
        return null;
    };


    return (
        <>
            <Modal isOpen={isOpen} onClose={onClose}>
                <div className="p-2 flex flex-col max-h-[85vh]">
                    <div className="flex items-center space-x-3 rtl:space-x-reverse mb-4">
                        <SparklesIcon className="w-8 h-8 text-purple-500" />
                        <div>
                            <h2 className="text-2xl font-bold text-slate-800">تحليل الأداء والتوصية</h2>
                            <p className="text-slate-500">للموظف/ة: {personnel?.name}</p>
                        </div>
                    </div>
                    <div className="flex-grow overflow-y-auto">
                        {renderContent()}
                    </div>
                     <div className="flex justify-end space-x-2 rtl:space-x-reverse pt-4 mt-4 border-t">
                        <button onClick={onClose} className="btn btn-secondary">إغلاق</button>
                        {analysisResult && (
                           <button 
                                onClick={() => setIsPrintModalOpen(true)}
                                className="btn btn-primary"
                            >
                                <DownloadIcon className="w-5 h-5 me-2" />
                                <span>تنزيل التقرير</span>
                            </button>
                        )}
                    </div>
                </div>
            </Modal>
            
            {analysisResult && personnel && (
                 <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} size="xl">
                    <PerformanceAnalysisPrintout
                        personnel={personnel}
                        analysisResult={analysisResult}
                        settings={settings}
                        onClose={() => setIsPrintModalOpen(false)}
                    />
                </Modal>
            )}
        </>
    );
};

export default PerformanceAnalysisModal;