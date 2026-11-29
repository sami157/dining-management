import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import useAxiosSecure from '../hooks/useAxiosSecure';
import { PenLine, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const buildingOptions = [
    { value: 'vip', label: 'VIP Building', aliases: ['vip', 'vip building'] },
    { value: 'engineer', label: "Engineers' Building", aliases: ['engineer', 'engineers', "engineers' building", 'engineers building'] },
    { value: 'mjvc', label: 'MJVC Building', aliases: ['mjvc', 'mjvc building'] },
];

const normalizeBuildingValue = (building) => {
    const normalized = String(building || '').trim().toLowerCase();
    return buildingOptions.find((option) => option.aliases.includes(normalized))?.value || 'vip';
};

export const UserProfile = () => {
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();
    const [isEditing, setIsEditing] = useState(false);
    const { control, register, handleSubmit, reset, formState: { errors, isDirty } } = useForm();

    const { data: userData, isLoading } = useQuery({
        queryKey: ['userProfile'],
        queryFn: async () => {
            const response = await axiosSecure.get('/users/profile');
            return response.data.user;
        }
    });

    useEffect(() => {
        if (userData) {
            reset({
                name: userData.name || '',
                mobile: userData.mobile || '',
                building: normalizeBuildingValue(userData.building),
                room: userData.room || '',
                designation: userData.designation || '',
                department: userData.department || '',
                mealSummaryEmail: userData.mealSummaryEmail || '',
                mealSummaryEmailOptIn: userData.mealSummaryEmailOptIn === true,
            });
        }
    }, [reset, userData]);

    const updateProfile = useMutation({
        mutationFn: async (formData) => {
            const payload = {
                name: formData.name,
                mobile: formData.mobile,
                building: formData.building,
                room: formData.room,
                designation: formData.designation,
                department: formData.department,
                mealSummaryEmail: formData.mealSummaryEmail,
                mealSummaryEmailOptIn: formData.mealSummaryEmailOptIn === true,
            };

            const response = await axiosSecure.put('/users/profile', payload);
            return response.data;
        },
        onSuccess: async () => {
            toast.success('Profile updated');
            setIsEditing(false);
            await queryClient.invalidateQueries({ queryKey: ['userProfile'] });
            await queryClient.invalidateQueries({ queryKey: ['userData'] });
        },
        onError: (error) => {
            toast.error(error.response?.data?.error || 'Failed to update profile');
        }
    });

    const onSubmit = (formData) => {
        updateProfile.mutate(formData);
    };

    const handleCancel = () => {
        if (userData) {
            reset({
                name: userData.name || '',
                mobile: userData.mobile || '',
                building: normalizeBuildingValue(userData.building),
                room: userData.room || '',
                designation: userData.designation || '',
                department: userData.department || '',
                mealSummaryEmail: userData.mealSummaryEmail || '',
                mealSummaryEmailOptIn: userData.mealSummaryEmailOptIn === true,
            });
        }
        setIsEditing(false);
    };

    return (
        <div className="p-4 md:p-6">
            <div className="max-w-2xl mx-auto">
                <div className="mb-5 flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-black uppercase tracking-tight">Profile</h1>
                        <p className="text-sm italic text-foreground/50">
                            Your Information
                        </p>
                    </div>

                    {!isEditing && (
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => setIsEditing(true)}
                            disabled={isLoading}
                        >
                            <PenLine size={16} />
                            Edit
                        </Button>
                    )}
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="bg-card border border-border rounded-xl p-4 md:p-6">
                    <fieldset className="grid grid-cols-1 gap-x-4 md:grid-cols-2" disabled={isLoading || updateProfile.isPending || !isEditing}>
                        <label className="block text-sm font-medium">Name</label>
                        <label className="block text-sm font-medium hidden md:block">Mobile Number</label>

                        <div>
                            <Input
                                {...register('name', { required: 'Name is required' })}
                                type="text"
                                className="w-full"
                                placeholder="Name"
                            />
                            {errors.name && <p className="text-destructive text-sm mt-1">{errors.name.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium md:hidden">Mobile Number</label>
                            <Input
                                {...register('mobile', {
                                    required: 'Mobile number is required',
                                    minLength: { value: 11, message: '11 digit mobile number is required' },
                                    maxLength: { value: 11, message: '11 digit mobile number is required' },
                                })}
                                type="text"
                                className="w-full"
                                placeholder="01700000000"
                            />
                            {errors.mobile && <p className="text-destructive text-sm mt-1">{errors.mobile.message}</p>}
                        </div>

                        <label className="block text-sm font-medium">Building</label>
                        <label className="block text-sm font-medium hidden md:block">Room</label>

                        <Controller
                            name="building"
                            control={control}
                            rules={{ required: 'Building name is required' }}
                            render={({ field }) => (
                                <Select
                                    value={field.value || 'vip'}
                                    onValueChange={field.onChange}
                                    disabled={!isEditing || updateProfile.isPending || isLoading}
                                >
                                    <SelectTrigger ref={field.ref} onBlur={field.onBlur} className="w-full" aria-label="Building">
                                        <SelectValue placeholder="Building" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {buildingOptions.map((option) => (
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                        {errors.building && <p className="text-destructive text-sm mt-1">{errors.building.message}</p>}

                        <div>
                            <label className="block text-sm font-medium md:hidden">Room</label>
                            <Input
                                {...register('room', {
                                    setValueAs: (value) => value?.toUpperCase?.() || value,
                                    pattern: {
                                        value: /^(\d{3}(-[A-Z])?)?$/,
                                        message: 'Use format like 110 or 201-A'
                                    }
                                })}
                                type="text"
                                className="w-full"
                                placeholder="110"
                            />
                            {errors.room && <p className="text-destructive text-sm mt-1">{errors.room.message}</p>}
                        </div>

                        <label className="block text-sm font-medium">Designation</label>
                        <label className="block text-sm font-medium hidden md:block">Department</label>

                        <Input {...register('designation')} type="text" className="w-full" placeholder="Designation" />

                        <div>
                            <label className="block text-sm font-medium md:hidden">Department</label>
                            <Input {...register('department')} type="text" className="w-full" placeholder="Department" />
                        </div>

                    </fieldset>

                    <div className="mt-6 rounded-xl bg-muted/40 p-4 md:p-5">
                        <div className="mb-4">
                            <div className="flex cursor-pointer items-start justify-start gap-3 mb-2">
                                <input
                                    {...register('mealSummaryEmailOptIn')}
                                    type="checkbox"
                                    className="size-4 accent-primary"
                                    disabled={!isEditing || updateProfile.isPending}
                                />
                                <div>
                                    <span className="font-semibold">Daily Meal Summary Email</span>
                                    <p className="text-xs italic text-foreground/60 mt-1">
                                        Get tomorrow’s availability, registration status, and menu for breakfast, lunch, and dinner
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label htmlFor="mealSummaryEmail" className="mb-2 block text-sm font-medium">Delivery email</label>
                            <Input
                                {...register('mealSummaryEmail', {
                                    validate: (value, values) => {
                                        const normalized = value?.trim() || '';
                                        if (values.mealSummaryEmailOptIn && !normalized) {
                                            return 'Enter a delivery email before opting in';
                                        }
                                        if (!normalized) return true;
                                        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) || 'Enter a valid email address';
                                    }
                                })}
                                id="mealSummaryEmail"
                                type="email"
                                autoComplete="off"
                                maxLength={254}
                                className="mt-1 w-full"
                                placeholder="name@example.com"
                                disabled={!isEditing || updateProfile.isPending}
                            />
                            <p className="text-xs text-foreground/60 mt-2">
                                This address is used only for meal summaries. It can be same or different from your login email
                            </p>
                            {errors.mealSummaryEmail && <p className="text-destructive text-sm mt-1">{errors.mealSummaryEmail.message}</p>}
                        </div>
                    </div>

                    {isEditing && (
                        <div className="flex justify-end gap-2 mt-6">
                            <Button type="button" variant="ghost" onClick={handleCancel} disabled={updateProfile.isPending}>
                                <X size={16} />
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isLoading || updateProfile.isPending || !isDirty}>
                                {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
                            </Button>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};
