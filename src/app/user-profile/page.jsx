'use client';

import PrivateRoute from '@/components/PrivateRoute';
import { UserProfile } from '@/screens/UserProfile';

export default function Page() {
  return (
    <PrivateRoute>
      <UserProfile />
    </PrivateRoute>
  );
}
