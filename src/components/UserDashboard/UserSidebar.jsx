import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Activity, ChevronRight, ClipboardList, TrendingUp, UserRound, MessageSquareText } from 'lucide-react';

const navItems = [
    { to: '/user-dashboard/meal-sheet', label: 'Meal Sheet', icon: ClipboardList },
    { to: '/user-dashboard/financial-information', label: 'Finance', icon: TrendingUp },
    { to: '/user-dashboard/profile', label: 'Profile', icon: UserRound },
    { to: '/user-dashboard/comments', label: 'Comments', icon: MessageSquareText },
    { to: '/user-dashboard/activity-log', label: 'Activity Log', icon: Activity },
];

const UserSidebar = ({ onNavigate }) => {
    const pathname = usePathname();
    const currentPath = pathname?.replace(/\/+$/, '') || '/';
    return (
        <aside className="h-full flex flex-col bg-card border-r border-border p-4 w-full rounded-lg md:min-h-screen">
            <div className="flex items-center gap-3 px-2 mb-8">
                <div className="p-2 rounded-xl text-primary">
                    <ClipboardList size={24} />
                </div>
                <div className="flex flex-col">
                    <span className="font-black tracking-tighter text-xl leading-none uppercase">User</span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-40">Dashboard</span>
                </div>
            </div>

            <nav className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-2">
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
                                <div className="flex items-center gap-3 min-w-0">
                                    <item.icon size={20} strokeWidth={currentPath === item.to ? 2.5 : 2} />
                                    <span className={`text-xs font-black uppercase tracking-widest truncate ${currentPath === item.to ? 'opacity-100' : 'opacity-70'}`}>
                                        {item.label}
                                    </span>
                                </div>
                                <ChevronRight
                                    size={14}
                                    className={`hidden lg:block transition-transform duration-300 ${currentPath === item.to ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0 group-hover:opacity-40'}`}
                                />
                            </>
                    </Link>
                ))}
            </nav>
        </aside>
    );
};

export default UserSidebar;
