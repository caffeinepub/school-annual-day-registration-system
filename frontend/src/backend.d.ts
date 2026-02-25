import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ParentRegistration {
    studentId: string;
    relationship: string;
    phoneNumber: string;
    numberOfGuests: bigint;
    parentName: string;
}
export type Time = bigint;
export interface Attendance {
    status: Variant_present_absent;
    studentId: string;
    checkInTimestamp: Time;
    eventDate: string;
}
export interface DashboardStats {
    totalAbsent: bigint;
    totalStudents: bigint;
    totalParentsRegistered: bigint;
    attendancePercentage: number;
    totalPresent: bigint;
}
export interface UserProfile {
    name: string;
    role: string;
}
export interface Student {
    studentId: string;
    _class: string;
    fullName: string;
    section: string;
    rollNumber: bigint;
    contactNumber: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_present_absent {
    present = "present",
    absent = "absent"
}
export interface backendInterface {
    addStudent(student: Student): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bulkImportStudents(newStudents: Array<Student>): Promise<void>;
    deleteAttendance(studentId: string, eventDate: string): Promise<void>;
    deleteParentRegistration(studentId: string, eventDate: string): Promise<void>;
    deleteStudent(studentId: string): Promise<void>;
    exportAttendanceReport(): Promise<Array<Attendance>>;
    getAllStudents(): Promise<Array<Student>>;
    getAttendance(studentId: string, eventDate: string): Promise<Attendance | null>;
    getAttendanceByDate(eventDate: string): Promise<Array<Attendance>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDashboardStats(eventDate: string): Promise<DashboardStats>;
    getParentRegistration(studentId: string, eventDate: string): Promise<ParentRegistration | null>;
    getParentRegistrationsByDate(eventDate: string): Promise<Array<ParentRegistration>>;
    getStudent(studentId: string): Promise<Student | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    markAttendance(studentId: string, status: Variant_present_absent, eventDate: string): Promise<void>;
    registerParent(reg: ParentRegistration, eventDate: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    searchStudents(_class: string | null, section: string | null): Promise<Array<Student>>;
    updateStudent(student: Student): Promise<void>;
}
