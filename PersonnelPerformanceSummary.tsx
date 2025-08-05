
import React from 'react';
import { PerformanceEvaluation, Personnel } from '../types';
import { ClipboardUserIcon } from './icons/ClipboardUserIcon';
import { SparklesIcon } from './icons/SparklesIcon';

interface PersonnelPerformanceSummaryProps {
  evaluations: PerformanceEvaluation[];
  personnelMap: Map<string, Personnel>;
  onAnalyze: (personnelId: string) => void;
}

const PersonnelPerformanceSummary: React.FC<PersonnelPerformanceSummaryProps> = ({ evaluations, personnelMap, onAnalyze }) => {
  const evaluationsByPersonnel = React.useMemo(() => {
    const grouped: { [key: string]: PerformanceEvaluation[] } = {};
    evaluations.forEach(ev => {
      if (!grouped[ev.personnelId]) {
        grouped[ev.personnelId] = [];
      }
      grouped[ev.personnelId].push(ev);
    });
    return grouped;
  }, [evaluations]);

  const personnelWithEvaluations = Object.keys(evaluationsByPersonnel)
    .map(id => personnelMap.get(id))
    .filter((p): p is Personnel => !!p)
    .sort((a, b) => a.name.localeCompare(b.name, 'ar'));

  if (personnelWithEvaluations.length === 0) {
    return null; // Don't render if no one has evaluations
  }

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
      <h2 className="text-xl font-bold text-slate-800 mb-4 flex items-center">
        <ClipboardUserIcon className="w-6 h-6 me-3 text-primary-600" />
        تحليل أداء المنسوبين والتوصيات
      </h2>
      <div className="space-y-3">
        {personnelWithEvaluations.map(person => (
          <div key={person.id} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="flex items-center space-x-3 rtl:space-x-reverse">
              <img src={person.avatarUrl} alt={person.name} className="h-12 w-12 rounded-full object-cover" />
              <div>
                <p className="font-bold text-slate-800">{person.name}</p>
                <p className="text-sm text-slate-500">{person.role}</p>
              </div>
              <span className="text-xs font-semibold text-slate-500 bg-slate-200 px-2 py-1 rounded-full">
                {evaluationsByPersonnel[person.id].length} تقييمات
              </span>
            </div>
            <button
              onClick={() => onAnalyze(person.id)}
              className="btn btn-secondary text-sm !shadow-sm border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100"
            >
              <SparklesIcon className="w-4 h-4 me-2" />
              <span>تحليل الأداء والتوصية</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PersonnelPerformanceSummary;
