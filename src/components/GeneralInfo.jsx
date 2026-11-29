import { Phone } from 'lucide-react';
import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getMealLabel } from '../utils/mealTypes';
import { Skeleton } from './ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';

const MotionDiv = motion.div;

const generalInfoStateVariants = {
    hidden: {
        opacity: 0,
        y: 6,
    },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.25,
            ease: 'easeOut',
        },
    },
    exit: {
        opacity: 0,
        y: -6,
        transition: {
            duration: 0.18,
            ease: 'easeIn',
        },
    },
};

const managerListVariants = {
    hidden: {},
    visible: {
        transition: {
            delayChildren: 0.04,
            staggerChildren: 0.07,
        },
    },
};

const managerItemVariants = {
    hidden: {
        opacity: 0,
        y: 8,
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

const MealDeadlineSkeleton = () => (
    <div className="space-y-2 rounded-xl border border-border bg-muted p-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-14 w-full" />
    </div>
);

const GeneralInfo = ({ managerList, isLoading }) => {
    return (
        <MotionDiv layout className="p-2 overflow-hidden">
            <h2 className="text-3xl py-4 font-black tracking-tight uppercase text-foreground">Managers</h2>
            <MotionDiv
                layout
                className="flex flex-col gap-4 bg-muted p-4 rounded-xl overflow-hidden"
                aria-label={isLoading ? 'Loading managers' : undefined}
            >
                <AnimatePresence mode="wait" initial={false}>
                    {!isLoading && managerList?.length > 0 ? (
                        <MotionDiv
                            key="manager-list"
                            layout
                            variants={managerListVariants}
                            initial="hidden"
                            animate="visible"
                        >
                            {managerList.map((manager) => (
                                <MotionDiv
                                    layout
                                    variants={managerItemVariants}
                                    key={manager._id || manager.id}
                                    className="w-full duration-300"
                                >
                                    <div className="flex gap-4 items-center">
                                        <div className='flex flex-col'>
                                            <div>
                                                <h3 className="uppercase font-black tracking-tight text-foreground/60">
                                                    {manager.name}
                                                </h3>
                                            </div>

                                            <div className="text-sm flex items-center gap-0.5 text-foreground/50">
                                                <span><Phone size={16} /></span>
                                                <span className="font-medium text-center"></span> {manager.mobile}
                                            </div>
                                        </div>
                                    </div>
                                </MotionDiv>
                            ))}
                        </MotionDiv>
                    ) : !isLoading ? (
                        <MotionDiv
                            key="empty"
                            layout
                            variants={generalInfoStateVariants}
                            initial="hidden"
                            animate="visible"
                            exit="exit"
                            className="text-center p-10 text-gray-500 overflow-hidden"
                        >
                            No administrators found.
                        </MotionDiv>
                    ) : null}
                </AnimatePresence>
            </MotionDiv>

            <h2 className="text-3xl tracking-tighter py-4 font-black uppercase text-foreground">Meal Deadlines</h2>
            {/* name of each tab group should be unique */}
            <AnimatePresence mode="wait" initial={false}>
                {isLoading ? (
                    <MotionDiv
                        key="deadline-loading"
                        layout
                        variants={generalInfoStateVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                    >
                        <MealDeadlineSkeleton />
                    </MotionDiv>
                ) : (
                    <MotionDiv
                        key="deadline-content"
                        layout
                        variants={generalInfoStateVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                    >
                        <Tabs defaultValue="morning" className="w-full rounded-2xl bg-muted p-2">
                            <TabsList className="grid w-full grid-cols-3">
                                <TabsTrigger value="morning">{getMealLabel('morning')}</TabsTrigger>
                                <TabsTrigger value="evening">{getMealLabel('evening')}</TabsTrigger>
                                <TabsTrigger value="night">{getMealLabel('night')}</TabsTrigger>
                            </TabsList>
                            <TabsContent value="morning" className="rounded-lg border border-border bg-card p-4">Previous Day 10 PM</TabsContent>
                            <TabsContent value="evening" className="rounded-lg border border-border bg-card p-4">Same Day 8 AM</TabsContent>
                            <TabsContent value="night" className="rounded-lg border border-border bg-card p-4">Same Day 2 PM</TabsContent>
                        </Tabs>
                    </MotionDiv>
                )}
            </AnimatePresence>
        </MotionDiv>
    );
};

export default GeneralInfo;
