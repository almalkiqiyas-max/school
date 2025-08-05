

import React, { useState, useMemo, useEffect } from 'react';
import { Personnel, Settings, Committee, Team, CreatedAssignment, Visit, PerformanceEvaluation, OperationalPlan, Report, SupervisionRecord, Letter } from './types';
import Header from './components/Header';
import PersonnelList from './components/PersonnelList';
import PersonnelDetail from './components/PersonnelDetail';
import PersonnelForm from './components/PersonnelForm';
import Modal from './components/Modal';
import Tabs from './components/Tabs';
import SettingsComponent from './components/Settings';
import CommitteesPage from './components/CommitteesPage';
import TeamsPage from './components/TeamsPage';
import Toast, { ToastData } from './components/Toast';
import { useSchoolDataManager } from './hooks/useSchoolDataManager';
import DisableModal from './components/DisableModal';
import AssignmentsPage from './components/AssignmentsPage';
import Footer from './components/Footer';
import Dashboard from './components/Dashboard';
import VisitsPage from './components/VisitsPage';
import PerformancePage from './components/PerformancePage';
import OperationalPlanPage from './components/OperationalPlanPage';
import ReportsPage from './components/ReportsPage';
import SupervisionPage from './components/SupervisionPage';
import LettersPage from './components/LettersPage';


