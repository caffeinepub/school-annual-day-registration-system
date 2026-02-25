import React from 'react';
import {
  createRouter,
  createRoute,
  createRootRoute,
  RouterProvider,
  Outlet,
  redirect,
} from '@tanstack/react-router';
import { useAuth } from './hooks/useAuth';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import AttendanceMarkingPage from './pages/AttendanceMarkingPage';
import StudentDatabasePage from './pages/StudentDatabasePage';
import DashboardPage from './pages/DashboardPage';
import ReportsPage from './pages/ReportsPage';
import NotFoundPage from './pages/NotFoundPage';

// Root route
const rootRoute = createRootRoute({
  component: () => <Outlet />,
  notFoundComponent: NotFoundPage,
});

// Login route
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
});

// Authenticated layout route
const authenticatedRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'authenticated',
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    window.location.href = '/login';
    return null;
  }
  return <Layout />;
}

// Index redirect
const indexRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/',
  component: () => {
    window.location.href = '/attendance';
    return null;
  },
});

// Attendance route
const attendanceRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/attendance',
  component: AttendanceMarkingPage,
});

// Admin-only routes
function AdminGuard({ children }: { children: React.ReactNode }) {
  const { isAdmin, isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    window.location.href = '/login';
    return null;
  }
  if (!isAdmin) {
    window.location.href = '/attendance';
    return null;
  }
  return <>{children}</>;
}

const studentsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/students',
  component: () => (
    <AdminGuard>
      <StudentDatabasePage />
    </AdminGuard>
  ),
});

const dashboardRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/dashboard',
  component: () => (
    <AdminGuard>
      <DashboardPage />
    </AdminGuard>
  ),
});

const reportsRoute = createRoute({
  getParentRoute: () => authenticatedRoute,
  path: '/reports',
  component: () => (
    <AdminGuard>
      <ReportsPage />
    </AdminGuard>
  ),
});

const routeTree = rootRoute.addChildren([
  loginRoute,
  authenticatedRoute.addChildren([
    indexRoute,
    attendanceRoute,
    studentsRoute,
    dashboardRoute,
    reportsRoute,
  ]),
]);

const router = createRouter({ routeTree });

export default function App() {
  return <RouterProvider router={router} />;
}
