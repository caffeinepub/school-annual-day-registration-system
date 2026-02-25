import React from 'react';
import { useGetDashboardStats, useExportAttendanceReport } from '../hooks/useQueries';
import { getTodayDate, formatDateForDisplay } from '../lib/utils';
import { exportAttendanceCSV } from '../utils/csvExport';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Download, Users, UserCheck, UserX, Percent, Heart, Loader2 } from 'lucide-react';

export default function DashboardPage() {
  const eventDate = getTodayDate();
  const { data: stats, isLoading } = useGetDashboardStats(eventDate);
  const exportReport = useExportAttendanceReport();

  const handleExport = async () => {
    try {
      const records = await exportReport.mutateAsync();
      exportAttendanceCSV(records);
    } catch {
      // silent
    }
  };

  const pct = stats ? Math.round(stats.attendancePercentage) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-primary">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">{formatDateForDisplay(eventDate)}</p>
        </div>
        <Button onClick={handleExport} disabled={exportReport.isPending} size="sm">
          {exportReport.isPending ? (
            <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
          ) : (
            <Download className="w-4 h-4 mr-1.5" />
          )}
          Export CSV
        </Button>
      </div>

      {/* Stats Cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              title="Total Students"
              value={String(stats?.totalStudents ?? 0)}
              icon={<Users className="w-5 h-5" />}
              color="text-primary"
              bg="bg-primary/10"
            />
            <StatCard
              title="Present"
              value={String(stats?.totalPresent ?? 0)}
              icon={<UserCheck className="w-5 h-5" />}
              color="text-success"
              bg="bg-success/10"
            />
            <StatCard
              title="Absent"
              value={String(stats?.totalAbsent ?? 0)}
              icon={<UserX className="w-5 h-5" />}
              color="text-destructive"
              bg="bg-destructive/10"
            />
            <StatCard
              title="Parents Registered"
              value={String(stats?.totalParentsRegistered ?? 0)}
              icon={<Heart className="w-5 h-5" />}
              color="text-secondary"
              bg="bg-secondary/10"
            />
          </div>

          {/* Attendance Progress */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Percent className="w-4 h-4 text-primary" />
                Attendance Rate
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  {String(stats?.totalPresent ?? 0)} of {String(stats?.totalStudents ?? 0)} students present
                </span>
                <span className="font-bold text-primary text-lg">{pct}%</span>
              </div>
              <Progress value={pct} className="h-3" />
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
}

function StatCard({ title, value, icon, color, bg }: StatCardProps) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-4">
        <div className={`inline-flex p-2 rounded-lg ${bg} ${color} mb-3`}>{icon}</div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{title}</p>
      </CardContent>
    </Card>
  );
}
