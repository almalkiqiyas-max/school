import React, { useState, useMemo } from 'react';
import { PerformanceEvaluation, Personnel, Settings, PerformanceLevel } from '../types';
import Modal from './Modal';
import { PlusIcon } from './icons/PlusIcon';
import PerformanceCalendar from './PerformanceCalendar';
import PerformanceCharts from './PerformanceCharts';
import EvaluationsList from './EvaluationsList';
import PerformanceEvaluationModal from './PerformanceEvaluationModal';
import { DownloadIcon } from './icons/DownloadIcon';
import PerformanceEvaluationsPrintout from './PerformanceEvaluationsPrintout';
import PerformanceEvaluationPrintout from './PerformanceEvaluationPrintout';
import PersonnelPerformanceSummary from './PersonnelPerformanceSummary';
import PerformanceAnalysisModal from './PerformanceAnalysisModal';


interface PerformancePageProps {
  performanceEvaluations: PerformanceEvaluation[];
  personnelList: Personnel[];
  settings: Settings;
  onSave: (evaluation: Omit<PerformanceEvaluation, 'id'> | PerformanceEvaluation) => void;
  onDelete: (evaluationId: string) => void;
  addToast: (message: string, type?: 'success' | 'error') => void;
  onSaveSettings: (settings: Settings) => void;
}

const PerformancePage: React.FC<PerformancePageProps> = ({
  performanceEvaluations,
  personnelList,
  settings,
  onSave,
  onDelete,
  addToast,
  onSaveSettings
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEvaluation, setEditingEvaluation] = useState<PerformanceEvaluation | null>(null);
  const [levelFilter, setLevelFilter] = useState<PerformanceLevel | 'all'>('all');
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [printingEvaluation, setPrintingEvaluation] = useState<PerformanceEvaluation | null>(null);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
  const [analyzingPersonnelId, setAnalyzingPersonnelId] = useState<string | null>(null);


  const personnelMap = useMemo(() => new Map(personnelList.map(p => [p.id, p])), [personnelList]);

  const handleAdd = () => {
    setEditingEvaluation(null);
    setIsModalOpen(true);
  };

  const handleEdit = (evaluation: PerformanceEvaluation) => {
    setEditingEvaluation(evaluation);
    setIsModalOpen(true);
  };

  const handleDelete = (evaluationId: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذا التقييم؟ لا يمكن التراجع عن هذا الإجراء.')) {
      onDelete(evaluationId);
      addToast('تم حذف التقييم بنجاح.', 'error');
    }
  };

  const handleSave = (evaluationData: Omit<PerformanceEvaluation, 'id'> | PerformanceEvaluation) => {
    const isEdit = 'id' in evaluationData;
    onSave(evaluationData);
    addToast(isEdit ? 'تم تحديث التقييم بنجاح.' : 'تمت إضافة التقييم بنجاح.');
    setIsModalOpen(false);
  };

  const filteredEvaluations = useMemo(() => {
    if (levelFilter === 'all') {
      return performanceEvaluations;
    }
    return performanceEvaluations.filter(e => e.performanceLevel === levelFilter);
  }, [performanceEvaluations, levelFilter]);
  
  const sortedEvaluations = useMemo(() => {
    return [...filteredEvaluations].sort((a, b) => new Date(b.evaluationDate).getTime() - new Date(a.evaluationDate).getTime());
  }, [filteredEvaluations]);

  const handleOpenAnalysisModal = (personnelId: string) => {
    setAnalyzingPersonnelId(personnelId);
    setIsAnalysisModalOpen(true);
  };

  const handleCloseAnalysisModal = () => {
    setAnalyzingPersonnelId(null);
    setIsAnalysisModalOpen(false);
  };

  const analyzingPersonnel = useMemo(() => {
      if (!analyzingPersonnelId) return null;
      return personnelMap.get(analyzingPersonnelId) || null;
  }, [analyzingPersonnelId, personnelMap]);

  const analyzingPersonnelEvaluations = useMemo(() => {
      if (!analyzingPersonnelId) return [];
      return performanceEvaluations.filter(ev => ev.personnelId === analyzingPersonnelId);
  }, [analyzingPersonnelId, performanceEvaluations]);


  return (
    <div className="animate-fade-in space-y-8">
      <PerformanceCalendar settings={settings} onSaveSettings={onSaveSettings} />
      
      <PerformanceCharts 
        evaluations={performanceEvaluations}
        personnelMap={personnelMap}
        addToast={addToast}
      />

      <PersonnelPerformanceSummary
        evaluations={performanceEvaluations}
        personnelMap={personnelMap}
        onAnalyze={handleOpenAnalysisModal}
      />

      <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-slate-800">سجل التقييمات الوظيفية</h2>
          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value as PerformanceLevel | 'all')}
                className="input-field w-48 text-sm"
            >
                <option value="all">عرض الكل حسب المستوى</option>
                {Object.values(PerformanceLevel).map(level => (
                    <option key={level} value={level}>{level}</option>
                ))}
            </select>
            <button 
                onClick={() => setIsPrintModalOpen(true)} 
                className="btn btn-secondary"
                disabled={sortedEvaluations.length === 0}
            >
                <DownloadIcon className="w-5 h-5 me-2" />
                <span>تنزيل السجل</span>
            </button>
            <button onClick={handleAdd} className="btn btn-primary">
              <PlusIcon className="w-5 h-5 me-2" />
              <span>إضافة تقييم</span>
            </button>
          </div>
        </div>
        <EvaluationsList
          evaluations={sortedEvaluations}
          personnelMap={personnelMap}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onPrint={setPrintingEvaluation}
        />
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} size="xl">
        <PerformanceEvaluationModal
          onSave={handleSave}
          onCancel={() => setIsModalOpen(false)}
          initialData={editingEvaluation}
          personnelList={personnelList}
          settings={settings}
        />
      </Modal>

      <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} size="xl">
        <PerformanceEvaluationsPrintout
            evaluations={sortedEvaluations}
            personnelMap={personnelMap}
            settings={settings}
            onClose={() => setIsPrintModalOpen(false)}
        />
      </Modal>

      <Modal isOpen={!!printingEvaluation} onClose={() => setPrintingEvaluation(null)} size="xl">
        {printingEvaluation && personnelMap.get(printingEvaluation.personnelId) && (
            <PerformanceEvaluationPrintout
                evaluation={printingEvaluation}
                personnel={personnelMap.get(printingEvaluation.personnelId)!}
                settings={settings}
                onClose={() => setPrintingEvaluation(null)}
            />
        )}
      </Modal>

      <PerformanceAnalysisModal
        isOpen={isAnalysisModalOpen}
        onClose={handleCloseAnalysisModal}
        personnel={analyzingPersonnel}
        evaluations={analyzingPersonnelEvaluations}
        settings={settings}
        addToast={addToast}
      />
    </div>
  );
};

export default PerformancePage;