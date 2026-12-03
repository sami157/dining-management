import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import React, { useState, useMemo } from 'react'
import useAxiosSecure from '../hooks/useAxiosSecure';
import { useQuery } from '@tanstack/react-query';
import useAuth from '../hooks/useAuth';
import { addDays, format, set, isSameDay } from 'date-fns';
import { UserSearch, ArrowRightLeft, Utensils } from 'lucide-react';
import GeneralInfo from './GeneralInfo';
import { getMealShortLabel } from '../utils/mealTypes';
import { isAdminRole } from '../utils/roles';
import CountUp from 'react-countup';
import { motion } from 'motion/react';

const MotionTbody = motion.tbody;
const MotionTr = motion.tr;

const mealSheetListVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.05,
        },
    },
};

const mealSheetRowVariants = {
    hidden: {
        opacity: 0,
        y: 10,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.25,
            ease: 'easeOut',
        },
    },
};

export const MealSheet = () => {
    const axiosSecure = useAxiosSecure()
    const { loading } = useAuth()
    const [searchTerm, setSearchTerm] = useState('');
    const getInitialDay = () => {
        const now = new Date();
        const threshold = set(now, {
            hours: 22,
            minutes: 30,
            seconds: 0,
            milliseconds: 0,
        });

        return now >= threshold ? addDays(now, 1) : now;
    };
    const [day, setDay] = useState(getInitialDay);
    const todayStr = format(day, 'yyyy-MM-dd');
    const isTomorrow = isSameDay(day, addDays(new Date(), 1));


    // 1. Fetch all users
    const { data: usersData, isLoading: usersLoading } = useQuery({
        queryKey: ['allUsers'],
        enabled: !loading,
        queryFn: async () => {
            const response = await axiosSecure.get('/users');
            return response.data.users;
        },
    });

    const managers = usersData?.filter(user => isAdminRole(user.role) && user.name !== 'Kawsar Molla' && user.name !== 'Tanzir Ahmed Sami') || [];

    // 2. Fetch today's registrations
    const { data: registrationsData, isLoading: registrationsLoading } = useQuery({
        queryKey: ['todayRegistrations', todayStr],
        enabled: !loading,
        queryFn: async () => {
            const response = await axiosSecure.get(`/managers/registrations?startDate=${todayStr}&endDate=${todayStr}`);
            return response.data.registrations;
        },
    });

    const handleTomorrowToggle = () => {
        if (isTomorrow) {
            setDay(new Date());
        } else {
            setDay(addDays(new Date(), 1));
        }
    };


    // 3. Calculate Totals for the Brackets
    const mealTotals = useMemo(() => {
        if (!registrationsData) return { morning: 0, evening: 0, night: 0 };
        return registrationsData.reduce((acc, reg) => {
            const qty = reg.numberOfMeals || 1;
            if (reg.mealType === 'morning') acc.morning += qty;
            if (reg.mealType === 'evening') acc.evening += qty;
            if (reg.mealType === 'night') acc.night += qty;
            return acc;
        }, { morning: 0, evening: 0, night: 0 });
    }, [registrationsData]);

    // 4. Filtering Logic
    const filteredUsers = usersData?.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.room?.toString().includes(searchTerm)
    );

    const getRegistration = (userId, mealType) => {
        if (!registrationsData) return null;
        return registrationsData.find(
            reg => (reg.userId?._id?.toString() || reg.userId?.toString()) === userId?.toString() && reg?.mealType === mealType
        );
    };

    const SkeletonRow = () => {
        return (
            <TableBody className='text-sm animate-pulse text-muted-foreground/40'>
                <TableRow className='h-15 group'>
                    <TableCell>
                        <span className='h-12 py-2 px-6 bg-muted/40 rounded-lg animate-pulse'></span>
                    </TableCell>
                    <TableCell>
                        <span className='h-12 py-2 px-12 lg:px-20 text-left bg-muted/40 rounded-lg animate-pulse'></span>
                    </TableCell>
                    <TableCell className='w-full h-15 flex gap-5 justify-center py-1 items-center'>
                        <MealBox />
                        <MealBox />
                        <MealBox />
                    </TableCell>
                </TableRow>
            </TableBody>
        )
    }

    // 5. Refined Meal indicator Component
    const MealBox = ({ userId, mealType }) => {
        const reg = getRegistration(userId, mealType);
        return (
            <div
                className={`w-7 h-7 rounded-md transition-all duration-500 border flex items-center justify-center font-bold text-lg ${reg
                    ? 'bg-primary border-primary text-white'
                    : 'bg-muted/50 border-border text-transparent'
                    } ${registrationsLoading && 'animate-wiggle border border-dashed border-primary bg-background'
                    }`}
                title={mealType}
            >
                {reg && (reg.numberOfMeals > 1 ? `${reg.numberOfMeals}` : null)}
            </div>
        );
    };

    return (
        <div className='flex w-[99vw] md:w-120 flex-col rounded-lg p-2 md:p-6 transition-all duration-300'>
            <div>
                {/* Header */}
                <div className='p-2 flex flex-col justify-center gap-6'>
                    <div className='flex justify-between items-center'>
                        <div className='flex gap-2 items-center'>
                            <Utensils className="text-primary" size={40} />
                            <div className='text-2xl sm:text-3xl min-w-60 font-black flex flex-col uppercase tracking-tight'>
                                Daily Meal Sheet
                                <p className='text-xs text-foreground/40 font-black uppercase transition-all tracking-tight'>
                                    {format(day, 'EEEE, MMMM dd, yyyy')}
                                </p>
                            </div>
                        </div>
                        <ArrowRightLeft onClick={handleTomorrowToggle} className='text-primary hover:scale-105 cursor-pointer px-2 py-1 bg-muted/50 rounded-lg' size={40} />
                    </div>

                    {/* Search Input */}
                    <div className='w-full'>
                        <input
                            type="text"
                            placeholder="Search by Name/Room.."
                            className='w-full bg-muted/70 border-border tracking-tight h-10 text-sm'
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                {/* Table and Footer */}
                <div className='space-y-2'>
                    <div className='h-95 overflow-y-auto overflow-x-hidden scrollbar-thin w-fit md:h-screen scroll-fade meal-sheet-scrollbar'>
                        <Table>
                            <TableHeader className='rounded top-0'>
                                <TableRow className='text-foreground/70'>
                                    <TableHead className='font-black uppercase'>Room</TableHead>
                                    <TableHead className='font-black uppercase'>Member</TableHead>
                                    <TableHead className='py-2'>
                                        <div className='flex gap-7 items-center justify-center'>
                                            {/* Breakfast Column Header */}
                                            <div className="flex flex-col font-black justify-center items-center">
                                                <span>{getMealShortLabel('morning')}</span>
                                                {
                                                    registrationsLoading || usersLoading ? (
                                                        <span className="h-6 w-6 bg-muted/40 rounded-md p-1 animate-wiggle"></span>
                                                    ) : (
                                                        <span className="font-bold text-lg rounded-md">
                                                            <CountUp
                                                                delay={0.5}
                                                                duration={2}
                                                                end={mealTotals?.morning}
                                                            />
                                                        </span>
                                                    )
                                                }
                                            </div>
                                            {/* Lunch Column Header */}
                                            <div className="flex flex-col font-black justify-center items-center">
                                                <span>{getMealShortLabel('evening')}</span>
                                                {
                                                    registrationsLoading || usersLoading ? (
                                                        <span className="h-6 w-6 bg-muted/40 rounded-md p-1 animate-wiggle"></span>
                                                    ) : (
                                                        <span className="font-bold text-lg rounded-md">
                                                            <CountUp
                                                                delay={0.2}
                                                                duration={2}
                                                                end={mealTotals?.evening}
                                                            />
                                                        </span>
                                                    )
                                                }
                                            </div>
                                            {/* Dinner Column Header */}
                                            <div className="flex flex-col font-black justify-center items-center">
                                                <span>{getMealShortLabel('night')}</span>
                                                {
                                                    registrationsLoading || usersLoading ? (
                                                        <span className="h-6 w-6 bg-muted/40 rounded-md p-1 animate-wiggle"></span>
                                                    ) : (
                                                        <span className="font-bold text-lg rounded-md">
                                                            <CountUp
                                                                delay={0}
                                                                duration={2}
                                                                end={mealTotals?.night}
                                                            />
                                                        </span>
                                                    )
                                                }
                                            </div>
                                        </div>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            {
                                // Loading skeleton for user list
                                usersLoading ? (
                                    <>
                                        <SkeletonRow />
                                        <SkeletonRow />
                                        <SkeletonRow />
                                        <SkeletonRow />
                                        <SkeletonRow />
                                        <SkeletonRow />
                                        <SkeletonRow />
                                        <SkeletonRow />
                                        <SkeletonRow />
                                        <SkeletonRow />
                                    </>
                                ) : (
                                    <MotionTbody
                                        key={todayStr}
                                        className='text-sm'
                                        variants={mealSheetListVariants}
                                        initial='hidden'
                                        animate='visible'
                                    >
                                        {
                                            filteredUsers?.length > 0 ? (
                                                filteredUsers.map(user => (
                                                    <MotionTr
                                                        key={user._id}
                                                        className='group'
                                                        variants={mealSheetRowVariants}
                                                    >
                                                        <TableCell className='text-center'>
                                                            <span className='rounded text-xs tracking-tighter text-center'>
                                                                {
                                                                    `${user.building.slice(0, 1).toUpperCase()}-${user.room}`
                                                                }
                                                            </span>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className='tracking-tight text-foreground/80 transition-colors'>
                                                                {user.name}
                                                            </div>
                                                        </TableCell>
                                                        <TableCell>
                                                            <div className='flex gap-4 justify-center py-1'>
                                                                <MealBox userId={user._id} mealType='morning' />
                                                                <MealBox userId={user._id} mealType='evening' />
                                                                <MealBox userId={user._id} mealType='night' />
                                                            </div>
                                                        </TableCell>
                                                    </MotionTr>
                                                ))
                                            ) : (
                                                <TableRow>
                                                    <TableCell colSpan="3" className='text-center py-20'>
                                                        <div className='flex flex-col items-center opacity-10'>
                                                            <UserSearch size={64} />
                                                            <p className='mt-2 font-black uppercase tracking-[0.2em]'>No results</p>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            )}
                                    </MotionTbody>
                                )
                            }
                        </Table>
                    </div>
                    <div className='px-2 py-2 mx-3 flex justify-between items-center bg-muted/70 border border-border rounded-lg'>
                        <div className='flex gap-8'>
                            <div className='flex items-center gap-1.5 text-xs font-black uppercase'>
                                <div className='w-2 h-2 rounded-full bg-primary'></div><span className='opacity-50'>Registered</span>
                            </div>
                            <div className='flex items-center gap-1.5 text-xs font-black uppercase'>
                                <div className='w-2 h-2 rounded-full bg-background'></div><span className='opacity-50'>Off</span>
                            </div>
                        </div>
                        <span className='text-sm font-semibold opacity-40 uppercase tracking-widest'>
                            <span className='font-black text-lg'>{filteredUsers?.length || 0}</span> Members
                        </span>
                    </div>
                    <GeneralInfo managerList={managers} isLoading={usersLoading} />
                </div>
            </div>
        </div>
    )
}
