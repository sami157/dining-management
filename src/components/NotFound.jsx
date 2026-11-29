'use client';

import Lottie from 'lottie-react';
import errorAnimation from '../animations/errorAnimation.json';
import Link from 'next/link';

export const NotFound = () => {
    return (
        <div className='mt-10 w-11/12 items-center flex gap-4 flex-col md:w-7/10 mx-auto text-center'>
            <Lottie animationData={errorAnimation} loop={false} />
            <p className='font-bold text-xl'>The page you are looking for does not exist.</p>
            <Link href='/' className='text-sm bg-primary font-bold px-3 py-2 text-primary-foreground rounded-full'>Go Home</Link>
        </div>
    )
}
