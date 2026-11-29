'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useAuth from '../hooks/useAuth';
import Loading from './Loading';

const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!loading && !user) router.replace('/login');
    }, [loading, router, user]);

    if (loading) {
        return <Loading/>;
    }

    return user ? children : <Loading />;
}

export default PrivateRoute;
