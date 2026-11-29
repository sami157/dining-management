'use client';

import AdminRoute from '@/components/AdminRoute';
import PrivateRoute from '@/components/PrivateRoute';
import AdminDashboardLayout from '@/layouts/AdminDashboardLayout';

export default function Layout({ children }) {
  return (
    <PrivateRoute>
      <AdminRoute>
        <AdminDashboardLayout>{children}</AdminDashboardLayout>
      </AdminRoute>
    </PrivateRoute>
  );
}
