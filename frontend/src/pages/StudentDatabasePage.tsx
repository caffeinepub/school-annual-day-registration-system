import React, { useState, useRef } from 'react';
import { useGetAllStudents, useBulkImportStudents, useDeleteStudent } from '../hooks/useQueries';
import { Student } from '../backend';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Upload, Download, Search, Trash2, Loader2, CheckCircle2, AlertCircle, Users } from 'lucide-react';

function parseCSV(text: string): Student[] {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  // Skip header row
  const dataLines = lines.slice(1);
  const students: Student[] = [];
  for (const line of dataLines) {
    const cols = line.split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    if (cols.length < 6) continue;
    const [studentId, fullName, _class, section, rollNumberStr, contactNumber] = cols;
    const rollNumber = parseInt(rollNumberStr, 10);
    if (!studentId || !fullName || isNaN(rollNumber)) continue;
    students.push({
      studentId,
      fullName,
      _class,
      section,
      rollNumber: BigInt(rollNumber),
      contactNumber: contactNumber || '',
    });
  }
  return students;
}

function downloadTemplate() {
  const csv = 'studentId,fullName,_class,section,rollNumber,contactNumber\nS001,John Doe,10,A,1,9876543210\nS002,Jane Smith,10,B,2,9876543211';
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'students_template.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export default function StudentDatabasePage() {
  const [search, setSearch] = useState('');
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [importMessage, setImportMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: students = [], isLoading } = useGetAllStudents();
  const bulkImport = useBulkImportStudents();
  const deleteStudent = useDeleteStudent();

  const filtered = students.filter((s) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      s.fullName.toLowerCase().includes(q) ||
      s.studentId.toLowerCase().includes(q) ||
      s._class.toLowerCase().includes(q) ||
      s.section.toLowerCase().includes(q)
    );
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportStatus('idle');
    setImportMessage('');

    try {
      const text = await file.text();
      const parsed = parseCSV(text);
      if (parsed.length === 0) {
        setImportStatus('error');
        setImportMessage('No valid student records found in the CSV file.');
        return;
      }
      await bulkImport.mutateAsync(parsed);
      setImportStatus('success');
      setImportMessage(`Successfully imported ${parsed.length} student(s).`);
    } catch (err: any) {
      setImportStatus('error');
      setImportMessage(err?.message || 'Import failed. Please check the file format.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDelete = async (studentId: string) => {
    if (!confirm('Delete this student? This cannot be undone.')) return;
    await deleteStudent.mutateAsync(studentId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary">Student Database</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {students.length} student{students.length !== 1 ? 's' : ''} registered
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={downloadTemplate}>
            <Download className="w-4 h-4 mr-1.5" />
            Template
          </Button>
          <Button
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={bulkImport.isPending}
          >
            {bulkImport.isPending ? (
              <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
            ) : (
              <Upload className="w-4 h-4 mr-1.5" />
            )}
            Import CSV
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>
      </div>

      {/* Import Status */}
      {importStatus !== 'idle' && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm ${
            importStatus === 'success'
              ? 'bg-success/10 text-success border border-success/30'
              : 'bg-destructive/10 text-destructive border border-destructive/30'
          }`}
        >
          {importStatus === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          {importMessage}
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, ID, class, or section..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground border border-dashed rounded-lg">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">{search ? 'No students match your search' : 'No students yet'}</p>
          {!search && <p className="text-sm mt-1">Upload a CSV file to import students</p>}
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Student ID</TableHead>
                <TableHead>Full Name</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Section</TableHead>
                <TableHead>Roll No.</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead className="w-12"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((student) => (
                <TableRow key={student.studentId} className="hover:bg-muted/30">
                  <TableCell className="font-mono text-sm">{student.studentId}</TableCell>
                  <TableCell className="font-medium">{student.fullName}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{student._class}</Badge>
                  </TableCell>
                  <TableCell>{student.section}</TableCell>
                  <TableCell>{String(student.rollNumber)}</TableCell>
                  <TableCell className="text-muted-foreground">{student.contactNumber}</TableCell>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive"
                      onClick={() => handleDelete(student.studentId)}
                      disabled={deleteStudent.isPending}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
