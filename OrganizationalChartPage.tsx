import React, { useMemo, useState, useRef } from 'react';
import { Personnel, Settings } from '../types';
import OrgChartNode, { TreeNode } from './OrgChartNode';
import { DownloadIcon } from './icons/DownloadIcon';
import { usePdfGenerator } from '../hooks/usePdfGenerator';
import { SitemapIcon } from './icons/SitemapIcon';
import Modal from './Modal';
import PersonnelDetail from './PersonnelDetail';

const buildTree = (personnelList: Personnel[], settings: Settings): TreeNode | null => {
    if (personnelList.length === 0) return null;

    // Find the principal to act as the root
    const rootPerson = personnelList.find(p => p.role === 'مدير المدرسة');
    if (!rootPerson) {
        // Fallback: use the first person if no principal is found, and make others siblings.
        return { ...personnelList[0], children: personnelList.slice(1).map(p => ({...p, children:[]}))};
    }

    const rootNode: TreeNode = { ...rootPerson, children: [] };
    const processedIds = new Set([rootNode.id]);

    // Group remaining staff by type
    const wakils: TreeNode[] = [];
    const teachers: TreeNode[] = [];
    const admins: TreeNode[] = [];
    const others: TreeNode[] = [];

    personnelList.forEach(p => {
        if (processedIds.has(p.id)) return;
        const personNode: TreeNode = { ...p, children: [] };
        if (p.role.startsWith('وكيل')) {
            wakils.push(personNode);
        } else if (settings.teacherRoles.includes(p.role)) {
            teachers.push(personNode);
        } else if (settings.adminRoles.includes(p.role)) {
            admins.push(personNode);
        } else {
            others.push(personNode);
        }
    });

    // Attach wakils to the root
    rootNode.children.push(...wakils);
    
    // Find specific wakils to attach staff to them
    const eduWakil = wakils.find(w => w.role.includes('التعليمية'));
    const schoolWakil = wakils.find(w => w.role.includes('المدرسية'));
    
    // Attach teachers
    if (eduWakil) {
        eduWakil.children.push(...teachers);
    } else {
        rootNode.children.push(...teachers);
    }

    // Attach admins
    if (schoolWakil) {
        schoolWakil.children.push(...admins);
    } else {
        rootNode.children.push(...admins);
    }

    // Attach any remaining staff directly to the root
    rootNode.children.push(...others);
    
    return rootNode;
};


const OrganizationalChartPage: React.FC<{ personnelList: Personnel[]; settings: Settings; }> = ({ personnelList, settings }) => {
    const chartRef = useRef<HTMLUListElement>(null);
    const { isProcessing, generateSinglePagePdf } = usePdfGenerator();
    const [selectedPerson, setSelectedPerson] = useState<Personnel | null>(null);

    const tree = useMemo(() => buildTree(personnelList, settings), [personnelList, settings]);

    const handleDownload = () => {
        if (chartRef.current) {
            const originalWidth = chartRef.current.style.width;
            const originalTransform = chartRef.current.style.transform;
            
            // Set a fixed width to ensure full capture
            chartRef.current.style.width = `${chartRef.current.scrollWidth}px`;
            chartRef.current.style.transform = 'scale(1)';

            generateSinglePagePdf(chartRef.current, 'landscape', `الهيكل_التنظيمي.pdf`).finally(() => {
                if(chartRef.current){
                    chartRef.current.style.width = originalWidth;
                    chartRef.current.style.transform = originalTransform;
                }
            });
        }
    };
    
    if (!tree) {
        return (
            <div className="text-center py-20 animate-fade-in">
                <SitemapIcon className="mx-auto h-12 w-12 text-slate-400" />
                <h3 className="mt-2 text-lg font-medium text-slate-900">لا يوجد منسوبون</h3>
                <p className="mt-1 text-sm text-slate-500">أضف بعض المنسوبين أولاً لعرض الهيكل التنظيمي.</p>
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-slate-800">الهيكل التنظيمي للمدرسة</h1>
                <button
                    onClick={handleDownload}
                    className="btn btn-primary"
                    disabled={isProcessing}
                >
                    {isProcessing ? (
                      <span className="animate-pulse">جارٍ الإنشاء...</span>
                    ) : (
                      <>
                        <DownloadIcon className="w-5 h-5 me-2" />
                        <span>تنزيل PDF</span>
                      </>
                    )}
                </button>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 org-chart-container">
                <ul className="org-chart" ref={chartRef}>
                    <OrgChartNode node={tree} onNodeClick={setSelectedPerson} />
                </ul>
            </div>

            {selectedPerson && (
                <Modal isOpen={!!selectedPerson} onClose={() => setSelectedPerson(null)} size="xl">
                    <PersonnelDetail
                        personnel={selectedPerson}
                        onBack={() => setSelectedPerson(null)}
                        settings={settings}
                    />
                </Modal>
            )}
        </div>
    );
};

export default OrganizationalChartPage;