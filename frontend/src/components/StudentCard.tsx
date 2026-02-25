import React, { useState } from 'react';
import { Student, Attendance, Variant_present_absent } from '../backend';
import { useMarkAttendance } from '../hooks/useQueries';
import { getTodayDate } from '../lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, XCircle, Loader2, UserCheck } from 'lucide-react';
import ParentRegistrationModal from './ParentRegistrationModal';

interface StudentCardProps {
  student: Student;
  attendance: Attendance | null | undefined;
}

export default function StudentCard({ student, attendance }: StudentCardProps) {
  const markAttendance = useMarkAttendance();
  const [showParentModal, setShowParentModal] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<Variant_present_absent | null>(null);
  const eventDate = getTodayDate();

  const isPresent = attendance?.status === Variant_present_absent.present;
  const isAbsent = attendance?.status === Variant_present_absent.absent;
  const isMarked = isPresent || isAbsent;

  const handleMark = async (status: Variant_present_absent) => {
    setPendingStatus(status);
    try {
      await markAttendance.mutateAsync({ studentId: student.studentId, status, eventDate });
      if (status === Variant_present_absent.present) {
        setShowParentModal(true);
      }
    } catch {
      // error handled silently
    } finally {
      setPendingStatus(null);
    }
  };

  return (
    <>
      <Card className={`shadow-sm transition-all ${isPresent ? 'border-success/50 bg-success/5' : isAbsent ? 'border-destructive/30 bg-destructive/5' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="min-w-0">
              <p className="font-medium text-foreground truncate">{student.fullName}</p>
              <p className="text-xs text-muted-foreground">
                ID: {student.studentId} &nbsp;·&nbsp; Roll: {String(student.rollNumber)}
              </p>
            </div>
            {isMarked && (
              <Badge
                variant={isPresent ? 'default' : 'destructive'}
                className={`shrink-0 text-xs ${isPresent ? 'bg-success text-success-foreground' : ''}`}
              >
                {isPresent ? 'Present' : 'Absent'}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
            <span>Class {student._class}</span>
            <span>·</span>
            <span>Section {student.section}</span>
          </div>

          <div className="flex gap-2">
            <Button
              size="sm"
              variant={isPresent ? 'default' : 'outline'}
              className={`flex-1 text-xs ${isPresent ? 'bg-success hover:bg-success/90 text-success-foreground' : 'border-success/50 text-success hover:bg-success/10'}`}
              onClick={() => handleMark(Variant_present_absent.present)}
              disabled={markAttendance.isPending && pendingStatus === Variant_present_absent.present}
            >
              {markAttendance.isPending && pendingStatus === Variant_present_absent.present ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3 h-3 mr-1" />
              )}
              Present
            </Button>
            <Button
              size="sm"
              variant={isAbsent ? 'destructive' : 'outline'}
              className={`flex-1 text-xs ${!isAbsent ? 'border-destructive/30 text-destructive hover:bg-destructive/10' : ''}`}
              onClick={() => handleMark(Variant_present_absent.absent)}
              disabled={markAttendance.isPending && pendingStatus === Variant_present_absent.absent}
            >
              {markAttendance.isPending && pendingStatus === Variant_present_absent.absent ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <XCircle className="w-3 h-3 mr-1" />
              )}
              Absent
            </Button>
            {isPresent && (
              <Button
                size="sm"
                variant="outline"
                className="text-xs px-2"
                onClick={() => setShowParentModal(true)}
                title="Register Parent"
              >
                <UserCheck className="w-3 h-3" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <ParentRegistrationModal
        student={student}
        open={showParentModal}
        onClose={() => setShowParentModal(false)}
      />
    </>
  );
}
