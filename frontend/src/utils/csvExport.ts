import { Attendance, Student, Variant_present_absent } from '../backend';

export function exportAttendanceCSV(records: Attendance[]): void {
  const header = 'studentId,status,eventDate,checkInTimestamp';
  const rows = records.map((r) => {
    const status = r.status === Variant_present_absent.present ? 'present' : 'absent';
    const time = new Date(Number(r.checkInTimestamp) / 1_000_000).toISOString();
    return `${r.studentId},${status},${r.eventDate},${time}`;
  });
  downloadCSV([header, ...rows].join('\n'), 'attendance_report.csv');
}

export function exportFilteredCSV(
  records: Attendance[],
  studentMap: Record<string, Student>
): void {
  const header = 'studentId,fullName,class,section,rollNumber,status,eventDate,checkInTimestamp';
  const rows = records.map((r) => {
    const student = studentMap[r.studentId];
    const status = r.status === Variant_present_absent.present ? 'present' : 'absent';
    const time = new Date(Number(r.checkInTimestamp) / 1_000_000).toISOString();
    return [
      r.studentId,
      student?.fullName ?? '',
      student?._class ?? '',
      student?.section ?? '',
      student ? String(student.rollNumber) : '',
      status,
      r.eventDate,
      time,
    ].join(',');
  });
  downloadCSV([header, ...rows].join('\n'), 'attendance_filtered.csv');
}

function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
