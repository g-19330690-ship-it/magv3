import React from 'react';
import { StudentRecord } from '../types';
import { UserCheck, User, Users, CreditCard, GraduationCap } from 'lucide-react';

interface StudentCardProps {
  data: StudentRecord;
  onSetAttendance: (id: string, count: number) => void;
}

export const StudentCard: React.FC<StudentCardProps> = ({ data, onSetAttendance }) => {
  return (
    <div className={`relative flex flex-col border rounded-lg shadow-sm transition-all duration-200 overflow-hidden ${data.attendanceCount > 0 ? 'border-green-500 bg-green-50' : 'border-gray-200 bg-white hover:border-school-blue'}`}>
      
      {/* Header: Student Info */}
      <div className="p-4 bg-gray-50 border-b flex justify-between items-start">
        <div>
          <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-school-blue" />
            {data.studentName}
          </h3>
          <p className="text-sm text-gray-500 font-mono mt-1 flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            {data.studentIC}
          </p>
        </div>
        <span className="px-3 py-1 bg-school-blue text-white text-xs font-bold rounded-full">
          {data.className}
        </span>
      </div>

      {/* Body: Guardians Vertical List */}
      <div className="p-4 space-y-4 flex-grow">
        
        {/* Guardian 1 */}
        <div className="border-l-4 border-blue-200 pl-3">
          <p className="text-xs text-gray-400 uppercase font-semibold">Penjaga 1 / 家长 1</p>
          <p className="font-medium text-gray-800">{data.guardian1Name}</p>
          <p className="text-sm text-gray-500 font-mono">{data.guardian1IC}</p>
        </div>

        {/* Guardian 2 */}
        {(data.guardian2Name && data.guardian2Name !== '-') && (
          <div className="border-l-4 border-purple-200 pl-3">
            <p className="text-xs text-gray-400 uppercase font-semibold">Penjaga 2 / 家长 2</p>
            <p className="font-medium text-gray-800">{data.guardian2Name}</p>
            <p className="text-sm text-gray-500 font-mono">{data.guardian2IC}</p>
          </div>
        )}
      </div>

      {/* Footer: Action Buttons */}
      <div className="p-3 bg-gray-50 border-t mt-auto grid grid-cols-2 gap-3">
        {/* Button 1 */}
        <button
          onClick={() => onSetAttendance(data.id, data.attendanceCount === 1 ? 0 : 1)}
          className={`py-2 px-2 rounded-md font-semibold text-xs md:text-sm flex items-center justify-center gap-1 transition-colors ${
            data.attendanceCount === 1
              ? 'bg-green-600 text-white hover:bg-green-700 shadow-md ring-2 ring-green-600 ring-offset-1'
              : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
          }`}
        >
          {data.attendanceCount === 1 ? <UserCheck className="w-4 h-4" /> : <User className="w-4 h-4 text-gray-400" />}
          Layak 1 / 符合资格 1
        </button>

        {/* Button 2 */}
        <button
          onClick={() => onSetAttendance(data.id, data.attendanceCount === 2 ? 0 : 2)}
          className={`py-2 px-2 rounded-md font-semibold text-xs md:text-sm flex items-center justify-center gap-1 transition-colors ${
            data.attendanceCount === 2
              ? 'bg-green-600 text-white hover:bg-green-700 shadow-md ring-2 ring-green-600 ring-offset-1'
              : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-100'
          }`}
        >
          {data.attendanceCount === 2 ? <Users className="w-4 h-4" /> : <Users className="w-4 h-4 text-gray-400" />}
          Layak 2 / 符合资格 2
        </button>
      </div>
    </div>
  );
};