import { usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  CalendarDays,
  Users2,
  Landmark,
  History,
  Activity,
  LayoutDashboard,
  ChevronRight
} from 'lucide-react'

const Sidebar = ({ onNavigate }) => {
  const pathname = usePathname();
  const currentPath = pathname?.replace(/\/+$/, '') || '/';
  const navItems = [
    { to: '/admin-dashboard/meal-schedule', label: 'Meal Schedule', icon: CalendarDays },
    { to: '/admin-dashboard/member-management', label: 'Members', icon: Users2 },
    { to: '/admin-dashboard/fund-management', label: 'Funds', icon: Landmark },
    { to: '/admin-dashboard/history', label: 'Previous Data', icon: History },
    { to: '/admin-dashboard/activity-log', label: 'Activity Logs', icon: Activity },
  ]

  return (
    <div className='h-full flex flex-col bg-card border-r border-border p-4 w-full rounded-lg md:min-h-screen'>
      {/* Brand/Logo Section */}
      <div className='flex items-center gap-3 px-2 mb-10'>
        <div className='p-2 rounded-xl'>
          <LayoutDashboard size={24} className='text-primary' />
        </div>
        <div className='flex flex-col'>
          <span className='font-black tracking-tighter text-xl leading-none uppercase'>Admin</span>
          <span className='text-[10px] font-bold uppercase tracking-[0.2em] opacity-40'>Management</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className='grid gap-2 md:grid-cols-1'>
        {navItems.map((item) => (
          <Link
            key={item.to}
            href={item.to}
            onClick={onNavigate}
            aria-current={currentPath === item.to ? 'page' : undefined}
            className={`
        group flex items-center justify-between px-4 py-4 rounded-xl transition-all duration-300
        ${currentPath === item.to
                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]'
                : 'hover:bg-muted text-foreground/60 hover:text-foreground'}
      `}
          >
              <>
                <div className='flex items-center gap-3'>
                  <item.icon size={20} strokeWidth={currentPath === item.to ? 2.5 : 2} />
                  <span className={`text-xs font-black uppercase tracking-widest ${currentPath === item.to ? 'opacity-100' : 'opacity-70'}`}>
                    {item.label}
                  </span>
                </div>

                <ChevronRight
                  size={14}
                  className={`transition-transform duration-300 ${currentPath === item.to ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0 group-hover:opacity-40'}`}
                />
              </>
          </Link>
        ))}
      </nav>
    </div>
  )
}

export default Sidebar
