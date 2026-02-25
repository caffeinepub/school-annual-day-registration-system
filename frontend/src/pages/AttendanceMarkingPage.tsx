import React, { useState, useMemo } from 'react';
import { useGetAllStudents, useGetAttendanceByDate } from '../hooks/useQueries';
import { getTodayDate, formatDateForDisplay } from '../lib/utils';
import { Student, Attendance } from '../backend';
import StudentCard from '../components/StudentCard';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Calendar, Users } from 'lucide-react';

export default function AttendanceMarkingPage() {
  const [search, setSearch] = useState('');
  const eventDate = getTodayDate();

  const { data: students = [], isLoading: studentsLoading } = useGetAllStudents();
  const { data: attendanceRecords = [], isLoading: attendanceLoading } = useGetAttendanceByDate(eventDate);

  const attendanceMap = useMemo(() => {
    const map: Record<string, Attendance> = {};
    for (const rec of attendanceRecords) {
      map[rec.studentId] = rec;
    }
    return map;
  }, [attendanceRecords]);

  const filtered = useMemo(() => {
    if (!search.trim()) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s._class.toLowerCase().includes(q) ||
        String(s.rollNumber).includes(q)
    );
  }, [students, search]);

  const presentCount = attendanceRecords.filter((a) => a.status === 'present').length;
  const absentCount = attendanceRecords.filter((a) => a.status === 'absent').length;
  const isLoading = studentsLoading || attendanceLoading;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary">Attendance Marking</h1>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
            <Calendar className="w-4 h-4" />
            <span>{formatDateForDisplay(eventDate)}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-success border-success/50">
            ✓ Present: {presentCount}
          </Badge>
          <Badge variant="outline" className="text-destructive border-destructive/30">
            ✗ Absent: {absentCount}
          </Badge>
          <Badge variant="secondary">
            <Users className="w-3 h-3 mr-1" />
            Total: {students.length}
          </Badge>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, ID, class, or roll number..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Student Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">
            {search ? 'No students match your search' : 'No students found'}
          </p>
          {!search && (
            <p className="text-sm mt-1">Import students from the Student Database page</p>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((student) => (
            <StudentCard
              key={student.studentId}
              student={student}
              attendance={attendanceMap[student.studentId] ?? null}
            />
          ))}
        </div>
      )}
    </div>
  );
}
