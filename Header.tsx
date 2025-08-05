
import React, { useRef } from 'react';
import { PlusIcon } from './icons/PlusIcon';
import { SearchIcon } from './icons/SearchIcon';
import { ExcelIcon } from './icons/ExcelIcon';
import { DownloadIcon } from './icons/DownloadIcon';
import { ExportIcon } from './icons/ExportIcon';
import { UserSlashIcon } from './icons/UserSlashIcon';

interface HeaderProps {
  onAddPersonnel: () => void;
  onSearch: (term: string) => void;
  activeTab: string;
  schoolName?: string;
  logoUrl?: string;
  onImport: (file: File) => void;
  onDownloadTemplate: () => void;
  onExport: () => void;
  onDisable: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  onAddPersonnel, 
  onSearch, 
  activeTab, 
  schoolName, 
  logoUrl, 
  onImport,
  onDownloadTemplate,
  onExport,
  onDisable,
}) => {
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => {
    importInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImport(e.target.files[0]);
      e.target.value = '';
    }
  };

  return (
    <header className="bg-white/80 border-b border-slate-200 backdrop-blur-lg">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            {logoUrl && <img src={logoUrl} alt="School Logo" className="h-12 w-12 rounded-full object-cover" />}
            <h1 className="text-2xl font-bold text-slate-800">{schoolName || 'إدارة منسوبي المدرسة'}</h1>
          </div>
          {['teachers', 'admins'].includes(activeTab) && (
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <div className="relative">
                <input
                  type="text"
                  placeholder="بحث..."
                  onChange={(e) => onSearch(e.target.value)}
                  className="input-field w-40 lg:w-56 ps-10"
                  aria-label="بحث"
                />
                <div className="absolute inset-y-0 start-0 ps-3 flex items-center pointer-events-none">
                  <SearchIcon className="h-5 w-5 text-slate-400" />
                </div>
              </div>
              
              <button
                onClick={onDisable}
                className="btn bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-200"
                title="تعطيل أو تفعيل حسابات"
              >
                <UserSlashIcon className="w-5 h-5 me-2" />
                <span>تعطيل / تفعيل</span>
              </button>

              <button
                onClick={onDownloadTemplate}
                className="btn btn-secondary"
                title="تنزيل نموذج Excel فارغ لتعبئته"
              >
                <DownloadIcon className="w-5 h-5 me-2" />
                <span className="hidden sm:inline">تنزيل النموذج</span>
              </button>

               <input
                type="file"
                ref={importInputRef}
                onChange={handleFileSelect}
                className="hidden"
                accept=".xlsx, .xls"
              />
              <button
                onClick={handleImportClick}
                className="btn btn-secondary bg-green-50 text-green-700 border-green-200 hover:bg-green-100"
              >
                <ExcelIcon className="w-5 h-5 me-2" />
                <span className="hidden sm:inline">استيراد</span>
              </button>
              
              <button
                onClick={onExport}
                className="btn btn-secondary bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100"
              >
                <ExportIcon className="w-5 h-5 me-2" />
                <span className="hidden sm:inline">تصدير</span>
              </button>
              
              <button
                onClick={onAddPersonnel}
                className="btn btn-primary"
              >
                <PlusIcon className="w-5 h-5 me-2" />
                <span>إضافة منسوب</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