const App: React.FC = () => {
  const {
      personnelList,
      committees,
      teams,
      settings,
      createdAssignments,
      visits,
      performanceEvaluations,
      operationalPlan,
      reports,
      supervisionRecords,
      letters,
      isDataLoaded,
      handleSavePersonnel,
      handleToggleDisablePersonnel,
      handleSaveCommittee,
      handleDeleteCommittee,
      handleSaveTeam,
      handleDeleteTeam,
      handleSaveSettings,
      handleImportPersonnel,
      handleExportPersonnel,
      handleDownloadTemplate,
      handleSaveCreatedAssignment,
      handleDeleteCreatedAssignment,
      handleSaveVisit,
      handleDeleteVisit,
      handleSavePerformanceEvaluation,
      handleDeletePerformanceEvaluation,
      handleSaveOperationalPlan,
      handleSaveReport,
      handleDeleteReport,
      handleSaveSupervisionRecord,
      handleDeleteSupervisionRecord,
      handleSaveLetter,
      handleDeleteLetter,
      handleExportLetters,
      getNextEmployeeId,
  } = useSchoolDataManager();
  
  const [selectedPersonnel, setSelectedPersonnel] = useState<Personnel | null>(null);
  const [editingPersonnel, setEditingPersonnel] = useState<Personnel | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [isDisableModalOpen, setIsDisableModalOpen] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const addToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(toast => toast.id !== id));
    }, 5000);
  };

  const handleAddPersonnelClick = () => {
    setEditingPersonnel(null);
    setIsFormModalOpen(true);
  };
  
  const handleEditPersonnelClick = (person: Personnel) => {
    setEditingPersonnel(person);
    setIsFormModalOpen(true);
  };
  
  const handleConfirmDisable = (ids: string[]) => {
    handleToggleDisablePersonnel(ids);
    addToast(`تم تحديث حالة ${ids.length} من الحسابات بنجاح.`);
    setIsDisableModalOpen(false);
  };

  const handleSavePersonnelClick = (personData: Omit<Personnel, 'id'> | Personnel) => {
    const isEdit = 'id' in personData;
    const savedPerson = handleSavePersonnel(personData);
    
    if (selectedPersonnel?.id === savedPerson.id) {
       setSelectedPersonnel(savedPerson);
    }
    
    addToast(isEdit ? 'تم تحديث البيانات بنجاح.' : 'تمت إضافة المنسوب بنجاح.');
    setIsFormModalOpen(false);
    setEditingPersonnel(null);
  };

  const handleSaveSettingsClick = (newSettings: Settings) => {
      handleSaveSettings(newSettings);
      addToast('تم حفظ الإعدادات بنجاح!');
  }

  const handleSaveCommitteeClick = (committeeData: Omit<Committee, 'id'> | Committee) => {
    const isEdit = 'id' in committeeData;
    handleSaveCommittee(committeeData);
    addToast(isEdit ? 'تم تحديث اللجنة بنجاح.' : 'تمت إضافة اللجنة بنجاح.');
  }

  const handleDeleteCommitteeClick = (committeeId: string) => {
    if(window.confirm('هل أنت متأكد من حذف هذه اللجنة؟ سيتم حذف جميع بياناتها بشكل نهائي.')) {
      handleDeleteCommittee(committeeId);
      addToast('تم حذف اللجنة بنجاح.', 'error');
    }
  };

  const handleSaveTeamClick = (teamData: Omit<Team, 'id'> | Team) => {
    const isEdit = 'id' in teamData;
    handleSaveTeam(teamData);
    addToast(isEdit ? 'تم تحديث الفريق بنجاح.' : 'تمت إضافة الفريق بنجاح.');
  }

  const handleDeleteTeamClick = (teamId: string) => {
    if(window.confirm('هل أنت متأكد من حذف هذا الفريق؟ سيتم حذف جميع بياناته بشكل نهائي.')) {
      handleDeleteTeam(teamId);
      addToast('تم حذف الفريق بنجاح.', 'error');
    }
  };

  const displayedPersonnel = useMemo(() => {
    let listToFilter: Personnel[] = [];
    if (activeTab === 'teachers') {
        listToFilter = personnelList.filter(p => settings.teacherRoles.includes(p.role));
    } else if (activeTab === 'admins') {
        listToFilter = personnelList.filter(p => settings.adminRoles.includes(p.role));
    }
    
    const searchedList = searchTerm
        ? listToFilter.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.employeeId.toLowerCase().includes(searchTerm.toLowerCase())
          )
        : listToFilter;

    return searchedList.sort((a, b) => {
        const aDisabled = !!a.disabledOn;
        const bDisabled = !!b.disabledOn;
        if (aDisabled === bDisabled) {
             return a.name.localeCompare(b.name, 'ar');
        }
        return aDisabled ? 1 : -1;
    });
  }, [personnelList, searchTerm, activeTab, settings.teacherRoles, settings.adminRoles]);

  const personnelForCurrentTab = useMemo(() => {
    if (activeTab === 'teachers') {
        return personnelList.filter(p => settings.teacherRoles.includes(p.role));
    }
    if (activeTab === 'admins') {
        return personnelList.filter(p => settings.adminRoles.includes(p.role));
    }
    return [];
  }, [personnelList, activeTab, settings.teacherRoles, settings.adminRoles]);
  
  if (!isDataLoaded) {
    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center text-slate-500 font-semibold text-lg">
            <p>جارٍ تحميل بيانات المدرسة...</p>
        </div>
    );
  }

  if (selectedPersonnel) {
    return (
      <div className="bg-slate-100 min-h-screen font-sans flex flex-col">
        <PersonnelDetail 
          personnel={selectedPersonnel} 
          onBack={() => setSelectedPersonnel(null)} 
          settings={settings}
          onEdit={handleEditPersonnelClick}
        />
        <Footer schoolName={settings.schoolName} />
      </div>
    );
  }

  const renderTabContent = () => {
      switch(activeTab) {
          case 'dashboard':
              return <Dashboard
                  personnelList={personnelList}
                  committees={committees}
                  teams={teams}
                  settings={settings}
                  visits={visits}
              />;
          case 'teachers':
          case 'admins':
              return <PersonnelList
                  personnelList={displayedPersonnel}
                  onSelect={setSelectedPersonnel}
                  onEdit={handleEditPersonnelClick}
              />;
          case 'committees':
              return <CommitteesPage 
                committees={committees}
                personnelList={personnelList.filter(p => !p.disabledOn)}
                settings={settings}
                onSaveCommittee={handleSaveCommitteeClick}
                onDeleteCommittee={handleDeleteCommitteeClick}
                addToast={addToast}
              />;
          case 'teams':
               return <TeamsPage 
                teams={teams}
                personnelList={personnelList.filter(p => !p.disabledOn)}
                settings={settings}
                onSaveTeam={handleSaveTeamClick}
                onDeleteTeam={handleDeleteTeamClick}
                addToast={addToast}
              />;
          case 'assignments':
              return <AssignmentsPage
                  personnelList={personnelList}
                  settings={settings}
                  createdAssignments={createdAssignments}
                  onSave={handleSaveCreatedAssignment}
                  onDelete={handleDeleteCreatedAssignment}
                  addToast={addToast}
              />;
          case 'visits':
              return <VisitsPage 
                  visits={visits}
                  personnelList={personnelList.filter(p => settings.teacherRoles.includes(p.role))}
                  onSave={handleSaveVisit}
                  onDelete={handleDeleteVisit}
                  addToast={addToast}
                  settings={settings}
              />;
          case 'supervision':
              return <SupervisionPage
                  supervisionRecords={supervisionRecords}
                  personnelList={personnelList.filter(p => !p.disabledOn)}
                  settings={settings}
                  onSave={handleSaveSupervisionRecord}
                  onDelete={handleDeleteSupervisionRecord}
                  addToast={addToast}
              />;
          case 'performance':
              return <PerformancePage 
                performanceEvaluations={performanceEvaluations}
                personnelList={personnelList.filter(p => !p.disabledOn)}
                settings={settings}
                onSave={handleSavePerformanceEvaluation}
                onDelete={handleDeletePerformanceEvaluation}
                addToast={addToast}
                onSaveSettings={handleSaveSettingsClick}
              />;
          case 'operationalPlan':
               return <OperationalPlanPage 
                plan={operationalPlan!}
                settings={settings}
                personnelList={personnelList.filter(p => !p.disabledOn)}
                committees={committees}
                teams={teams}
                onSave={handleSaveOperationalPlan}
                addToast={addToast}
               />
          case 'reports':
              return <ReportsPage
                reports={reports}
                settings={settings}
                onSave={handleSaveReport}
                onDelete={handleDeleteReport}
                addToast={addToast}
               />;
          case 'letters':
              return <LettersPage
                letters={letters}
                settings={settings}
                onSave={handleSaveLetter}
                onDelete={handleDeleteLetter}
                onExport={handleExportLetters}
                addToast={addToast}
              />;
          case 'settings':
              return <SettingsComponent initialData={settings} onSave={handleSaveSettingsClick} personnelList={personnelList} committees={committees} teams={teams}/>;
          default:
              return null;
      }
  }

  return (
    <div className="min-h-screen font-sans bg-slate-100 flex flex-col">
      <Toast toasts={toasts} />
      <div className="sticky top-0 z-20">
        <Header
          onAddPersonnel={handleAddPersonnelClick}
          onSearch={setSearchTerm}
          activeTab={activeTab}
          schoolName={settings.schoolName}
          logoUrl={settings.logoUrl}
          onImport={(file) => handleImportPersonnel(file, addToast)}
          onDownloadTemplate={handleDownloadTemplate}
          onExport={() => handleExportPersonnel(displayedPersonnel, activeTab, addToast)}
          onDisable={() => setIsDisableModalOpen(true)}
        />
        <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-grow">
        {renderTabContent()}
      </main>
      <Footer schoolName={settings.schoolName} />
      <Modal isOpen={isFormModalOpen} onClose={() => { setIsFormModalOpen(false); setEditingPersonnel(null); }}>
        <PersonnelForm
          onSave={handleSavePersonnelClick}
          onCancel={() => { setIsFormModalOpen(false); setEditingPersonnel(null); }}
          initialData={editingPersonnel}
          employeeIdForNew={!editingPersonnel ? getNextEmployeeId() : undefined}
          settings={settings}
        />
      </Modal>
      <DisableModal
        isOpen={isDisableModalOpen}
        onClose={() => setIsDisableModalOpen(false)}
        personnel={personnelForCurrentTab}
        onConfirm={handleConfirmDisable}
        addToast={addToast}
       />
    </div>
  );
};

export default App;