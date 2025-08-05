
import React from 'react';
import { PerformanceEvaluation, Personnel, PerformanceLevel } from '../types';
import { EditIcon } from './icons/EditIcon';
import { TrashIcon } from './icons/TrashIcon';
import { PresentationChartLineIcon } from './icons/PresentationChartLineIcon';
import { TrophyIcon } from './icons/TrophyIcon';
import { DownloadIcon } from './icons/DownloadIcon';

interface EvaluationsListProps {
  evaluations: PerformanceEvaluation[];
  personnelMap: Map<string, Personnel>;
  onEdit: (evaluation: PerformanceEvaluation) => void;
  onDelete: (evaluationId: string) => void;
  onPrint: (evaluation: PerformanceEvaluation) => void;
}

const levelColors: Record<PerformanceLevel, string> = {
  [PerformanceLevel.EXCELLENT]: 'bg-green-100 text-green-800 border-green-300',
  [PerformanceLevel.ADVANCED]: 'bg-blue-100 text-blue-800 border-blue-300',
  [PerformanceLevel.SATISFACTORY]: 'bg-yellow-100 text-yellow-800 border-yellow-300',
  [PerformanceLevel.NEEDS_IMPROVEMENT]: 'bg-orange-100 text-orange-800 border-orange-300',
  [PerformanceLevel.UNSATISFACTORY]: 'bg-red-100 text-red-800 border-red-300',
};

const EvaluationsList: React.FC<EvaluationsListProps> = ({ evaluations, personnelMap, onEdit, onDelete, onPrint }) => {
  if (evaluations.length === 0) {
    return (
      <div className="text-center py-16">
        <PresentationChartLineIcon className="mx-auto h-12 w-12 text-slate-400" />
        <h3 className="mt-2 text-lg font-medium text-slate-900">لا توجد تقييمات محفوظة</h3>
        <p className="mt-1 text-sm text-slate-500">
          ابدأ بإضافة تقييم جديد ليظهر في هذه القائمة.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-right text-slate-500">
        <thead className="text-xs text-slate-700 uppercase bg-slate-50">
          <tr>
            <th scope="col" className="px-6 py-3">المنسوب</th>
            <th scope="col" className="px-6 py-3">دورة التقييم</th>
            <th scope="col" className="px-6 py-3">تاريخ التقييم</th>
            <th scope="col" className="px-6 py-3">الدرجة النهائية</th>
            <th scope="col" className="px-6 py-3">مستوى الأداء</th>
            <th scope="col" className="px-6 py-3 text-center">إجراءات</th>
          </tr>
        </thead>
        <tbody>
          {evaluations.map(evaluation => {
            const person = personnelMap.get(evaluation.personnelId);
            return (
              <tr key={evaluation.id} className="bg-white border-b hover:bg-slate-50">
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-3 rtl:space-x-reverse">
                    {person?.avatarUrl ? (
                      <img src={person.avatarUrl} alt={person.name} className="h-10 w-10 rounded-full object-cover"/>
                    ) : (
                      <div className="h-10 w-10 rounded-full bg-slate-200"></div>
                    )}
                    <div>
                      <div className="font-semibold text-slate-800">{person?.name || 'غير معروف'}</div>
                      <div className="text-xs text-slate-500">{person?.role || 'غير معروف'}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 font-medium">{evaluation.evaluationCycle}</td>
                <td className="px-6 py-4">{new Date(evaluation.evaluationDate).toLocaleDateString('ar-EG')}</td>
                <td className="px-6 py-4">
                  <span className="font-mono font-bold text-slate-700">{evaluation.finalScore.toFixed(2)}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${levelColors[evaluation.performanceLevel]}`}>
                    {evaluation.performanceLevel === PerformanceLevel.EXCELLENT && <TrophyIcon className="w-3 h-3 me-1.5" />}
                    {evaluation.performanceLevel}
                  </span>
                </td>
                <td className="px-6 py-4 text-center whitespace-nowrap">
                   <button onClick={() => onPrint(evaluation)} title="تنزيل" className="p-2 text-slate-500 hover:text-primary-600 rounded-full hover:bg-primary-100 transition-colors">
                    <DownloadIcon className="h-5 w-5" />
                  </button>
                  <button onClick={() => onEdit(evaluation)} title="تعديل" className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100 transition-colors">
                    <EditIcon className="h-5 w-5" />
                  </button>
                  <button onClick={() => onDelete(evaluation.id)} title="حذف" className="p-2 text-slate-500 hover:text-red-600 rounded-full hover:bg-red-100 transition-colors">
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default EvaluationsList;
