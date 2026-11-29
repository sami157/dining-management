'use client';

import PrivateRoute from '@/components/PrivateRoute';
import UserDashboardLayout from '@/layouts/UserDashboardLayout';

export default function Layout({ children }) {
  return (
    <PrivateRoute>
      <UserDashboardLayout>{children}</UserDashboardLayout>
    </PrivateRoute>
  );
}
