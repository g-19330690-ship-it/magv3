export interface StudentRecord {
  id: string; // Will use Student IC as ID
  studentName: string; // Column C
  studentIC: string;   // Column D
  className: string;   // Column K
  guardian1Name: string; // Column AH
  guardian1IC: string;   // Column AI
  guardian2Name: string; // Column AS
  guardian2IC: string;   // Column AT
  attendanceCount: number;   // Internal state: 0 = None, 1 = 1 Parent, 2 = 2 Parents
}

export interface RawExcelRow {
  C?: string;
  D?: string;
  K?: string;
  AH?: string;
  AI?: string;
  AS?: string;
  AT?: string;
  [key: string]: any;
}