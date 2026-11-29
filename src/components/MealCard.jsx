import { useEffect, useRef, useState } from 'react';
import { format } from 'date-fns';
import { Check, UsersRound, X, Edit2, Trash2, XCircle } from 'lucide-react';
import CountUp from 'react-countup';
import { getMealLabel } from '../utils/mealTypes';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Spinner } from './ui/spinner';

const MealCard = ({
    schedule,
    onUpdate,
    onDelete,
    registrationCounts,
    registrationsLoading,
    registrationsError
}) => {
    const [isEditing, setIsEditing] = useState(false);
    const initialEditedSchedule = {
        isHoliday: schedule.isHoliday,
        availableMeals: schedule.availableMeals
    };
    const [editedSchedule, setEditedSchedule] = useState(initialEditedSchedule);
    const editedScheduleRef = useRef(initialEditedSchedule);
    const [pendingMealType, setPendingMealType] = useState(null);
    const [mealToDelete, setMealToDelete] = useState(null);

    const updateEditedSchedule = (updater) => {
        setEditedSchedule(prev => {
            const next = updater(prev);
            editedScheduleRef.current = next;
            return next;
        });
    };

    const updateMealAvailability = async (mealType, isAvailable) => {
        if (pendingMealType) return;

        const previousDraft = editedScheduleRef.current;
        const previousMeal = previousDraft.availableMeals.find(meal => meal.mealType === mealType);
        if (!previousMeal) return;

        const nextDraft = {
            ...previousDraft,
            availableMeals: previousDraft.availableMeals.map(meal => {
                if (meal.mealType !== mealType) return meal;

                return {
                    ...meal,
                    isAvailable,
                    ...(isAvailable && !meal.weight ? { weight: 1 } : {})
                };
            })
        };

        editedScheduleRef.current = nextDraft;
        setEditedSchedule(nextDraft);
        setPendingMealType(mealType);

        try {
            await onUpdate(schedule._id, nextDraft);
        } catch {
            const rollbackDraft = {
                ...editedScheduleRef.current,
                availableMeals: editedScheduleRef.current.availableMeals.map(meal =>
                    meal.mealType === mealType
                        ? { ...meal, isAvailable: previousMeal.isAvailable, weight: previousMeal.weight }
                        : meal
                )
            };
            editedScheduleRef.current = rollbackDraft;
            setEditedSchedule(rollbackDraft);
        } finally {
            setPendingMealType(null);
        }
    };

    const handleMealDelete = (mealType) => {
        if (pendingMealType) return;
        setMealToDelete(mealType);
    };

    const handleMealRestore = (mealType) => {
        if (pendingMealType) return;
        updateMealAvailability(mealType, true);
    };

    const handleConfirmMealDelete = () => {
        if (!mealToDelete || pendingMealType) return;

        const mealTypeToDelete = mealToDelete;
        setMealToDelete(null);
        updateMealAvailability(mealTypeToDelete, false);
    };

    useEffect(() => {
        if (!mealToDelete) return undefined;

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMealToDelete(null);
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [mealToDelete]);

    const handleWeightChange = (mealType, newWeight) => {
        updateEditedSchedule(prev => ({
            ...prev,
            availableMeals: prev.availableMeals.map(meal =>
                meal.mealType === mealType ? { ...meal, weight: parseFloat(newWeight) || 0 } : meal
            )
        }));
    };

    const handleMenuChange = (mealType, newMenu) => {
        updateEditedSchedule(prev => ({
            ...prev,
            availableMeals: prev.availableMeals.map(meal =>
                meal.mealType === mealType ? { ...meal, menu: newMenu } : meal
            )
        }));
    };

    const handleDelete = async () => {
        await onDelete(schedule._id);
    };
    const handleSave = async () => {
        try {
            await onUpdate(schedule._id, editedSchedule);
            setIsEditing(false);
        } catch {
            // The parent update handler already displays the request error toast.
        }
    };

    const handleCancel = () => {
        const resetSchedule = {
            isHoliday: schedule.isHoliday,
            availableMeals: schedule.availableMeals
        };
        editedScheduleRef.current = resetSchedule;
        setEditedSchedule(resetSchedule);
        setIsEditing(false);
    };

    const displayMeals = isEditing ? editedSchedule.availableMeals : schedule.availableMeals;
    const scheduleDateKey = format(new Date(schedule.date), 'yyyy-MM-dd');
    return (
        <div className={`group flex h-full min-h-140 flex-col overflow-hidden bg-card rounded-2xl border transition-all duration-200
            ${isEditing ? 'border-primary shadow-2xl ring-1 ring-primary/20' : 'border-border'}`}>

            {/* Top Header: Date and Actions */}
            <div className='flex min-h-19 items-start justify-between p-4 border-b border-border bg-muted/30'>
                <div>
                    <div className='flex gap-2'>
                        <h2 className='font-bold text-base md:text-lg'>
                            {format(new Date(schedule.date), 'MMM dd, yyyy')}
                        </h2>
                        <button
                            disabled={isEditing}
                            onClick={handleDelete}
                            className='text-destructive cursor-pointer rounded-full'
                        >
                            <Trash2 size={18} />
                        </button>
                    </div>
                    <p className='text-xs font-medium uppercase tracking-wider text-foreground/50'>
                        {format(new Date(schedule.date), 'EEEE')}
                    </p>
                </div>

                <div className='flex gap-1'>
                    {isEditing ? (
                        <>
                            <button onClick={handleCancel} className='hover:bg-muted cursor-pointer p-2 rounded-lg'>
                                Cancel
                            </button>
                            <button onClick={handleSave} className='hover:bg-muted text-primary font-black cursor-pointer p-2 rounded-lg'>
                                Save
                            </button>
                        </>
                    ) : (
                        <button
                            disabled={isEditing}
                            onClick={() => setIsEditing(true)}
                            className='hover:bg-background border border-border cursor-pointer p-2 rounded-lg'
                        >
                            <Edit2 size={16} />
                        </button>
                    )}
                </div>
            </div>

            {/* Meals Section */}
            <div className='flex flex-1 flex-col gap-3 overflow-hidden p-4'>
                {displayMeals?.map((meal) => (
                    <div
                        key={meal.mealType}
                        className={`relative flex min-h-32 flex-1 flex-col overflow-hidden rounded-xl border transition-all 
                        ${meal?.isAvailable ? 'bg-primary/5 border-primary/20' : 'bg-muted/50 border-transparent opacity-60'}`}
                    >
                        <div className='p-3'>
                            <div className='flex justify-between text-sm items-center'>
                                <div className='flex min-w-0 items-center gap-1'>
                                    <span className={`font-bold uppercase tracking-widest ${meal?.isAvailable ? 'text-primary' : 'text-foreground/40'}`}>
                                        {getMealLabel(meal.mealType)}
                                    </span>
                                    {meal?.isAvailable && (
                                        <span
                                            className='inline-flex items-center gap-1 text-xs font-bold bg-card px-2 py-1 drop-shadow-2xl rounded-lg text-foreground/60'
                                            aria-label={registrationsLoading
                                                ? 'Loading registered meal count'
                                                : registrationsError
                                                    ? 'Registration count unavailable'
                                                    : `${registrationCounts?.[`${scheduleDateKey}:${meal.mealType}`] ?? 0} registered meals`}
                                        >
                                            <UsersRound size={14} aria-hidden='true' />
                                            {registrationsLoading ? (
                                                <span className='animate-pulse bg-muted h-3 w-4' aria-hidden='true' />
                                            ) : registrationsError ? (
                                                <span aria-label='Registration count unavailable'>-</span>
                                            ) : (
                                                <CountUp
                                                    delay={0}
                                                    duration={2}
                                                    end={registrationCounts?.[`${scheduleDateKey}:${meal.mealType}`] ?? 0}
                                                />
                                            )}
                                        </span>
                                    )}
                                </div>
                                {meal?.isAvailable && !isEditing ? (
                                    <div className='flex items-end gap-1'>
                                        {/* <Gauge size={16}/> */}
                                        x
                                        <span className='font-black'>
                                            {meal?.weight}
                                        </span>

                                    </div>
                                ) : !meal?.isAvailable && isEditing ? (
                                    <button
                                        type='button'
                                        aria-label='Restore meal'
                                        title='Restore meal'
                                        disabled={pendingMealType === meal.mealType}
                                        onClick={() => handleMealRestore(meal.mealType)}
                                        className='font-black hover:text-success p-2 bg-card drop-shadow-2xl rounded-lg cursor-pointer'
                                    >
                                        {pendingMealType === meal.mealType ? (
                                            <Spinner className='size-4' label="Restoring meal" />
                                        ) : (
                                                <span>Add</span>
                                        )}
                                    </button>
                                ) : null}
                            </div>

                            {meal?.isAvailable ? (
                                <div className='space-y-2 mt-2'>
                                    {isEditing ? (
                                        <div className="flex flex-col gap-2">
                                            <Input
                                                type="text"
                                                placeholder="Menu details..."
                                                value={meal.menu || ''}
                                                onChange={(e) => handleMenuChange(meal.mealType, e.target.value)}
                                                className='h-9 w-full'
                                            />
                                            <div className="flex w-full items-center gap-2">
                                                <span className="text-sm font-bold text-foreground/40 uppercase">Weight:</span>
                                            <Input
                                                    type="number"
                                                    step="0.1"
                                                    value={meal.weight || 1}
                                                    onChange={(e) => handleWeightChange(meal.mealType, e.target.value)}
                                                    className='h-9 w-24'
                                                />
                                                <button
                                                    type='button'
                                                    aria-label='Delete meal'
                                                    title='Delete meal'
                                                    disabled={pendingMealType === meal.mealType}
                                                    onClick={() => handleMealDelete(meal.mealType)}
                                                    className='ml-auto text-destructive cursor-pointer'
                                                >
                                                    {pendingMealType === meal.mealType ? (
                                                        <Spinner className='size-4' label="Updating meal" />
                                                    ) : (
                                                        <span className='p-2 text-destructive font-bold bg-card drop-shadow-2xl rounded-lg'>Delete</span>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className='text-center text-foreground/80 bangla-text'>
                                            {meal.menu || <span className="text-foreground/30 italic py-2">মেন্যু পেন্ডিং</span>}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className='flex items-center gap-2 py-1'>
                                    <XCircle size={14} className="text-foreground/30" />
                                    <span className='text-xs font-medium text-foreground/40 italic'>Unavailable</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <Dialog open={Boolean(mealToDelete)} onOpenChange={(open) => !open && setMealToDelete(null)}>
                <DialogContent className="max-w-sm">
                    <DialogHeader>
                        <DialogTitle>
                            Disabling this meal will also <span className="text-destructive">delete all registrations</span>.
                        </DialogTitle>
                        <DialogDescription>Are you sure you want to continue?</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => setMealToDelete(null)}>
                            Cancel
                        </Button>
                        <Button type="button" variant="destructive" onClick={handleConfirmMealDelete}>
                            Delete meal
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default MealCard;
