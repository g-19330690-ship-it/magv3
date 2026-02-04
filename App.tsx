import React, { useState, useMemo } from 'react';
import { FileUpload } from './components/FileUpload';
import { StudentCard } from './components/StudentCard';
import { StudentRecord } from './types';
import { Search, Trash2, FileDown, CheckCircle, AlertCircle, Copy, ExternalLink } from 'lucide-react';

const GOOGLE_SHEET_URL = "https://docs.google.com/spreadsheets/d/1bHjgWGnd_V8BkrP4UUjeEa5_8EGZQ85c0bDrGBv_jEw/edit?gid=0#gid=0";

function App() {
  const [data, setData] = useState<StudentRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showEligibleOnly, setShowEligibleOnly] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);

  // Load data from Excel
  const handleDataLoaded = (loadedData: StudentRecord[]) => {
    setData(loadedData);
  };

  // Set attendance count (0, 1, or 2)
  const handleSetAttendance = (id: string, count: number) => {
    setData((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, attendanceCount: count } : item
      )
    );
  };

  // Clear search
  const clearSearch = () => {
    setSearchQuery('');
  };

  // Copy Logic - Handles duplicating rows based on count
  const handleCopyEligible = async () => {
    const eligibleList = data.filter(s => s.attendanceCount > 0);
    
    if (eligibleList.length === 0) {
      alert("Tiada murid yang ditanda 'Layak'.\n没有学生被标记为‘符合资格’。");
      return;
    }

    // Prepare Tab-Separated Values (TSV) for Excel/Google Sheets
    const headers = [
      "Nama Murid", "No. KP Murid", "Kelas", 
      "Nama Penjaga 1", "No. KP Penjaga 1", 
      "Nama Penjaga 2", "No. KP Penjaga 2"
    ].join("\t");

    // Flatten logic: If attendanceCount is 2, the row appears twice.
    const rows = eligibleList.flatMap(s => {
      const rowString = [
        s.studentName, s.studentIC, s.className,
        s.guardian1Name, s.guardian1IC,
        s.guardian2Name, s.guardian2IC
      ].join("\t");
      
      // Create an array of size `attendanceCount` filled with the row string
      return Array(s.attendanceCount).fill(rowString);
    }).join("\n");

    const fullText = `${headers}\n${rows}`;

    try {
      await navigator.clipboard.writeText(fullText);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 3000);
      alert("Senarai berjaya disalin!\nNota: Murid 'Layak 2' akan muncul 2 kali.\nSila buka Google Sheet dan tekan 'Paste' (Ctrl+V).\n\n名单已复制成功！\n注意：‘符合资格 2’的学生会出现两次。\n请打开 Google Sheet 并点击‘粘贴’ (Ctrl+V)。");
    } catch (err) {
      console.error('Failed to copy', err);
      alert("Gagal menyalin. Sila cuba lagi.\n复制失败，请重试。");
    }
  };

  // Filter Logic
  const filteredData = useMemo(() => {
    if (!searchQuery && !showEligibleOnly) return []; // Don't show everything initially to keep UI clean
    
    let result = data;

    // 1. Apply Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter((student) => {
        return (
          student.studentName.toLowerCase().includes(q) ||
          student.studentIC.includes(q) ||
          student.className.toLowerCase().includes(q) ||
          student.guardian1Name.toLowerCase().includes(q) ||
          student.guardian1IC.includes(q) ||
          student.guardian2Name.toLowerCase().includes(q) ||
          student.guardian2IC.includes(q)
        );
      });
    }

    // 2. Apply "Show Eligible Only" filter if active
    if (showEligibleOnly) {
      result = result.filter(s => s.attendanceCount > 0);
    }

    return result;
  }, [data, searchQuery, showEligibleOnly]);

  // Calculate total attendance count (sum of all attendance counts)
  const totalAttendance = data.reduce((acc, curr) => acc + curr.attendanceCount, 0);

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      {/* Top Header */}
      <header className="bg-school-blue text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-center md:text-left">
            <h1 className="text-xl md:text-2xl font-bold uppercase tracking-wide">
              Mesyuarat Agung PIBG 2026
            </h1>
            <h2 className="text-lg md:text-xl font-medium text-blue-100">
              2026年 家教协会会员大会
            </h2>
            <p className="text-xs text-blue-200 mt-1 opacity-80">SJK(C) KBA | 安邦新村国民型华文学校</p>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="bg-white/10 px-4 py-2 rounded-lg text-center backdrop-blur-sm border border-white/20">
                <span className="block text-xs uppercase text-blue-200">Jumlah Layak / 符合资格人数</span>
                <span className="text-2xl font-bold">{totalAttendance}</span>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 py-6 flex flex-col lg:flex-row gap-6">
        
        {/* Left/Main Column: Search & Results */}
        <div className="flex-grow space-y-6">
          
          {data.length === 0 ? (
            <FileUpload onDataLoaded={handleDataLoaded} />
          ) : (
            <>
              {/* Search Section */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari Nama, KP, Kelas... / 搜寻姓名、身份证、班级..."
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-school-blue focus:border-transparent outline-none transition"
                    />
                  </div>
                  <button
                    onClick={clearSearch}
                    className="flex items-center justify-center gap-2 px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg font-medium transition"
                  >
                    <Trash2 className="w-5 h-5" />
                    <span className="whitespace-nowrap">Padam / 清除</span>
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  * Masukkan kata kunci untuk mencari murid atau penjaga. 
                  <span className="ml-2">输入关键字以搜寻学生或家长资料。</span>
                </p>
              </div>

              {/* Results Grid */}
              {searchQuery ? (
                <div>
                  <h3 className="text-lg font-bold text-gray-700 mb-4 flex items-center gap-2">
                    Hasil Carian / 搜寻结果 ({filteredData.length})
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredData.map((student) => (
                      <StudentCard
                        key={student.id}
                        data={student}
                        onSetAttendance={handleSetAttendance}
                      />
                    ))}
                    {filteredData.length === 0 && (
                      <div className="col-span-full text-center py-12 text-gray-400 bg-white rounded-lg border border-dashed border-gray-300">
                        <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        Tiada rekod dijumpai / 查无记录
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="text-center py-20 text-gray-400">
                   <Search className="w-16 h-16 mx-auto mb-4 opacity-20" />
                   <p>Sila masukkan butiran carian di atas.</p>
                   <p>请在上栏输入以进行搜寻。</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right Column: Status & Action (Desktop Sidebar) */}
        {data.length > 0 && (
          <aside className="lg:w-80 flex-shrink-0 space-y-6">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 sticky top-24">
              <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">
                Tindakan / 操作
              </h3>
              
              <div className="space-y-4">
                
                {/* Step 1: Copy Button */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Langkah 1 / 第一步</label>
                  <button
                    onClick={handleCopyEligible}
                    className={`w-full py-3 px-4 rounded-lg font-bold text-white transition flex items-center justify-center gap-2 shadow-sm ${
                      copySuccess ? 'bg-green-600' : 'bg-school-blue hover:bg-blue-800'
                    }`}
                  >
                    {copySuccess ? <CheckCircle className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                    {copySuccess ? "Berjaya Disalin / 已复制" : "Salin Senarai / 复制名单"}
                  </button>
                  <p className="text-xs text-gray-400 mt-1 leading-tight">
                    * Klik untuk menyalin senarai.<br/>
                    * Layak 2 akan muncul 2 kali.<br/>
                    * 点击以复制名单。符合资格 2 将出现两次。
                  </p>
                </div>

                {/* Step 2: Open Sheet Button */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase mb-2">Langkah 2 / 第二步</label>
                  <a 
                    href={GOOGLE_SHEET_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full text-center py-3 px-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold transition flex items-center justify-center gap-2 shadow-sm"
                  >
                    <ExternalLink className="w-5 h-5" />
                    Buka Google Sheet<br/>打开 Google Sheet
                  </a>
                  <p className="text-xs text-gray-400 mt-1 leading-tight">
                    * Buka dan 'Paste' (Ctrl+V) data tadi.<br/>
                    * 打开并粘贴 (Ctrl+V) 刚才复制的资料。
                  </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-sm text-blue-800 mt-2">
                   <p className="font-semibold mb-1">Arahan / 指示:</p>
                   <ol className="list-decimal pl-4 space-y-1">
                     <li>Cari nama ibu bapa/murid.<br/><span className="text-xs text-blue-600">搜寻家长/学生姓名。</span></li>
                     <li>
                        Klik <b>'Layak 1'</b> jika 1 ibu bapa hadir.<br/>
                        <span className="text-xs text-blue-600">若1位家长出席，点击 'Layak 1'。</span>
                     </li>
                     <li>
                        Klik <b>'Layak 2'</b> jika 2 ibu bapa hadir.<br/>
                        <span className="text-xs text-blue-600">若2位家长出席，点击 'Layak 2'。</span>
                     </li>
                   </ol>
                </div>

                <div className="pt-4 border-t mt-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-semibold text-gray-600">Kehadiran / 总出席:</span>
                    <span className="font-bold text-school-blue">{totalAttendance}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-500 transition-all duration-500" 
                      style={{ width: `${Math.min((totalAttendance / (data.length * 2 || 1)) * 100, 100)}%` }}
                    />
                  </div>
                </div>

              </div>
            </div>
          </aside>
        )}
      </main>

      <footer className="bg-gray-800 text-gray-400 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm">
          <p>© 2024 SJK(C) KBA. Hak Cipta Terpelihara.</p>
          <p className="mt-1">Disediakan untuk kegunaan pentadbiran sahaja.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;