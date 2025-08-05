import React from 'react';
import { Letter, Settings } from '../types';
import PrintLayout from './PrintLayout';
import { PrintHeader } from './PrintHeader';
import { PrintFooter } from './PrintFooter';

interface LetterPrintoutProps {
  letter: Letter;
  settings: Settings;
  onClose: () => void;
}

const LetterPrintout: React.FC<LetterPrintoutProps> = ({ letter, settings, onClose }) => {
    const documentTitle = `خطاب - ${letter.title}`;
    const header = <PrintHeader 
        settings={settings} 
        referenceNumber={letter.referenceNumber}
        subject={letter.subject}
        attachmentsCount={letter.attachmentsCount}
    />;
    const footer = <PrintFooter settings={settings} />;

    const content = (
        <div className="flex flex-col min-h-full">
            <main className="space-y-6 text-lg flex-grow p-8">
                <div className="pt-8 text-xl font-semibold">
                    <div className="flex justify-between items-center">
                        <span>{letter.addresseeHonorific} / {letter.addresseeName}</span>
                        <span>حفظه الله</span>
                    </div>
                    <p className="mt-4">السلام عليكم ورحمة الله وبركاته ،، وبعد :</p>
                </div>

                <div className="text-lg leading-loose whitespace-pre-wrap py-4 min-h-[10cm]">
                    {letter.body}
                </div>
                
                {letter.tableData && (
                    <div className="py-4 break-inside-avoid">
                        <table className="w-full text-sm border-collapse border border-slate-400">
                             <thead className="bg-slate-100 print:bg-slate-100">
                                <tr>
                                    {letter.tableData.headers.map((header, index) => (
                                        <th key={index} className="border border-slate-300 p-2 font-bold">{header}</th>
                                    ))}
                                </tr>
                            </thead>
                             <tbody>
                                {letter.tableData.rows.map((row, rIndex) => (
                                    <tr key={rIndex}>
                                        {row.map((cell, cIndex) => (
                                            <td key={cIndex} className="border border-slate-300 p-2">{cell}</td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
                
                <p className="text-center font-bold pt-6">وتقبلوا وافر التحية والتقدير،،،</p>

            </main>
            
            <footer className="p-8 pt-12 mt-auto">
                <div className="flex justify-between items-end">
                    {/* RIGHT (QR, Distribution) */}
                    <div className="w-[40%] break-inside-avoid">
                        {letter.qrCodeUrl && (
                            <div className="mb-4">
                                <img src={letter.qrCodeUrl} alt="QR Code" className="h-24 w-24 object-contain ml-auto" />
                            </div>
                        )}
                        {letter.distributionList?.some(d => d.recipient) && (
                            <div className="text-right text-xs">
                                <p className="font-bold text-sm underline">التوزيع:</p>
                                <ul style={{ fontSize: '11px' }} className="pr-2">
                                    {letter.distributionList.map(dist => dist.recipient && (
                                        <li key={dist.id}>{dist.type} / {dist.recipient}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    {/* MIDDLE (Seal) */}
                    <div className="w-[20%] flex justify-center break-inside-avoid">
                        {letter.sealUrl && <img src={letter.sealUrl} alt="Seal" className="h-28 w-28 object-contain" />}
                    </div>

                    {/* LEFT (Sender details) */}
                    <div className="text-center text-lg font-bold w-[40%] break-inside-avoid">
                        <p>{letter.senderTitle}</p>
                        <p className="mt-2">{letter.senderName}</p>
                        {letter.signatureUrl ? (
                            <img src={letter.signatureUrl} alt="Signature" className="h-20 max-w-[150px] object-contain mx-auto mt-2" />
                        ) : (
                            <div className="h-20 mt-2"></div>
                        )}
                    </div>
                </div>
            </footer>
        </div>
    );

    return (
        <PrintLayout
            onClose={onClose}
            documentTitle={documentTitle}
            header={header}
            content={content}
            footer={footer}
        />
    );
};

export default LetterPrintout;