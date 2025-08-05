
import React, { useState, useMemo, useEffect } from 'react';
import { Personnel } from '../types';
import Modal from './Modal';
import { UserIcon } from './icons/UserIcon';
import { UserSlashIcon } from './icons/UserSlashIcon';

interface DisableModalProps {
  isOpen: boolean;
  onClose: () => void;
  personnel: Personnel[];
  onConfirm: (idsToToggle: string[]) => void;
  addToast: (message: string, type?: 'success' | 'error') => void;
}

const DisableModal: React.FC<DisableModalProps> = ({
  isOpen,
  onClose,
  personnel,
  onConfirm,
  addToast,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handleToggleAll = () => {
    if (selectedIds.length === personnel.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(personnel.map(p => p.id));
    }
  };

  const handleToggleId = (id: string) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };
  
  const handleConfirmAction = () => {
      if (selectedIds.length === 0) {
          addToast("الرجاء تحديد حساب واحد على الأقل.", 'error');
          return;
      }
      onConfirm(selectedIds);
  };

  useEffect(() => {
    if (!isOpen) {
      setSelectedIds([]);
    }
  }, [isOpen]);

  const allSelected = useMemo(() => personnel.length > 0 && selectedIds.length === personnel.length, [selectedIds, personnel]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="md">
      <div className="flex flex-col max-h-[80vh]">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">تعطيل أو تفعيل حسابات</h2>
        
        {personnel.length > 0 ? (
            <>
                <div className="flex items-center justify-between p-2 bg-slate-100 rounded-md border mb-3">
                    <label className="flex items-center cursor-pointer p-1">
                        <input
                            type="checkbox"
                            className="h-5 w-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                            checked={allSelected}
                            onChange={handleToggleAll}
                        />
                        <span className="mx-3 font-semibold text-slate-700">
                            {allSelected ? 'إلغاء تحديد الكل' : 'تحديد الكل'} ({selectedIds.length} / {personnel.length})
                        </span>
                    </label>
                </div>
                <div className="flex-grow overflow-y-auto space-y-2 pr-2 -mr-2">
                    {personnel.map(p => (
                        <label key={p.id} className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${selectedIds.includes(p.id) ? 'bg-primary-50 border-primary-300' : 'hover:bg-slate-50'}`}>
                            <input
                                type="checkbox"
                                className="h-5 w-5 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                checked={selectedIds.includes(p.id)}
                                onChange={() => handleToggleId(p.id)}
                            />
                            {p.avatarUrl ? (
                               <img src={p.avatarUrl} alt={p.name} className="h-10 w-10 rounded-full object-cover mx-3" />
                            ) : (
                               <div className="h-10 w-10 rounded-full object-cover mx-3 bg-slate-200 flex items-center justify-center">
                                   <UserIcon className="h-6 w-6 text-slate-500"/>
                               </div>
                            )}
                            <div className="flex-grow">
                                <p className="font-bold text-slate-800">{p.name}</p>
                                <p className="text-sm text-slate-500">{p.employeeId}</p>
                            </div>
                             {p.disabledOn && (
                                <span className="text-xs font-semibold text-amber-800 bg-amber-100 px-2 py-1 rounded-full me-auto">
                                    معطل
                                </span>
                             )}
                        </label>
                    ))}
                </div>
            </>
        ) : (
            <p className="text-center text-slate-500 py-10">لا يوجد منسوبين في هذا القسم.</p>
        )}

        <div className="flex justify-end space-x-3 rtl:space-x-reverse pt-6 border-t mt-4">
          <button type="button" onClick={onClose} className="btn btn-secondary">
            إلغاء
          </button>
          <button 
            type="button" 
            onClick={handleConfirmAction}
            disabled={selectedIds.length === 0}
            className="btn btn-primary disabled:bg-primary-300 disabled:cursor-not-allowed"
          >
            <UserSlashIcon className="w-5 h-5 me-2" />
            <span>تطبيق التغييرات على ({selectedIds.length})</span>
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default DisableModal;