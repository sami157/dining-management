'use client';

import Sidebar from '../components/Sidebar'

const AdminDashboardLayout = ({ children }) => {
  return (
    <div className='min-h-screen'>
      <div className='flex flex-col md:flex-row gap-4'>
        <div className='hidden md:block p-2 min-w-50'>
          <Sidebar />
        </div>
        <div className='lg:w-11/12 mx-auto'>
          {children}
        </div>
      </div>
    </div>
  )
}

export default AdminDashboardLayout
