'use client';

import UserSidebar from '../components/UserDashboard/UserSidebar';

const UserDashboardLayout = ({ children }) => {
    return (
        <div className="min-h-screen">
            <div className="flex flex-col md:flex-row gap-4">
                <div className="hidden md:block p-2 md:min-w-64">
                <UserSidebar />
                </div>
                <main className="w-full lg:w-11/12 mx-auto">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default UserDashboardLayout;
