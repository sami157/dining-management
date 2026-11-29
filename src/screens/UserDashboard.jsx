import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format, addMonths, subMonths, lastDayOfMonth, startOfMonth, eachDayOfInterval } from 'date-fns';
import useAxiosSecure from '../hooks/useAxiosSecure';
import toast from 'react-hot-toast';
import useAuth from '../hooks/useAuth';
import { ChevronLeft, ChevronRight, Utensils, Wallet, Plus, Minus, PenLine, BanknoteArrowUp, HandCoins, Info, ShieldBan } from 'lucide-react';
import { getMealLabel, getMealShortLabel } from '../utils/mealTypes';
import { buildMealRegistrationPayload } from '../utils/mealRegistration';
import CountUp from 'react-countup';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';


const getToday = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
};

const StatItem = ({ label, value, colorClass, isLoading, symbol = "৳" }) => (
    <div className={`flex items-center justify-between gap-4 p-3 rounded-xl transition-all ${colorClass} ${isLoading ? 'animate-pulse opacity-70' : ''}`}>
        <span className="text-[10px] uppercase tracking-widest font-bold opacity-80">
            {label}
        </span>
        <div className="text-right">
            {isLoading ? (
                <p className="animate-pulse bg-muted opacity-50 text-lg font-black leading-none">
                    Loading
                </p>
            ) : (
                <p className="text-lg font-black leading-none">
                    {label !== 'Total Meals' ? `${symbol}${value.toLocaleString(undefined, { minimumFractionDigits: value % 1 !== 0 ? 2 : 0 })}` : value}
                </p>
            )}
        </div>
    </div>
);

