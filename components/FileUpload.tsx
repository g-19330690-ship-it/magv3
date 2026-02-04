import React, { useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import { Upload, FileSpreadsheet, Loader2 } from 'lucide-react';
import { RawExcelRow, StudentRecord } from '../types';

interface FileUploadProps {
  onDataLoaded: (data: StudentRecord[]) => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();

    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const workbook = XLSX.read(bstr, { type: 'binary' });
      
      // Assume data is in the first sheet
      const wsname = workbook.SheetNames[0];
      const ws = workbook.Sheets[wsname];
      
      // Use header: 'A' to map specific columns
      const data: RawExcelRow[] = XLSX.utils.sheet_to_json(ws, { header: 'A' });

      // Transform raw rows into structured data, skipping header row if necessary
      // We assume data starts from row 2 usually, but we filter for valid IDs
      const formattedData: StudentRecord[] = data
        .filter((row) => row.D && row.C) // Must have IC and Name
        .map((row) => ({
          id: String(row.D).trim(), // Use Student IC as unique ID
          studentName: String(row.C || '').trim(),
          studentIC: String(row.D || '').trim(),
          className: String(row.K || '').trim(),
          guardian1Name: String(row.AH || '-').trim(),
          guardian1IC: String(row.AI || '-').trim(),
          guardian2Name: String(row.AS || '-').trim(),
          guardian2IC: String(row.AT || '-').trim(),
          attendanceCount: 0,
        }));

      setLoading(false);
      onDataLoaded(formattedData);
    };

    reader.readAsBinaryString(file);
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 border-4 border-dashed border-school-blue/30 rounded-xl bg-school-light transition-all hover:bg-blue-100">
      {loading ? (
        <Loader2 className="w-16 h-16 text-school-blue animate-spin mb-4" />
      ) : (
        <FileSpreadsheet className="w-16 h-16 text-school-blue mb-4" />
      )}
      <h3 className="text-xl font-bold text-school-blue mb-2 text-center">
        Muat Naik Fail Excel / 上传 Excel 文档
      </h3>
      <p className="text-gray-500 mb-6 text-center text-sm">
        Sila pastikan format fail adalah .xlsx <br/> 请确保文件格式为 .xlsx
      </p>
      <input
        type="file"
        accept=".xlsx, .xls"
        onChange={handleFileUpload}
        className="hidden"
        ref={fileInputRef}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={loading}
        className="px-6 py-3 bg-school-blue text-white font-semibold rounded-lg shadow hover:bg-blue-800 transition flex items-center gap-2"
      >
        <Upload className="w-5 h-5" />
        {loading ? 'Sedang Memproses...' : 'Pilih Fail / 选择文件'}
      </button>
    </div>
  );
};