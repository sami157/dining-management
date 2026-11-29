'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useRole from '../hooks/useRole';
import Loading from './Loading';
import { isAdminRole } from '../utils/roles';

const AdminRoute = ({ children }) => {
  const { role, roleLoading } = useRole();
  const router = useRouter();

  useEffect(() => {
    if (!roleLoading && !isAdminRole(role)) router.replace('/user-dashboard');
  }, [role, roleLoading, router]);

  if (roleLoading) {
    return <Loading />;
  }

  if (!isAdminRole(role)) {
    return <Loading />;
  }

  return children;
};

export default AdminRoute;