const UserDashboard = ({ showFinancialStats = true }) => {
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();
    const { user, loading } = useAuth()
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const firstDate = startOfMonth(currentMonth);
    const lastDate = lastDayOfMonth(currentMonth);
    const [selectedDate, setSelectedDate] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [requested, setRequested] = useState(false);
    const [optimisticMealDefault, setOptimisticMealDefault] = useState(null);

    const dateArray = eachDayOfInterval({
        start: firstDate,
        end: lastDate
    });

    const [editingDate, setEditingDate] = useState(null);

    const today = getToday();
    const monthString = format(currentMonth, 'yyyy-MM');

    // Queries
    const { data: finalizationData, isLoading: finalizationLoading } = useQuery({
        queryKey: ['myFinalizationData', monthString],
        enabled: !loading,
        retry: false,
        throwOnError: false, // prevent crashing the component
        queryFn: async () => {
            const response = await axiosSecure.get(`/finance/user-finalization?month=${monthString}`);
            return response.data.finalization;
        }
    });

    const { data: depositData, isLoading: depositLoading } = useQuery({
        queryKey: ['userDeposit', monthString],
        retry: false,
        throwOnError: false,
        enabled: !loading,
        queryFn: async () => {
            const response = await axiosSecure.get(`/finance/user-deposit?month=${monthString}`);
            return response.data;
        }
    });

    const { data: userBalanceData, isLoading: userBalanceLoading } = useQuery({
        queryKey: ['userBalance', monthString],
        retry: false,
        throwOnError: false,
        enabled: !loading,
        queryFn: async () => {
            const response = await axiosSecure.get(`/finance/my-balance`);
            return response.data;
        }
    });

    const { data, isLoading: mealLoading, refetch } = useQuery({
        queryKey: ['userMeals', monthString],
        queryFn: async () => {
            const response = await axiosSecure.get(`/users/meals/available?month=${monthString}`);
            return response.data;
        }
    });

    const { data: userData, isLoading: userDataLoading } = useQuery({
        queryKey: ['userData', user?.email],
        queryFn: async () => {
            const response = await axiosSecure.get(`/users/profile`);
            return response.data.user;
        }
    });

    const { data: mealCountData, isLoading: countLoading, refetch: refetchCount } = useQuery({
        queryKey: ['userMealsData', user?.email, monthString],
        queryFn: async () => {
            const response = await axiosSecure.get(`/users/meals/total/${user.email}?month=${monthString}`);
            return response.data;
        }
    });



    const scheduleMap = {};
    data?.schedules?.forEach(schedule => {
        const dateKey = format(new Date(schedule.date), 'yyyy-MM-dd');
        scheduleMap[dateKey] = schedule;
    });

    const getMealStatus = (date, mealType) => {
        const dateKey = format(date, 'yyyy-MM-dd');
        const schedule = scheduleMap[dateKey];
        if (!schedule) return { available: false, registered: false, numberOfMeals: 1 };

        const meal = schedule.meals.find(m => m.mealType === mealType);
        if (!meal) return { available: false, registered: false, numberOfMeals: 1 };

        return {
            available: meal.isAvailable,
            registered: meal.isRegistered,
            menu: meal.menu || '',
            // FIX: canRegister should ONLY depend on the deadline, 
            // not whether it's already registered.
            canRegister: meal.canRegister,
            registrationId: meal.registrationId,
            weight: meal.weight,
            numberOfMeals: meal.numberOfMeals || 1,
            comment: meal.comment || ''
        };
    };

    // Toggle Handlers (For the grid boxes)
    const handleMealClick = async (date, mealType, status, comment = '') => {
        setRequested(true)
        if (!status.available) {
            setRequested(false)
            toast.error('This meal is not available');
            return;
        }

        if (status.registered && status.registrationId) {
            setRequested(true)
            toast.promise(
                async () => {
                    await axiosSecure.delete(`/users/meals/register/cancel/${status.registrationId}`);
                    refetch();
                    refetchCount();
                    setRequested(false)
                },
                {
                    loading: 'Cancelling...',
                    success: 'Cancelled',
                    error: 'Failed to cancel'
                }
            );
            return;
        }

        if (!status.canRegister) {
            setRequested(false)
            toast.error('Deadline has passed');
            return;
        }

        const dateStr = format(date, 'yyyy-MM-dd');
        toast.promise(
            axiosSecure.post('/users/meals/register', buildMealRegistrationPayload({
                date: dateStr,
                mealType,
                numberOfMeals: 1
            }, comment)).then(() => {
                refetch();
                refetchCount();
                setRequested(false)
            }),
            {
                loading: 'Registering...',
                success: 'Registered',
                error: 'Failed to register'
            }
        );
    };

    const updateMealDefault = useMutation({
        mutationFn: async (nextValue) => {
            const response = await axiosSecure.patch('/users/meal-default', {
                mealDefault: nextValue,
            });
            return response.data;
        },
        onSuccess: async (data) => {
            if (data.user?.mealDefault) {
                const registeredCount = data.registeredCount || 0;
                const mealLabel = registeredCount === 1 ? 'meal' : 'meals';
                toast.success(registeredCount
                    ? `Auto-register enabled. Registered ${registeredCount} upcoming ${mealLabel}`
                    : 'Auto-register enabled');
            } else {
                toast(
                    <span>
                        Auto-register <span className='text-destructive font-bold'>disabled</span>
                    </span>,
                    {
                        icon: <ShieldBan className='text-destructive size-5' />,
                    }
                );
            }
            queryClient.setQueryData(['userData', user?.email], data.user);
            queryClient.setQueryData(['userProfile'], data.user);
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ['userMeals'] }),
                queryClient.invalidateQueries({ queryKey: ['userMealsData'] })
            ]);
            setOptimisticMealDefault(null);
        },
        onError: (error) => {
            setOptimisticMealDefault(null);
            toast.error(error?.response?.data?.error || 'Failed to update meal default');
        }
    });

    const handleMealDefaultChange = (event) => {
        const nextValue = event.target.checked;
        setOptimisticMealDefault(nextValue);
        updateMealDefault.mutate(nextValue);
    };

    // Modal Edit Handler (For the + / - buttons)
    const handleUpdateQty = async (registrationId, currentQty, delta) => {
        const newQty = currentQty + delta;
        if (newQty < 1) return;

        toast.promise(
            async () => {
                await axiosSecure.patch(`/users/meals/register/${registrationId}`, {
                    numberOfMeals: newQty
                });
                await refetch();
            },
            {
                loading: 'Updating quantity...',
                success: `Updated to ${newQty}`,
                error: 'Failed to update'
            }
        );
    };

    const dataLoading = depositLoading || countLoading || userDataLoading || mealLoading || finalizationLoading || userBalanceLoading;
    const mealDefault = optimisticMealDefault ?? Boolean(userData?.mealDefault);

    const MealBox = ({ status, date, mealType }) => {
        let bgColor = 'bg-background';
        let cursorClass = 'cursor-not-allowed';

        if (status.registered) {
            bgColor = 'bg-primary/80';
            cursorClass = 'cursor-pointer hover:bg-primary';
        } else if (status.available) {
            bgColor = 'bg-muted';
            cursorClass = status.canRegister ? 'cursor-pointer hover:bg-card' : 'cursor-not-allowed';
        }

        return (
            <button
                disabled={requested}
                className={`w-7 flex items-center justify-center h-7 rounded ${bgColor} ${cursorClass} transition-colors ${mealLoading && 'border border-dotted border-primary animate-wiggle'} duration-250 ease-in-out text-center font-semibold`}
                onClick={() => handleMealClick(date, mealType, status)}
            >
                {status.available && (status.registered && status.numberOfMeals > 1 ? `x${status.numberOfMeals}` : null)}
            </button>
        );
    };

    const showMenu = (date) => { setSelectedDate(date); setShowModal(true); }
    const closeModal = () => { setShowModal(false); setSelectedDate(null); }

    return (
        <div>
            <div className='p-4 flex flex-col items-center'>
                {/* Header / Stats Navigation */}
                <div className="flex flex-col gap-4 mb-4">
                    <div className='flex items-center justify-between border border-border/70 p-2 rounded-lg max-w-md mx-auto w-full'>
                        <Button type="button" variant="ghost" size="icon-sm" aria-label="Previous month" onClick={() => setCurrentMonth(prev => subMonths(prev, 1))}>
                            <ChevronLeft size={20} />
                        </Button>
                        <h2 className='text-sm md:text-base font-bold uppercase px-6'>{format(currentMonth, 'MMMM yyyy')}</h2>
                        <Button type="button" variant="ghost" size="icon-sm" aria-label="Next month" onClick={() => setCurrentMonth(prev => addMonths(prev, 1))}>
                            <ChevronRight size={20} />
                        </Button>
                    </div>

                    {showFinancialStats && (
                        <div className="grid grid-cols-1 md:w-70 mx-auto gap-3 p-3 bg-muted/80 border border-border rounded-2xl shadow-inner">

                            {/* Primary Stats */}
                            <StatItem
                                label="Fixed Deposit"
                                value={userData?.fixedDeposit || 0}
                                colorClass="bg-info/10 text-info"
                                isLoading={dataLoading}
                            />

                            <StatItem
                                label="Mosque"
                                value={userData?.mosqueFee || 0}
                                colorClass="bg-background text-foreground"
                                isLoading={dataLoading}
                            />
                            <StatItem
                                label="Monthly Deposit"
                                value={depositData?.deposit || 0}
                                colorClass={
                                    depositData?.deposit <= 0 ? "bg-destructive/10 text-destructive border border-dashed border-destructive" :
                                        "bg-success/10 text-success"
                                }
                                isLoading={dataLoading}
                            />

                            <StatItem
                                label="Total Meals"
                                value={mealCountData?.totalMeals || 0}
                                colorClass="bg-primary/10 text-primary"
                                isLoading={dataLoading}
                            />


                            {
                                !finalizationData && (
                                    <StatItem
                                        label="Current Balance"
                                        value={userBalanceData?.balance || 0}
                                        colorClass={
                                            userBalanceData?.balance < 0
                                                ? "bg-destructive/10 text-destructive border border-destructive border-dashed"
                                                : "bg-success/10 text-success border border-success border-dashed"
                                        }
                                        isLoading={dataLoading}
                                    />
                                )
                            }


                            {/* Finalization Section */}
                            {finalizationData && (
                                <div className="mt-2 pt-4 border-t border-border space-y-3">
                                    <StatItem
                                        label="Meal Rate"
                                        value={finalizationData?.mealRate || 0}
                                        colorClass="bg-primary/5 text-primary border border-primary border-dashed"
                                        isLoading={dataLoading}
                                    />

                                    <StatItem
                                        label="Meal Cost"
                                        value={finalizationData?.mealCost || 0}
                                        colorClass="bg-destructive/10 text-destructive border border-destructive border-dashed"
                                        isLoading={dataLoading}
                                    />

                                    <StatItem
                                        label="Closing Balance"
                                        value={finalizationData?.newBalance || 0}
                                        colorClass={
                                            finalizationData?.newBalance < 0
                                                ? "bg-destructive/10 text-destructive border border-destructive border-dashed"
                                                : "bg-success/10 text-success border border-success border-dashed"
                                        }
                                        isLoading={dataLoading}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className='grid-cols-1 w-[94vw] md:w-2/5'>
                    <div className='flex flex-col justify-center items-center'>
                        <div className='px-10 py-4 mask-b-from-80% mask-b-to-100%'>
                            <div className={`space-y-4 p-3 bg-muted drop-shadow-2xl ${mealDefault && 'drop-shadow-primary/20'}  mb-4 rounded-lg`}>
                                <div className="flex items-center max-w-70 justify-between gap-4">
                                    <div>
                                        <p className="text-sm font-bold uppercase">Auto Register</p>
                                        <p className="text-xs text-foreground/50">
                                            Get automatically registered for offered meals
                                        </p>
                                    </div>
                                    <label className="relative inline-flex shrink-0 cursor-pointer items-center">
                                        <input
                                            type="checkbox"
                                            role="switch"
                                            aria-label="Automatically register offered meals"
                                            aria-checked={mealDefault}
                                            className="peer sr-only"
                                            checked={mealDefault}
                                            onChange={handleMealDefaultChange}
                                            disabled={userDataLoading || updateMealDefault.isPending}
                                        />
                                        <span aria-hidden="true" className="relative h-6 w-11 rounded-full bg-muted transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-background after:shadow-sm after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-disabled:cursor-not-allowed peer-disabled:opacity-50" />
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div className="overflow-auto h-[60vh] mask-b-from-98% mask-b-to-100%">
            <Table>
                                <TableHeader>
                                    <TableRow className='bg-background'>
                                        <TableHead className='text-center py-3'>Date</TableHead>
                                        <TableHead className='text-center py-3'>
                                            <div className="inline-flex items-center justify-center gap-1 whitespace-nowrap">
                                                <span>Meals</span>
                                                <div className="font-black">
                                                    <CountUp
                                                        className='px-1.5 py-1 bg-primary rounded-md text-primary-foreground'
                                                        end={mealCountData?.totalMeals || 0}
                                                        duration={1}
                                                        decimals={2}
                                                    />
                                                </div>
                                            </div>
                                        </TableHead>
                                        <TableHead className='text-center py-3'>Action</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {dateArray.map((date, index) => {
                                        const dateStr = format(date, 'yyyy-MM-dd');
                                        const isEditing = editingDate === dateStr;

                                        return (
                                            <TableRow key={index} className='transition-colors'>
                                                <TableCell className="py-3">
                                                    <div className='flex gap-4 items-center justify-center'>
                                                        <button
                                                            onClick={() => showMenu(date)}
                                                            className={`text-2xl transition-transform active:scale-90 ${scheduleMap[dateStr] ? 'text-foreground hover:scale-110 cursor-pointer' : 'opacity-20 cursor-not-allowed'}`}
                                                            disabled={!scheduleMap[dateStr]}
                                                        >
                                                            <Info size={20} />
                                                        </button>
                                                        <div className='flex tracking-tighter uppercase flex-col'>
                                                            <span className={`text-sm ${dateStr === format(today, 'yyyy-MM-dd') ? 'font-bold' : 'font-medium'}`}>
                                                                {format(date, 'dd MMM')}
                                                            </span>
                                                            <span className='uppercase tracking-wider opacity-50'>{format(date, 'EEE')}</span>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="py-3">
                                                    <div className='flex justify-center gap-6 items-center'> {/* Increased gap slightly for vertical controls */}
                                                        {['morning', 'evening', 'night'].map(type => {
                                                            const status = getMealStatus(date, type);
                                                            const canEditQty = isEditing && status.registered;

                                                            return (
                                                                <div key={type} className='flex flex-col items-center gap-1.5'>
                                                                    <div className="relative flex flex-col items-center">
                                                                        {/* VERTICAL FLOATING CONTROLS */}
                                                                        {canEditQty && (
                                                                            <>
                                                                                <button
                                                                                    onClick={() => handleUpdateQty(status.registrationId, status.numberOfMeals, 1)}
                                                                                    disabled={!status.available}
                                                                                    className="absolute -top-4 z-10 w-5 h-5 flex items-center justify-center bg-primary text-white rounded-full shadow-md border border-border hover:scale-110 transition-transform disabled:opacity-50"
                                                                                >
                                                                                    <Plus size={10} strokeWidth={4} />
                                                                                </button>

                                                                                <button
                                                                                    onClick={() => handleUpdateQty(status.registrationId, status.numberOfMeals, -1)}
                                                                                    // FIX: Only disable if qty is 1 or meal isn't available
                                                                                    disabled={status.numberOfMeals <= 1 || !status.available}
                                                                                    className="absolute -bottom-4 z-10 w-5 h-5 flex items-center justify-center bg-card border-2 border-primary text-primary rounded-full shadow-md hover:scale-110 transition-transform disabled:opacity-30"
                                                                                >
                                                                                    <Minus size={10} strokeWidth={4} />
                                                                                </button>
                                                                            </>
                                                                        )}

                                                                        {/* ORIGINAL BOX */}
                                                                        <div>
                                                                            <MealBox status={status} date={date} mealType={type}></MealBox>
                                                                        </div>
                                                                    </div>

                                                                    <span className={`text-[9px] font-bold opacity-40 uppercase transition-all ${canEditQty ? 'mt-3' : ''}`}>
                                                                        {getMealShortLabel(type)}
                                                                    </span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {/* EDIT TRIGGER */}
                                                    <div className="ml-2 pl-3 border-l border-border">
                                                        {scheduleMap[dateStr] && (
                                                            <button
                                                                onClick={() => setEditingDate(isEditing ? null : dateStr)}
                                                                className={`w-8 h-8 flex items-center justify-center rounded-full transition-all border-2
                                    ${isEditing
                                                                        ? 'bg-primary border-primary text-white'
                                                                        : 'bg-card border-border text-foreground/30 hover:border-primary hover:text-primary'
                                                                    }`}
                                                            >
                                                                <PenLine size={14} strokeWidth={3} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>

                <Dialog open={showModal} onOpenChange={(open) => !open && closeModal()}>
                    <DialogContent className="max-h-[90vh] w-[min(400px,94vw)] overflow-y-auto border-border bg-card p-0">
                        <DialogHeader className="border-b border-border bg-primary/10 p-6 text-center">
                            <DialogTitle className="flex flex-col gap-1 text-xl font-black text-primary">
                                <span className="text-xs uppercase tracking-[0.2em] opacity-60">Meal Schedule</span>
                                {selectedDate && format(selectedDate, 'EEEE, dd MMMM yyyy')}
                            </DialogTitle>
                            <DialogDescription className="sr-only">Meal availability and registration details for this date.</DialogDescription>
                        </DialogHeader>
                        <div className="flex flex-col gap-4 bg-card p-6">
                                {['morning', 'evening', 'night'].map((mealType) => {
                                    const status = getMealStatus(selectedDate, mealType);
                                    if (!status.available) return null;
                                    return (
                                        <div
                                            key={mealType}
                                            className={`relative overflow-hidden rounded-2xl transition-all duration-300 ${status.registered
                                                ? 'bg-primary/20'
                                                : 'bg-background/80'
                                                }`}
                                        >
                                            <div className="p-4 flex flex-col gap-3">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex flex-col">
                                                        <h4 className="font-black text-lg capitalize tracking-tight flex items-center gap-2">
                                                            {getMealLabel(mealType)}
                                                            <div className="bg-background px-4 py-1 rounded-full text-xs font-bold opacity-70">
                                                                {status.weight}
                                                            </div>
                                                        </h4>
                                                        {!status.canRegister && !status.registered && (
                                                            <span className="text-destructive font-bold uppercase mt-1">Deadline Passed</span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Menu section - only show if menu exists */}
                                                {status.menu ? (
                                                    <div className="bg-card/50 rounded-xl p-3 border border-dashed border-border">
                                                        <p className="text-xs italic text-center text-foreground/70">
                                                            "{status.menu}"
                                                        </p>
                                                    </div>
                                                ) : (
                                                    <div className="text-center py-1">
                                                        <p className="text-foreground/30 uppercase font-bold tracking-widest">No Menu Set</p>
                                                    </div>
                                                )}

                                            </div>
                                        </div>
                                    );
                                })}
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </div>
    );
};

export default UserDashboard;
