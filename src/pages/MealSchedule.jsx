import React, { useMemo, useState } from 'react';
import useAxiosSecure from '../hooks/useAxiosSecure';
import { useQueries, useQuery } from '@tanstack/react-query';
import { format, addDays, startOfWeek, endOfWeek } from 'date-fns';
import MealCard from '../components/MealCard';
import toast from 'react-hot-toast';
import Loading from '../components/Loading';
import { ChevronLeft, ChevronRight, Calendar, PlusCircle } from 'lucide-react'; // Optional: icon library

const getScheduleMonth = (scheduleDate) => {
    const date = new Date(scheduleDate);
    return Number.isNaN(date.getTime()) ? null : date.toISOString().slice(0, 7);
};

const MealSchedule = () => {
    const axiosSecure = useAxiosSecure();
    const [currentWeekStart, setCurrentWeekStart] = useState(startOfWeek(new Date(), { weekStartsOn: 0 }));
    const weekEnd = endOfWeek(currentWeekStart, { weekStartsOn: 0 });

    const { data: schedules, isLoading, refetch } = useQuery({
        queryKey: ['schedules', currentWeekStart],
        queryFn: async () => {
            const response = await axiosSecure.get(`/managers/schedules?startDate=${format(currentWeekStart, 'yyyy-MM-dd')}&endDate=${format(weekEnd, 'yyyy-MM-dd')}`);
            return response.data.schedules;
        },
    });

    const scheduleMonths = useMemo(() => (
        Array.from(new Set(
            (schedules || [])
                .map(schedule => getScheduleMonth(schedule.date))
                .filter(Boolean)
        ))
    ), [schedules]);

    const monthFinalizationQueries = useQueries({
        queries: scheduleMonths.map(month => ({
            queryKey: ['scheduleMonthFinalization', month],
            queryFn: async () => {
                try {
                    const response = await axiosSecure.get(`/finance/finalization/${month}`);
                    return response.data.finalization ?? null;
                } catch (error) {
                    if (error?.response?.status === 404) return null;
                    throw error;
                }
            },
            retry: (failureCount, error) =>
                error?.response?.status !== 404 && failureCount < 3
        }))
    });

    const finalizationByMonth = new Map(
        scheduleMonths.map((month, index) => [month, monthFinalizationQueries[index]?.data ?? null])
    );

    const {
        data: registrations,
        isLoading: registrationsLoading,
        isError: registrationsError,
        refetch: refetchRegistrations
    } = useQuery({
        queryKey: ['weekRegistrations', currentWeekStart],
        queryFn: async () => {
            const response = await axiosSecure.get(`/managers/registrations?startDate=${format(currentWeekStart, 'yyyy-MM-dd')}&endDate=${format(weekEnd, 'yyyy-MM-dd')}`);
            return response.data.registrations;
        },
    });

    const registrationCounts = useMemo(() => {
        return (registrations || []).reduce((counts, registration) => {
            const dateKey = format(new Date(registration.date), 'yyyy-MM-dd');
            const key = `${dateKey}:${registration.mealType}`;
            const mealCount = registration.numberOfMeals === undefined || registration.numberOfMeals === null
                ? 1
                : Number(registration.numberOfMeals);

            counts[key] = (counts[key] || 0) + (Number.isFinite(mealCount) ? mealCount : 1);
            return counts;
        }, {});
    }, [registrations]);

    const refetchScheduleData = async () => {
        await Promise.all([refetch(), refetchRegistrations()]);
    };

    const handlePreviousWeek = () => setCurrentWeekStart(prev => addDays(prev, -7));
    const handleNextWeek = () => setCurrentWeekStart(prev => addDays(prev, 7));
    
    const handleGenerateWeek = async () => {
        toast.promise(
            async () => {
                await axiosSecure.post('/managers/schedules/generate', {
                    startDate: format(currentWeekStart, 'yyyy-MM-dd'),
                    endDate: format(weekEnd, 'yyyy-MM-dd')
                });
                await refetchScheduleData();
            },
            {
                loading: 'Generating schedules...',
                success: 'Schedule ready!',
                error: 'Failed to generate.',
            }
        )
    }

    const handleUpdateSchedule = async (scheduleId, updateData) => {
        return toast.promise(
            async () => {
                await axiosSecure.put(`/managers/schedules/${scheduleId}`, updateData);
                await refetchScheduleData();
            },
            {
                loading: 'Updating...',
                success: 'Updated Successfully',
                error: 'Update failed.',
            }
        )
    };
    const handleDeleteSchedule = async (scheduleId) => {
        toast.promise(
            async () => {
                await axiosSecure.delete(`/managers/schedules/${scheduleId}`);
                await refetchScheduleData();
            },
            {
                loading: 'Deleting...',
                success: 'Deleted Successfully',
                error: 'Operation failed',
            }
        )
    };

    return (
        <div className='max-w-6xl mx-auto w-[98vw] md:w-full p-4 md:p-6 lg:p-8 transition-all duration-300'>
            
            {/* Header Section */}
            <header className='flex flex-col gap-6 mb-8'>
                <div className='flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4'>
                    <div>
                        <h1 className='text-2xl font-bold tracking-tight text-base-content'>Meal Schedule</h1>
                        <p className='text-sm text-base-content/60'>Manage and review weekly meal plans</p>
                    </div>
                    
                    <button 
                        onClick={handleGenerateWeek} 
                        className='btn btn-primary btn-md shadow-sm normal-case'
                    >
                        <PlusCircle size={18} className="mr-2" />
                        Generate Week
                    </button>
                </div>

                {/* Navigation Card */}
                <div className='rounded-2xl p-2 max-w-100 mx-auto gap-4 flex items-center justify-center'>
                    <button onClick={handlePreviousWeek} className='btn btn-ghost btn-circle sm:btn-md'>
                        <ChevronLeft size={20} />
                    </button>
                    
                    <div className='flex items-center gap-2 px-2'>
                        <Calendar size={16} className="text-primary hidden xs:block" />
                        <span className='font-medium text-sm md:text-base whitespace-nowrap'>
                            {format(currentWeekStart, 'MMM dd')} — {format(weekEnd, 'MMM dd, yyyy')}
                        </span>
                    </div>

                    <button onClick={handleNextWeek} className='btn btn-ghost btn-circle sm:btn-md'>
                        <ChevronRight size={20} />
                    </button>
                </div>
            </header>

            {/* Content Area */}
            <main className='relative min-h-100'>
                {isLoading ? (
                    <div className='absolute inset-0 flex items-center justify-center bg-base-100/50 z-10 rounded-xl'>
                        <Loading />
                    </div>
                ) : schedules && schedules.length > 0 ? (
                    <div className='grid grid-cols-1 md:grid-cols-3 gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500'>
                        {schedules.map((schedule, index) => (
                            <div key={schedule._id || index} className="group h-full">
                                <MealCard
                                    schedule={schedule}
                                    isMonthFinalized={Boolean(finalizationByMonth.get(getScheduleMonth(schedule.date)))}
                                    onUpdate={handleUpdateSchedule}
                                    onDelete={handleDeleteSchedule}
                                    registrationCounts={registrationCounts}
                                    registrationsLoading={registrationsLoading}
                                    registrationsError={registrationsError}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className='flex flex-col items-center justify-center py-20 border-2 border-dashed border-base-300 rounded-3xl'>
                        <div className='bg-base-200 p-4 rounded-full mb-4'>
                            <Calendar size={32} className="opacity-20" />
                        </div>
                        <p className='text-base-content/50 font-medium'>No schedules found for this period</p>
                    </div>
                )}
            </main>
        </div>
    );
};

export default MealSchedule;
