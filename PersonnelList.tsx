
import React from 'react';
import { Personnel } from '../types';
import { EditIcon } from './icons/EditIcon';
import { ChevronRightIcon } from './icons/ChevronRightIcon';
import { SearchIcon } from './icons/SearchIcon';
import { UserIcon } from './icons/UserIcon';
import { UserSlashIcon } from './icons/UserSlashIcon';

interface PersonnelListProps {
  personnelList: Personnel[];
  onSelect: (person: Personnel) => void;
  onEdit: (person: Personnel) => void;
}

const PersonnelList: React.FC<PersonnelListProps> = ({ personnelList, onSelect, onEdit }) => {
  if (personnelList.length === 0) {
    return (
      <div className="text-center py-20 animate-fade-in">
        <SearchIcon className="mx-auto h-12 w-12 text-slate-400" />
        <h3 className="mt-2 text-lg font-medium text-slate-900">لا توجد نتائج</h3>
        <p className="mt-1 text-sm text-slate-500">حاول تغيير معايير البحث أو إضافة منسوب جديد.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in">
      {personnelList.map((person) => (
        <div
          key={person.id}
          className={`card flex flex-col group overflow-hidden transition-opacity ${person.disabledOn ? 'opacity-60' : ''}`}
        >
          <div className="p-5 flex-grow">
            <div className="flex items-start space-x-4 rtl:space-x-reverse">
              <div className="relative">
                {person.avatarUrl ? (
                  <img
                    className="h-16 w-16 rounded-full object-cover ring-2 ring-slate-200"
                    src={person.avatarUrl}
                    alt={person.name}
                  />
                ) : (
                  <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 border ring-2 ring-slate-200">
                      <UserIcon className="h-8 w-8"/>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-800 leading-tight">{person.name}</h3>
                <p className="text-sm font-semibold text-primary-700">
                  {person.role}
                  {person.customRole && <span className="text-slate-500 text-xs"> - {person.customRole}</span>}
                </p>
                <p className="text-xs text-slate-500 mt-1">{person.employeeId}</p>
                 {person.disabledOn && (
                    <p className="mt-2 text-xs font-semibold text-amber-800 bg-amber-100 px-2 py-1 rounded inline-flex items-center">
                        <UserSlashIcon className="w-4 h-4 ms-1" />
                        حسابه معطل بتاريخ: {new Date(person.disabledOn).toLocaleDateString('ar-EG')}
                    </p>
                )}
              </div>
            </div>
          </div>
          <div className="border-t border-slate-200 bg-slate-50/70 p-3 flex justify-between items-center">
             <div className="flex items-center space-x-1 rtl:space-x-reverse opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <button
                onClick={(e) => { e.stopPropagation(); onEdit(person); }}
                className="p-2 text-slate-500 hover:text-blue-600 rounded-full hover:bg-blue-100 transition-colors"
                title="تعديل"
                >
                <EditIcon className="h-5 w-5" />
                </button>
             </div>
             <button
              onClick={() => onSelect(person)}
              className="flex items-center text-sm font-semibold text-primary-700 hover:text-primary-800 transition-colors"
            >
              <span>عرض الملف</span>
              <ChevronRightIcon className="h-5 w-5 ms-1 transform rtl:-scale-x-100 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default PersonnelList;