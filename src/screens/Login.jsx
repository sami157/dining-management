'use client';

import React, { useState } from 'react'
import { useForm, useWatch } from "react-hook-form"
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Key, Mail, ShieldCheck } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import useAxiosSecure from '../hooks/useAxiosSecure'
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const Login = () => {
    const router = useRouter()
    const axiosSecure = useAxiosSecure()
    const { signInUser, resetPasswordByEmail } = useAuth()
    const [isRecoveryMode, setIsRecoveryMode] = useState(false)

    const {
        register: registerLogin,
        formState: { errors: loginErrors },
        handleSubmit: handleLoginSubmit,
        getValues: getLoginValues,
    } = useForm()

    const {
        register: registerRecovery,
        formState: { errors: recoveryErrors },
        handleSubmit: handleRecoverySubmit,
        reset: resetRecoveryForm,
        control: recoveryControl,
    } = useForm()

    const newPassword = useWatch({ control: recoveryControl, name: 'newPassword' })

    const onLoginSubmit = (data) => {
        toast.promise(
            async () => {
                await signInUser(data.email, data.password)
                router.push('/')
            },
            {
                loading: 'Logging in',
                success: 'Logged in successfully',
                error: 'Login failed',
            }
        )
    }

    const onRecoverySubmit = (data) => {
        toast.promise(
            async () => {
                await axiosSecure.post('/auth/recover-password', {
                    email: data.email,
                    recoveryCode: data.recoveryCode,
                    newPassword: data.newPassword,
                })

                resetRecoveryForm()
                setIsRecoveryMode(false)
            },
            {
                loading: 'Updating password...',
                success: 'Password updated. You can now log in.',
                error: 'Recovery failed',
            }
        )
    }

    const handleEmailPasswordReset = () => {
        const email = getLoginValues('email')

        if (!email) {
            toast.error('Enter your email first')
            return
        }

        toast.promise(
            resetPasswordByEmail(email),
            {
                loading: 'Sending reset email...',
                success: 'Password reset email sent. Check your inbox.',
                error: 'Could not send reset email',
            }
        )
    }

    return (
        <div className='flex flex-col gap-4 min-h-screen items-center mt-[calc(100vh/5)]'>
            <p className='text-4xl font-bold'>{isRecoveryMode ? 'Account Recovery' : 'Login'}</p>

            <form onSubmit={isRecoveryMode ? handleRecoverySubmit(onRecoverySubmit) : handleLoginSubmit(onLoginSubmit)}>
                <Card className="w-[85vw] max-w-sm md:w-full">
                    <CardContent className="pt-6">
                        <fieldset className="space-y-2">
                            {isRecoveryMode ? (
                                <>
                                    <div className='rounded-xl bg-muted px-4 py-3 text-sm text-foreground/70'>
                                        Ask an admin for a one-time recovery code. Keep that code private and use it here to set a new password.
                                    </div>

                                    <label className="block text-sm font-medium">Email</label>
                                    <Input
                                        {...registerRecovery("email", { required: "Email address is required" })}
                                        type="email"
                                        placeholder="Email"
                                    />
                                    {recoveryErrors.email && <p className='text-destructive font-semibold' role="alert">{recoveryErrors.email.message}</p>}

                                    <label className="block text-sm font-medium">Recovery Code</label>
                                    <Input
                                        {...registerRecovery("recoveryCode", { required: "Recovery code is required" })}
                                        type="text"
                                        className="uppercase"
                                        placeholder="Admin-issued recovery code"
                                    />
                                    {recoveryErrors.recoveryCode && <p className='text-destructive font-semibold' role="alert">{recoveryErrors.recoveryCode.message}</p>}

                                    <label className="block text-sm font-medium">New Password</label>
                                    <Input
                                        {...registerRecovery("newPassword", {
                                            required: "New password is required",
                                            minLength: {
                                                value: 6,
                                                message: "Password must be at least 6 characters long"
                                            }
                                        })}
                                        type="password"
                                        placeholder="New password"
                                    />
                                    {recoveryErrors.newPassword && <p className='text-destructive font-semibold' role="alert">{recoveryErrors.newPassword.message}</p>}

                                    <label className="block text-sm font-medium">Confirm Password</label>
                                    <Input
                                        {...registerRecovery("confirmPassword", {
                                            required: "Please confirm your new password",
                                            validate: (value) => value === newPassword || "Passwords do not match"
                                        })}
                                        type="password"
                                        placeholder="Confirm new password"
                                    />
                                    {recoveryErrors.confirmPassword && <p className='text-destructive font-semibold' role="alert">{recoveryErrors.confirmPassword.message}</p>}

                                    <Button type='submit' className="mt-3">
                                        <ShieldCheck size={18} />
                                        Set New Password
                                    </Button>

                                    <Button
                                        type='button'
                                        variant="ghost"
                                        onClick={() => {
                                            resetRecoveryForm()
                                            setIsRecoveryMode(false)
                                        }}
                                    >
                                        Back To Login
                                    </Button>
                                </>
                            ) : (
                                <>
                                    <label className="block text-sm font-medium">Email</label>
                                    <Input
                                        {...registerLogin("email", { required: "Email Address is required" })}
                                        type="email"
                                        placeholder="Email"
                                    />
                                    {loginErrors.email && <p className='text-destructive font-semibold' role="alert">{loginErrors.email.message}</p>}

                                    <label className="block text-sm font-medium">Password</label>
                                    <Input
                                        {...registerLogin("password", { required: "Password is required" })}
                                        type="password"
                                        placeholder="Password"
                                    />
                                    {loginErrors.password && <p className='text-destructive font-semibold' role="alert">{loginErrors.password.message}</p>}

                                    <div><Link href="/register" className="text-primary underline underline-offset-4">Not registered yet? Click here</Link></div>
                                    <Button type='submit' className="mt-2">Login</Button>
                                </>
                            )}
                        </fieldset>
                    </CardContent>
                </Card>
            </form>

            {!isRecoveryMode && (
                <div className='gap-2 flex flex-col items-center'>
                    <Button
                        type='button'
                        onClick={handleEmailPasswordReset}
                        variant="outline"
                        className='font-bold bg-card'>
                        <span><Mail size={18} /></span>Email Password Reset
                    </Button>
                    <Button
                        type='button'
                        onClick={() => setIsRecoveryMode(true)}
                        variant="outline"
                        className='font-bold bg-card'>
                        <span><Key size={18} /></span>Admin Assisted Reset
                    </Button>
                    <p className='px-4 py-1 text-xs text-center text-foreground/50'>
                        Use Firebase email recovery or ask an admin for a one-time recovery code.
                    </p>
                </div>
            )}
        </div>
    )
}

export default Login
