import React, { useState } from 'react';
import { useSearchStudents, useGetAttendanceByDate, useGetAllStudents } from '../hooks/useQueries';
import { getTodayDate, formatDateForDisplay } from '../lib/utils';
import { Attendance, Student, Variant_present_absent } from '../backend';
import { exportFilteredCSV } from '../utils/csvExport';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Download, Filter, Loader2 } from 'lucide-react';

export default function ReportsPage() {
  const [classFilter, setClassFilter] = useState<string>('all');
  const [sectionFilter, setSectionFilter] = useState<string>('all');
  const eventDate = getTodayDate();

  const { data: allStudents = [] } = useGetAllStudents();
  const { data: attendanceRecords = [], isLoading: attendanceLoading } = useGetAttendanceByDate(eventDate);

  const classes = Array.from(new Set(allStudents.map((s) => s._class))).sort();
  const sections = Array.from(new Set(allStudents.map((s) => s.section))).sort();

  const studentMap: Record<string, Student> = {};
  for (const s of allStudents) studentMap[s.studentId] = s;

  const filteredRecords = attendanceRecords.filter((rec) => {
    const student = studentMap[rec.studentId];
    if (!student) return false;
    if (classFilter !== 'all' && student._class !== classFilter) return false;
    if (sectionFilter !== 'all' && student.section !== sectionFilter) return false;
    return true;
  });

  const presentCount = filteredRecords.filter((r) => r.status === Variant_present_absent.present).length;
  const absentCount = filteredRecords.filter((r) => r.status === Variant_present_absent.absent).length;

  const handleDownload = () => {
    exportFilteredCSV(filteredRecords, studentMap);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary">Reports</h1>
          <p className="text-sm text-muted-foreground mt-1">{formatDateForDisplay(eventDate)}</p>
        </div>
        <Button size="sm" onClick={handleDownload} disabled={filteredRecords.length === 0}>
          <Download className="w-4 h-4 mr-1.5" />
          Download CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <Filter className="w-4 h-4 text-muted-foreground" />
        <Select value={classFilter} onValueChange={setClassFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="All Classes" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Classes</SelectItem>
            {classes.map((c) => (
              <SelectItem key={c} value={c}>
                Class {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sectionFilter} onValueChange={setSectionFilter}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="All Sections" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sections</SelectItem>
            {sections.map((s) => (
              <SelectItem key={s} value={s}>
                Section {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex items-center gap-2 ml-auto">
          <Badge variant="outline" className="text-success border-success/50">
            Present: {presentCount}
          </Badge>
          <Badge variant="outline" className="text-destructive border-destructive/30">
            Absent: {absentCount}
          </Badge>
          <Badge variant="secondary">Total: {filteredRecords.length}</Badge>
        </div>
      </div>

      {/* Table */}
      {attendanceLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : filteredRecords.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground border border-dashed rounded-lg">
          <p className="font-medium">No attendance records found</p>
          <p className="text-sm mt-1">
            {classFilter !== 'all' || sectionFilter !== 'all'
              ? 'Try adjusting your filters'
              : 'No attendance has been marked yet for today'}
          </p>
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Student ID</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Section</TableHead>
                <TableHead>Roll No.</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.map((rec) => {
                const student = studentMap[rec.studentId];
                const isPresent = rec.status === Variant_present_absent.present;
                const time = new Date(Number(rec.checkInTimestamp) / 1_000_000).toLocaleTimeString();
                return (
                  <TableRow key={rec.studentId} className="hover:bg-muted/30">
                    <TableCell className="font-mono text-sm">{rec.studentId}</TableCell>
                    <TableCell className="font-medium">{student?.fullName ?? '—'}</TableCell>
                    <TableCell>{student?._class ?? '—'}</TableCell>
                    <TableCell>{student?.section ?? '—'}</TableCell>
                    <TableCell>{student ? String(student.rollNumber) : '—'}</TableCell>
                    <TableCell>
                      <Badge
                        variant={isPresent ? 'default' : 'destructive'}
                        className={isPresent ? 'bg-success text-success-foreground' : ''}
                      >
                        {isPresent ? 'Present' : 'Absent'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">{time}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
