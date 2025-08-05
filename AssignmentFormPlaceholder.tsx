
import React from 'react';

interface AssignmentFormPlaceholderProps {
  type: 'تعليمي' | 'إداري';
  onCancel: () => void;
}

const AssignmentFormPlaceholder: React.FC<AssignmentFormPlaceholderProps> = ({ type, onCancel }) => {
  return (
    <div className="p-4 text-center">
      <h2 className="text-2xl font-bold text-slate-800 mb-4">إنشاء تكليف كادر {type}</h2>
      <p className="text-slate-500 mb-6">
        هذا النموذج الأولي جاهز لتحديد تفاصيل إنشاء التكليف.
      </p>
      <div className="flex justify-center">
        <button type="button" onClick={onCancel} className="btn btn-secondary">
          إغلاق
        </button>
      </div>
    </div>
  );
};

export default AssignmentFormPlaceholder;
