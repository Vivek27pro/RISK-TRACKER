import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { Upload, Download, FileSpreadsheet, AlertTriangle, CheckCircle, X, Loader2, RefreshCw } from 'lucide-react';
import { toastService } from '../../services/toastService';

export interface ExcelImportModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    templateFileName: string;
    templateColumns: { key: string; label: string; required?: boolean; sample?: string }[];
    onImport: (records: any[]) => Promise<{ inserted: number; failed: number; errors?: { row: number; message: string }[] }>;
    onSuccess?: () => void;
}

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
    isOpen,
    onClose,
    title,
    templateFileName,
    templateColumns,
    onImport,
    onSuccess,
}) => {
    const [file, setFile] = useState<File | null>(null);
    const [parsedData, setParsedData] = useState<any[]>([]);
    const [rowValidations, setRowValidations] = useState<{ rowNum: number; isValid: boolean; error?: string; data: any }[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [importResult, setImportResult] = useState<{ inserted: number; failed: number; errors?: { row: number; message: string }[] } | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    if (!isOpen) return null;

    const downloadTemplate = () => {
        try {
            const headerRow: Record<string, string> = {};
            const sampleRow: Record<string, string> = {};

            templateColumns.forEach(col => {
                headerRow[col.key] = col.key;
                sampleRow[col.key] = col.sample || '';
            });

            const worksheet = XLSX.utils.json_to_sheet([sampleRow], {
                header: templateColumns.map(c => c.key)
            });

            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Template');
            XLSX.writeFile(workbook, `${templateFileName}_template.xlsx`);
            toastService.success(`Downloaded template: ${templateFileName}_template.xlsx`);
        } catch (err: any) {
            toastService.error('Failed to generate template: ' + (err.message || 'Error'));
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (!selectedFile) return;

        setFile(selectedFile);
        setImportResult(null);

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const bstr = evt.target?.result;
                const workbook = XLSX.read(bstr, { type: 'binary' });
                const wsname = workbook.SheetNames[0];
                const ws = workbook.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);

                if (!Array.isArray(data) || data.length === 0) {
                    toastService.error('The selected file contains no data rows.');
                    setParsedData([]);
                    setRowValidations([]);
                    return;
                }

                setParsedData(data);
                validateRows(data);
            } catch (err: any) {
                toastService.error('Failed to parse spreadsheet file: ' + (err.message || 'Invalid format'));
            }
        };
        reader.readAsBinaryString(selectedFile);
    };

    const validateRows = (rows: any[]) => {
        const validations = rows.map((row, index) => {
            const rowNum = index + 1;
            const missingRequired = templateColumns
                .filter(col => col.required)
                .filter(col => {
                    const val = row[col.key] ?? row[col.label];
                    return val === undefined || val === null || String(val).trim() === '';
                });

            if (missingRequired.length > 0) {
                return {
                    rowNum,
                    isValid: false,
                    error: `Missing required: ${missingRequired.map(c => c.label || c.key).join(', ')}`,
                    data: row
                };
            }

            return {
                rowNum,
                isValid: true,
                data: row
            };
        });

        setRowValidations(validations);
    };

    const handleConfirmImport = async () => {
        const validRows = rowValidations.filter(v => v.isValid).map(v => v.data);
        if (validRows.length === 0) {
            toastService.error('No valid rows found to import.');
            return;
        }

        setIsLoading(true);
        try {
            const res = await onImport(validRows);
            setImportResult(res);
            if (res.inserted > 0) {
                toastService.success(`Successfully imported ${res.inserted} record(s)!`);
                if (onSuccess) onSuccess();
            } else {
                toastService.error('Import failed. No database records were inserted.');
            }
        } catch (err: any) {
            toastService.error(err.message || 'Import failed');
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setFile(null);
        setParsedData([]);
        setRowValidations([]);
        setImportResult(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const validCount = rowValidations.filter(v => v.isValid).length;
    const invalidCount = rowValidations.filter(v => !v.isValid).length;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
                
                {/* Modal Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                            <FileSpreadsheet className="size-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-900 dark:text-white text-lg">{title}</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Import records via `.xlsx` or `.xls` spreadsheet file</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                        <X className="size-5" />
                    </button>
                </div>

                {/* Modal Body */}
                <div className="p-6 overflow-y-auto space-y-6 flex-1">
                    
                    {/* Action Bar / Template Download */}
                    <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-100 dark:border-blue-900/40">
                        <div className="text-sm">
                            <span className="font-medium text-slate-900 dark:text-white">Need a spreadsheet format?</span>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Download our official pre-formatted Excel template with required fields.</p>
                        </div>
                        <button
                            onClick={downloadTemplate}
                            type="button"
                            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/40 transition-colors shadow-xs"
                        >
                            <Download className="size-4" /> Download Template
                        </button>
                    </div>

                    {/* File Dropzone */}
                    {!file ? (
                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 rounded-2xl p-8 text-center cursor-pointer transition-colors bg-slate-50/50 dark:bg-slate-800/30 group"
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".xlsx, .xls, .csv"
                                onChange={handleFileChange}
                                className="hidden"
                            />
                            <div className="mx-auto size-12 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                                <Upload className="size-6" />
                            </div>
                            <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Click to select an Excel spreadsheet</p>
                            <p className="text-xs text-slate-400 mt-1">Supports .xlsx, .xls format up to 10MB</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                                <div className="flex items-center gap-3">
                                    <FileSpreadsheet className="size-6 text-green-600 dark:text-green-400" />
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900 dark:text-white">{file.name}</p>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{(file.size / 1024).toFixed(1)} KB • {parsedData.length} total rows</p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleReset}
                                    type="button"
                                    className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
                                    title="Choose another file"
                                >
                                    <RefreshCw className="size-4" />
                                </button>
                            </div>

                            {/* Summary Badges */}
                            <div className="grid grid-cols-3 gap-3 text-center">
                                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                                    <span className="text-xs font-semibold text-slate-500 uppercase">Total Rows</span>
                                    <p className="text-lg font-bold text-slate-800 dark:text-white">{parsedData.length}</p>
                                </div>
                                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase">Valid Rows</span>
                                    <p className="text-lg font-bold text-emerald-700 dark:text-emerald-300">{validCount}</p>
                                </div>
                                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900">
                                    <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase">Invalid Rows</span>
                                    <p className="text-lg font-bold text-amber-700 dark:text-amber-300">{invalidCount}</p>
                                </div>
                            </div>

                            {/* Preview Table */}
                            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-60 overflow-y-auto">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 uppercase tracking-wider sticky top-0">
                                        <tr>
                                            <th className="p-2.5">Row</th>
                                            <th className="p-2.5">Status</th>
                                            {templateColumns.slice(0, 4).map(c => (
                                                <th key={c.key} className="p-2.5">{c.label}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {rowValidations.map(val => (
                                            <tr key={val.rowNum} className={val.isValid ? '' : 'bg-amber-50/50 dark:bg-amber-950/20'}>
                                                <td className="p-2.5 font-medium text-slate-500">#{val.rowNum}</td>
                                                <td className="p-2.5">
                                                    {val.isValid ? (
                                                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                                                            <CheckCircle className="size-3.5" /> Valid
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold" title={val.error}>
                                                            <AlertTriangle className="size-3.5" /> {val.error}
                                                        </span>
                                                    )}
                                                </td>
                                                {templateColumns.slice(0, 4).map(c => (
                                                    <td key={c.key} className="p-2.5 text-slate-700 dark:text-slate-300 truncate max-w-[120px]">
                                                        {String(val.data[c.key] ?? val.data[c.label] ?? '')}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Server Result Reporting */}
                            {importResult && (
                                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">Import Server Result:</h4>
                                    <p className="text-xs text-slate-600 dark:text-slate-300">
                                        Inserted: <span className="font-bold text-emerald-600">{importResult.inserted}</span> | Failed: <span className="font-bold text-red-600">{importResult.failed}</span>
                                    </p>
                                    {importResult.errors && importResult.errors.length > 0 && (
                                        <div className="max-h-32 overflow-y-auto space-y-1 text-xs text-red-600 dark:text-red-400 pt-2 border-t border-slate-200 dark:border-slate-700">
                                            {importResult.errors.map((err, i) => (
                                                <div key={i}>Row #{err.row}: {err.message}</div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Modal Footer */}
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                    <button
                        onClick={onClose}
                        type="button"
                        className="px-4 py-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-xl transition-colors"
                    >
                        Cancel
                    </button>
                    {file && (
                        <button
                            onClick={handleConfirmImport}
                            disabled={isLoading || validCount === 0}
                            type="button"
                            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                        >
                            {isLoading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                            Confirm & Import ({validCount} records)
                        </button>
                    )}
                </div>

            </div>
        </div>
    );
};
