import React, { useState, useMemo } from 'react';
import { PerformanceEvaluation, PerformanceLevel, PerformanceCycle, Personnel } from '../types';
import { ChartBarIcon } from './icons/ChartBarIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { LightBulbIcon } from './icons/LightBulbIcon';
import { TrendingUpIcon } from './icons/TrendingUpIcon';
import { TrendingDownIcon } from './icons/TrendingDownIcon';
import { GoogleGenAI, Type } from "@google/genai";

interface PerformanceComparisonProps {
  evaluations: PerformanceEvaluation[];
  personnelMap: Map<string, Personnel>;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

interface AnalysisResult {
  overallTrendAnalysis: string;
  commonImprovementAreas: string[];
  professionalDevelopmentSuggestions: string[];
  declineAnalysisAndRecommendations: string;
}

const levelColors: Record<PerformanceLevel, string> = {
  [PerformanceLevel.EXCELLENT]: 'bg-green-500',
  [PerformanceLevel.ADVANCED]: 'bg-blue-500',
  [PerformanceLevel.SATISFACTORY]: 'bg-yellow-500',
  [PerformanceLevel.NEEDS_IMPROVEMENT]: 'bg-orange-500',
  [PerformanceLevel.UNSATISFACTORY]: 'bg-red-500',
};

const PerformanceComparison: React.FC<PerformanceComparisonProps> = ({ evaluations, personnelMap, addToast }) => {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const chartData = useMemo(() => {
    const cycles = Object.values(PerformanceCycle);
    const levels = Object.values(PerformanceLevel);

    const data: Record<PerformanceCycle, Record<PerformanceLevel, number>> = cycles.reduce((acc, cycle) => {
      acc[cycle] = levels.reduce((levelAcc, level) => ({ ...levelAcc, [level]: 0 }), {} as Record<PerformanceLevel, number>);
      return acc;
    }, {} as Record<PerformanceCycle, Record<PerformanceLevel, number>>);
    
    evaluations.forEach(ev => {
        if (data[ev.evaluationCycle]?.[ev.performanceLevel] !== undefined) {
             data[ev.evaluationCycle][ev.performanceLevel]++;
        }
    });

    const cycleTotals = cycles.map(cycle => Object.values(data[cycle]).reduce((sum, count) => sum + count, 0));
    const maxCount = Math.max(1, ...cycleTotals.map(total => total));

    return { data, maxCount, cycleTotals };
  }, [evaluations]);
  
  const handleGenerateAnalysis = async () => {
    setIsGenerating(true);
    setAnalysis(null);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

        const personnelProgress: { [id: string]: Partial<Record<PerformanceCycle, PerformanceLevel>> } = {};
        evaluations.forEach(ev => {
            if (!personnelProgress[ev.personnelId]) personnelProgress[ev.personnelId] = {};
            personnelProgress[ev.personnelId][ev.evaluationCycle] = ev.performanceLevel;
        });

        let improvements = 0;
        let declines = 0;

        const levelOrder: Record<PerformanceLevel, number> = {
            [PerformanceLevel.UNSATISFACTORY]: 1,
            [PerformanceLevel.NEEDS_IMPROVEMENT]: 2,
            [PerformanceLevel.SATISFACTORY]: 3,
            [PerformanceLevel.ADVANCED]: 4,
            [PerformanceLevel.EXCELLENT]: 5,
        };

        Object.values(personnelProgress).forEach(progress => {
            const cycle1 = progress[PerformanceCycle.FIRST];
            const cycle2 = progress[PerformanceCycle.SECOND];
            const final = progress[PerformanceCycle.FINAL];

            if (cycle1 && cycle2) {
                if (levelOrder[cycle2] > levelOrder[cycle1]) improvements++;
                if (levelOrder[cycle2] < levelOrder[cycle1]) declines++;
            }
            if (cycle2 && final) {
                if (levelOrder[final] > levelOrder[cycle2]) improvements++;
                if (levelOrder[final] < levelOrder[cycle2]) declines++;
            }
        });

        const prompt = `
            بصفتك خبير استشاري في تطوير الموارد البشرية والتعليمية، قم بتحليل بيانات تقييم الأداء التالية لموظفي مدرسة عبر دورات تقييم مختلفة.

            **بيانات التقييم:**
            - توزيع الأداء في الدورة الأولى: ${JSON.stringify(chartData.data[PerformanceCycle.FIRST])}
            - توزيع الأداء في الدورة الثانية: ${JSON.stringify(chartData.data[PerformanceCycle.SECOND])}
            - توزيع الأداء في التقييم الختامي: ${JSON.stringify(chartData.data[PerformanceCycle.FINAL])}
            - إجمالي حالات التحسن في المستوى: ${improvements}
            - إجمالي حالات الانخفاض في المستوى: ${declines}

            **المطلوب:**
            قدم تحليلاً استراتيجياً وتوصيات عملية وقابلة للتنفيذ في النقاط التالية:
            1.  **تحليل الاتجاه العام:** صف بوضوح الاتجاه العام لأداء الموظفين. هل هناك تحسن أم تراجع ملحوظ بين الدورات؟
            2.  **الجوانب الشائعة للتحسين:** بناءً على البيانات، ما هي الجوانب العامة التي قد تحتاج إلى تركيز وتطوير لدى الكادر؟ (اذكر 2-3 نقاط).
            3.  **توصيات للتطوير المهني:** اقترح 2-3 برامج أو ورش عمل تطويرية محددة يمكن تنفيذها لمعالجة جوانب التحسين المذكورة.
            4.  **تحليل وتوصيات لحالات التراجع:** فيما يخص الموظفين الذين يظهرون تراجعاً في الأداء، ما هي الاستراتيجيات المقترحة لدعمهم وتحديد أسباب التراجع؟ (اذكر استراتيجيات عامة دون تحديد أسماء).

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
                        overallTrendAnalysis: { type: Type.STRING, description: "تحليل موجز وواضح للاتجاه العام في الأداء بين الدورات." },
                        commonImprovementAreas: { type: Type.ARRAY, description: "قائمة بالجوانب الشائعة التي تحتاج إلى تحسين.", items: { type: Type.STRING } },
                        professionalDevelopmentSuggestions: { type: Type.ARRAY, description: "قائمة بتوصيات محددة لبرامج تطوير مهني.", items: { type: Type.STRING } },
                        declineAnalysisAndRecommendations: { type: Type.STRING, description: "تحليل لأسباب تراجع أداء بعض الموظفين وتوصيات لدعمهم بشكل استراتيجي." }
                    },
                    required: ["overallTrendAnalysis", "commonImprovementAreas", "professionalDevelopmentSuggestions", "declineAnalysisAndRecommendations"]
                },
            },
        });

        const jsonResponse = JSON.parse(response.text.trim());
        setAnalysis(jsonResponse);
        addToast('تم إنشاء التحليل بنجاح!');
    } catch (error) {
        console.error("Error generating analysis:", error);
        addToast('حدث خطأ أثناء الاتصال بالمساعد الذكي.', 'error');
    } finally {
        setIsGenerating(false);
    }
  };

  if (evaluations.length < 2) return null;

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
      <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
        <ChartBarIcon className="w-6 h-6 me-3 text-primary-600" />
        مقارنة الأداء بين الدورات
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {Object.values(PerformanceCycle).map((cycle, i) => {
            const cycleData = chartData.data[cycle];
            const total = chartData.cycleTotals[i];
            if (total === 0) return null;

            return (
                <div key={cycle}>
                    <h4 className="font-semibold text-slate-700 mb-2 text-center">{cycle} (إجمالي: {total})</h4>
                    <div className="space-y-2">
                      {Object.values(PerformanceLevel).map(level => {
                          const count = cycleData[level];
                          const percentage = total > 0 ? (count / total) * 100 : 0;
                          return (
                            <div key={level} className="flex items-center" title={`${count} موظف (${percentage.toFixed(1)}%)`}>
                              <div className="w-24 text-xs text-slate-500 truncate text-left">{level}</div>
                              <div className="flex-grow bg-slate-100 rounded-full h-5 mx-2">
                                  <div className={`h-full rounded-full transition-all duration-500 ${levelColors[level]}`} style={{ width: `${percentage}%` }}></div>
                              </div>
                              <div className="w-8 text-xs font-bold text-slate-600 text-right">{count}</div>
                            </div>
                          )
                      })}
                    </div>
                </div>
            )
        })}
      </div>

      <div className="mt-8 pt-6 border-t">
        <div className="flex justify-center">
          <button 
            onClick={handleGenerateAnalysis} 
            disabled={isGenerating}
            className="btn btn-primary bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300"
          >
            <SparklesIcon className="w-5 h-5 me-2" />
            {isGenerating ? 'جارٍ التحليل...' : 'تحليل الأداء وتقديم توصيات'}
          </button>
        </div>
        
        {isGenerating && <p className="text-center text-purple-600 font-semibold mt-4 animate-pulse">يتم الآن تحليل البيانات...</p>}

        {analysis && (
          <div className="mt-6 space-y-4 animate-fade-in grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-50 p-4 rounded-lg border">
                <h4 className="font-bold text-slate-800 mb-2 flex items-center"><TrendingUpIcon className="w-5 h-5 me-2 text-slate-500"/>تحليل الاتجاه العام</h4>
                <p className="text-sm text-slate-600">{analysis.overallTrendAnalysis}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border">
                <h4 className="font-bold text-slate-800 mb-2 flex items-center"><TrendingDownIcon className="w-5 h-5 me-2 text-slate-500"/>تحليل حالات التراجع</h4>
                <p className="text-sm text-slate-600">{analysis.declineAnalysisAndRecommendations}</p>
            </div>
             <div className="bg-slate-50 p-4 rounded-lg border">
                <h4 className="font-bold text-slate-800 mb-2 flex items-center"><LightBulbIcon className="w-5 h-5 me-2 text-slate-500"/>جوانب شائعة للتحسين</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                    {analysis.commonImprovementAreas.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
            </div>
             <div className="bg-slate-50 p-4 rounded-lg border">
                <h4 className="font-bold text-slate-800 mb-2 flex items-center"><LightBulbIcon className="w-5 h-5 me-2 text-slate-500"/>توصيات للتطوير المهني</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-slate-600">
                    {analysis.professionalDevelopmentSuggestions.map((item, i) => <li key={i}>{item}</li>)}
                </ul>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default PerformanceComparison;
