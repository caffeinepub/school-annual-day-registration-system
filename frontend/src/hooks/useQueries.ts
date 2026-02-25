import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import { Student, Attendance, ParentRegistration, DashboardStats, Variant_present_absent } from '../backend';

export function useGetAllStudents() {
  const { actor, isFetching } = useActor();
  return useQuery<Student[]>({
    queryKey: ['students'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllStudents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSearchStudents(_class: string | null, section: string | null) {
  const { actor, isFetching } = useActor();
  return useQuery<Student[]>({
    queryKey: ['students', 'search', _class, section],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchStudents(_class, section);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAttendanceByDate(eventDate: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Attendance[]>({
    queryKey: ['attendance', eventDate],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAttendanceByDate(eventDate);
    },
    enabled: !!actor && !isFetching && !!eventDate,
  });
}

export function useGetAttendance(studentId: string, eventDate: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Attendance | null>({
    queryKey: ['attendance', studentId, eventDate],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getAttendance(studentId, eventDate);
    },
    enabled: !!actor && !isFetching && !!studentId && !!eventDate,
  });
}

export function useMarkAttendance() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      studentId,
      status,
      eventDate,
    }: {
      studentId: string;
      status: Variant_present_absent;
      eventDate: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.markAttendance(studentId, status, eventDate);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['attendance'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useGetParentRegistration(studentId: string, eventDate: string) {
  const { actor, isFetching } = useActor();
  return useQuery<ParentRegistration | null>({
    queryKey: ['parentReg', studentId, eventDate],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getParentRegistration(studentId, eventDate);
    },
    enabled: !!actor && !isFetching && !!studentId && !!eventDate,
  });
}

export function useRegisterParent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      reg,
      eventDate,
    }: {
      reg: ParentRegistration;
      eventDate: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.registerParent(reg, eventDate);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['parentReg'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useGetDashboardStats(eventDate: string) {
  const { actor, isFetching } = useActor();
  return useQuery<DashboardStats>({
    queryKey: ['dashboard', eventDate],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getDashboardStats(eventDate);
    },
    enabled: !!actor && !isFetching && !!eventDate,
  });
}

export function useExportAttendanceReport() {
  const { actor } = useActor();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.exportAttendanceReport();
    },
  });
}

export function useBulkImportStudents() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (newStudents: Student[]) => {
      if (!actor) throw new Error('Actor not available');
      return actor.bulkImportStudents(newStudents);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useAddStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (student: Student) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addStudent(student);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

export function useDeleteStudent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (studentId: string) => {
      if (!actor) throw new Error('Actor not available');
      return actor.deleteStudent(studentId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}
