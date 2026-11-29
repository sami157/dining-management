'use client';

import React from 'react'
import { Controller, useForm } from "react-hook-form"
import useAuth from '../hooks/useAuth'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { registerUser } from '../utils/registerUser'
import useAxiosSecure from '../hooks/useAxiosSecure'
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const Registration = () => {
    const axiosSecure = useAxiosSecure()
    const router = useRouter()
    const { createUser } = useAuth()
    const { control, register, formState: { errors }, handleSubmit } = useForm({
        defaultValues: { building: 'vip' }
    })
    const onSubmit = (data) => {
        toast.promise(
            async () => {
                await createUser(data.email, data.password)
                await registerUser(axiosSecure, {
                    name: data.name,
                    building: data.building,
                    room: data.room,
                    email: data.email,
                    mobile: data.mobile,
                    bank: data.bank
                })
                router.push('/')
            },
            {
                loading: 'Registration in progress',
                success: 'Registered successfully',
                error: 'Registration failed',
            }
        )
    }

    return (
        <div className='flex flex-col gap-4 min-h-screen mt-8 items-center'>
            <p className='text-4xl font-bold'>Registration</p>
            <form onSubmit={handleSubmit(onSubmit)}>
                <Card className="w-[85vw] max-w-sm md:w-full">
                    <CardContent className="pt-6">
                        <fieldset className="space-y-2">
                            {/* Name */}
                            <label className="block text-sm font-medium">Name</label>
                            <Input {...register("name", { required: "Name is required" })} type="text" placeholder="Name" />
                            {errors.name && <p className='text-destructive font-semibold' role="alert">{errors.name.message}</p>}

                            {/* Building */}
                            <label className='block text-sm font-medium'>Building Name</label>
                            <Controller
                                name="building"
                                control={control}
                                rules={{ required: "Building name is required" }}
                                render={({ field }) => (
                                    <Select value={field.value} onValueChange={field.onChange}>
                                        <SelectTrigger ref={field.ref} onBlur={field.onBlur} className="w-full" aria-label="Building Name">
                                            <SelectValue placeholder="Building Name" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="vip">VIP Building</SelectItem>
                                            <SelectItem value="engineer">Engineers' Building</SelectItem>
                                            <SelectItem value="mjvc">MJVC Building</SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            {errors.building && <p className='text-destructive font-semibold' role="alert">{errors.building.message}</p>}


                            {/* Room */}
                            <label className="block text-sm font-medium">Room Number</label>
                            <Input {...register("room", {
                                required: "Room number is required",
                                setValueAs: (value) => value.toUpperCase(),
                                pattern: {
                                    value: /^\d{3}(-[A-Z])?$/,
                                    message: "Invalid format. Use format like 110 or 201-A"
                                }
                            })}
                                type="text" placeholder="Format: 110, 201-A" />
                            {errors.room && <p className='text-destructive font-semibold' role="alert">{errors.room.message}</p>}

                            {/* Mobile */}
                            <label className="block text-sm font-medium">Mobile Number</label>
                            <Input {...register("mobile", {
                                required: "Phone Number is required",
                                maxLength: 11,
                                minLength: 11
                            }
                            )
                            } type="text" placeholder="11 digit phone number" />
                            {errors.name && <p className='text-destructive font-semibold' role="alert">{errors.mobile.message}</p>}
                            {errors.mobile?.type === 'maxLength' && <p className='text-destructive font-semibold' role="alert">11 digit phone number is required</p>}
                            {errors.mobile?.type === 'minLength' && <p className='text-destructive font-semibold' role="alert">11 digit phone number required</p>}

                            {/* Email */}
                            <label className="block text-sm font-medium">Email</label>
                            <Input {...register("email", { required: "Email Address is required" })} type="email" placeholder="Email " />
                            {errors.email && <p className='text-destructive font-semibold' role="alert">{errors.email.message}</p>}

                            {/* Bank */}
                            <label className="block text-sm font-medium">Bank Asia A/C</label>
                            <Input {...register("bank", { required: "Bank Asia account is required" })} type="text" placeholder="Account Number " />
                            {errors.bank && <p className='text-destructive font-semibold' role="alert">{errors.bank.message}</p>}

                            {/* Password */}
                            <label className="block text-sm font-medium">Password</label>
                            <Input {...register("password", { required: "Password is required" })} type="password" placeholder="Password" />
                            {errors.password && <p className='text-destructive font-semibold' role="alert">{errors.password.message}</p>}


                            <div><Link href="/login" className="text-primary underline underline-offset-4">Already registered? Click here to Login</Link></div>

                            <Button type='submit' className="mt-4">Register</Button>
                        </fieldset>
                    </CardContent>
                </Card>
            </form>
        </div>
    )
}

export default Registration
