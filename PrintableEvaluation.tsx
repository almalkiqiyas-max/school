import React from 'react';
import { Settings, Visit, Personnel } from '../types';

interface PrintableEvaluationProps {
  settings: Settings;
  visit: Visit;
  teacher: Personnel;
}

const evaluationData = {
    planning: [
        { indicator: 'تحليل المحتوى وتحديد الأهداف التعليمية بوضوح.' },
        { indicator: 'إعداد استراتيجيات وأنشطة تعليمية متنوعة ومناسبة.' },
        { indicator: 'تجهيز الوسائل والمواد التعليمية اللازمة بفعالية.' },
    ],
    strategies: [
        { indicator: 'جودة التمهيد للدرس وجذب انتباه الطلاب.' },
        { indicator: 'توظيف استراتيجيات تدريس متنوعة تناسب المحتوى والطلاب.' },
        { indicator: 'فعالية استخدام الوسائل التعليمية والتقنيات الحديثة.' },
        { indicator: 'طرح أسئلة مثيرة للتفكير وتنمية المهارات العليا.' },
        { indicator: 'مراعاة الفروق الفردية بين الطلاب.' },
    ],
    management: [
        { indicator: 'تهيئة بيئة تعلم آمنة ومحفزة وإيجابية.' },
        { indicator: 'إدارة وقت الحصة بكفاءة وفعالية.' },
        { indicator: 'جذب انتباه الطلاب والمحافظة على تفاعلهم.' },
        { indicator: 'التعامل مع سلوكيات الطلاب بأسلوب تربوي.' },
    ],
    assessment: [
        { indicator: 'استخدام أدوات تقويم متنوعة (بنائية وختامية).' },
        { indicator: 'التحقق من فهم الطلاب وتحقيق الأهداف.' },
        { indicator: 'تقديم تغذية راجعة بناءة وموجهة للطلاب.' },
    ],
    professionalism: [
        { indicator: 'التمكن من المادة العلمية والثقة في الأداء.' },
        { indicator: 'الالتزام بأخلاقيات المهنة والتعامل الإيجابي.' },
    ]
};

const scoreLabels: { [key: number]: string } = { 4: 'متميز', 3: 'متقدم', 2: 'متوسط', 1: 'يحتاج تحسين' };

const EvaluationSection: React.FC<{ title: string; items: { indicator: string }[]; scores: { [key: string]: number } }> = ({ title, items, scores }) => (
    <div className="break-inside-avoid mt-4">
        <h3 className="text-sm font-bold bg-slate-100 p-2 border border-slate-300 rounded-t-md">{title}</h3>
        <div className="border border-t-0 border-slate-300 rounded-b-md p-3 space-y-3">
            {items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-x-2 items-center">
                    <div className="col-span-8">
                        <p className="font-semibold text-slate-800 text-xs">
                            {index + 1}. {item.indicator}
                        </p>
                    </div>
                    <div className="col-span-4 p-2 border border-slate-300 bg-white rounded text-center font-bold text-primary-700 text-xs">
                         {scores[item.indicator] ? scoreLabels[scores[item.indicator]] : <span className="text-slate-400">لم يقيّم</span>}
                    </div>
                </div>
            ))}
        </div>
    </div>
);


const NotesSection: React.FC<{ title: string; notes?: string[] }> = ({ title, notes }) => (
  <div className="break-inside-avoid mt-4">
    <h3 className="text-sm font-bold bg-slate-100 p-2 border border-slate-300 rounded-t-md">{title}</h3>
    <div className="border border-t-0 border-slate-300 p-3 min-h-[5rem]">
      {notes && notes.length > 0 ? (
          <ul className="list-disc list-inside space-y-1 text-xs">
              {notes.map((note, index) => <li key={index}>{note}</li>)}
          </ul>
      ) : <p className="text-slate-400 text-xs">لا يوجد</p>}
    </div>
  </div>
);


const PrintableEvaluation: React.FC<PrintableEvaluationProps> = ({ settings, visit, teacher }) => {
  return (
    <div className="space-y-4 text-sm flex-grow p-4">
      <h1 className="text-xl font-bold text-center underline decoration-2 mb-4">استمارة عناصر تقييم الزيارة الصفية</h1>
      <table className="w-full text-xs text-right border-collapse border border-slate-400 mb-4">
        <tbody>
            <tr>
                <td className="border border-slate-300 p-3 font-semibold bg-slate-50 align-middle">اسم المعلم:</td>
                <td className="border border-slate-300 p-3 align-middle">{teacher.name}</td>
                <td className="border border-slate-300 p-3 font-semibold bg-slate-50 align-middle">المادة:</td>
                <td className="border border-slate-300 p-3 align-middle">{visit.subject}</td>
            </tr>
             <tr>
                <td className="border border-slate-300 p-3 font-semibold bg-slate-50 align-middle">التاريخ:</td>
                <td className="border border-slate-300 p-3 align-middle">{new Date(visit.visitDate).toLocaleDateString('ar-EG')}</td>
                <td className="border border-slate-300 p-3 font-semibold bg-slate-50 align-middle">الحصة:</td>
                <td className="border border-slate-300 p-3 align-middle">{visit.period}</td>
            </tr>
        </tbody>
      </table>

      <EvaluationSection title="أولاً: التخطيط والإعداد للدرس" items={evaluationData.planning} scores={visit.evaluationScores || {}}/>
      <EvaluationSection title="ثانياً: استراتيجيات التدريس وتنفيذ الدرس" items={evaluationData.strategies} scores={visit.evaluationScores || {}}/>
      <EvaluationSection title="ثالثاً: إدارة الصف وبيئة التعلم" items={evaluationData.management} scores={visit.evaluationScores || {}}/>
      <EvaluationSection title="رابعاً: تقويم تعلم الطلاب" items={evaluationData.assessment} scores={visit.evaluationScores || {}}/>
      <EvaluationSection title="خامساً: السمات المهنية" items={evaluationData.professionalism} scores={visit.evaluationScores || {}}/>

      <NotesSection title="نقاط القوة والتميز" notes={visit.evaluationStrengths} />
      <NotesSection title="نقاط تحتاج إلى تحسين" notes={visit.evaluationImprovements} />
      <NotesSection title="التوصيات والإجراءات المقترحة" notes={visit.evaluationRecommendations} />

      <footer className="mt-12 pt-8 text-xs break-before-page">
        <div className="flex justify-around items-start">
            <div className="text-center">
                <p className="font-bold">توقيع المعلم</p>
                <p className="mt-2">{teacher.name}</p>
                <p className="mt-8">.........................</p>
            </div>
             <div className="text-center">
                <p className="font-bold">توقيع القائم بالزيارة</p>
                 <p className="mt-2">{settings.principalName}</p>
                <p className="mt-8">.........................</p>
            </div>
            <div className="text-center">
                <p className="font-bold">يعتمد، مدير المدرسة</p>
                 <p className="mt-2">{settings.principalName}</p>
                <p className="mt-8">.........................</p>
            </div>
        </div>
      </footer>
    </div>
  );
};

export default PrintableEvaluation;