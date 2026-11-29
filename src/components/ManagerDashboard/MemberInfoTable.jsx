import { useMemo, useState } from 'react'
import { format } from 'date-fns';
import { FiTrash2 } from 'react-icons/fi';
import { IoIosAddCircle } from "react-icons/io";
import { LockKeyhole, UserSearch } from 'lucide-react';
import useAxiosSecure from '../../hooks/useAxiosSecure';
import toast from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';
import { Input } from '../ui/input';
import { Spinner } from '../ui/spinner';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

const MemberRowSkeleton = () => (
    <TableRow>
        <TableCell>
            <div className='flex flex-col gap-2'>
                <div className='animate-pulse bg-muted h-4 w-32'></div>
                <div className='animate-pulse bg-muted h-3 w-16'></div>
            </div>
        </TableCell>
        <TableCell className='text-center'>
            <div className='animate-pulse bg-muted h-4 w-20 mx-auto'></div>
        </TableCell>
        <TableCell className='text-center'>
            <div className='animate-pulse bg-muted h-4 w-20 mx-auto'></div>
        </TableCell>
        <TableCell>
            <div className='animate-pulse bg-muted h-9 w-24 rounded-full mx-auto'></div>
        </TableCell>
    </TableRow>
);

const DepositRowSkeleton = () => (
    <TableRow>
        <TableCell><div className='animate-pulse bg-muted h-3 w-12'></div></TableCell>
        <TableCell><div className='animate-pulse bg-muted h-3 w-24'></div></TableCell>
        <TableCell><div className='animate-pulse bg-muted h-3 w-16'></div></TableCell>
        <TableCell><div className='animate-pulse bg-muted h-3 w-28'></div></TableCell>
        <TableCell><div className='animate-pulse bg-muted h-7 w-7 rounded-full'></div></TableCell>
    </TableRow>
);

const depositMonthOptions = [
    { value: '01', label: 'January' },
    { value: '02', label: 'February' },
    { value: '03', label: 'March' },
    { value: '04', label: 'April' },
    { value: '05', label: 'May' },
    { value: '06', label: 'June' },
    { value: '07', label: 'July' },
    { value: '08', label: 'August' },
    { value: '09', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
];

const MemberInfoTable = ({ usersData, depositsData, balancesData, finalizationData, monthFinalized, refetchDeposits, refetchBalances, currentMonth, isLoading, isRefreshing, depositsLoading }) => {
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();
    const currentYear = new Date().getFullYear();
    const defaultDepositMonth = format(new Date(), 'yyyy-MM');
    const [showDepositModal, setShowDepositModal] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [depositAmount, setDepositAmount] = useState(0);
    const [depositMonth, setDepositMonth] = useState(defaultDepositMonth);
    const [depositNotes, setDepositNotes] = useState('');
    const [editingDeposit, setEditingDeposit] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const selectedDepositMonth = (depositMonth || defaultDepositMonth).split('-')[1];

    const recentDeposits = useMemo(() => {
        return [...(depositsData || [])].sort((a, b) => {
            const dateDiff = new Date(b.depositDate).getTime() - new Date(a.depositDate).getTime();
            if (dateDiff !== 0) return dateDiff;

            return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        });
    }, [depositsData]);

    const displayUsers = useMemo(() => {
        if (monthFinalized) {
            const usersById = new Map(
                (usersData || []).map(user => [user._id?.toString(), user])
            );

            return (finalizationData?.memberDetails || [])
                .map((member) => {
                    const currentUser = usersById.get(member.userId?.toString());

                    return {
                        ...currentUser,
                        _id: member.userId,
                        name: member.userName || currentUser?.name || 'Unknown member',
                        room: currentUser?.room || '',
                        finalizedBalance: Number(member.newBalance) || 0,
                        finalizedDeposit: Number(member.totalDeposits) || 0,
                        isFinalizedSnapshot: true,
                    };
                })
                .sort((firstUser, secondUser) => {
                    if (!firstUser.room && !secondUser.room) return 0;
                    if (!firstUser.room) return 1;
                    if (!secondUser.room) return -1;

                    return String(firstUser.room).localeCompare(String(secondUser.room), undefined, {
                        numeric: true,
                        sensitivity: 'base',
                    });
                });
        }

        return usersData || [];
    }, [finalizationData, monthFinalized, usersData]);

    const filteredUsers = useMemo(() => {
        const normalizedSearch = searchTerm.trim().toLowerCase();
        if (!normalizedSearch) return displayUsers;

        return displayUsers.filter(user => {
            const buildingRoom = `${user.building?.slice(0, 1) || ''}-${user.room || ''}`.toLowerCase();

            return (
                user.name?.toLowerCase().includes(normalizedSearch) ||
                user.room?.toString().toLowerCase().includes(normalizedSearch) ||
                user.building?.toLowerCase().includes(normalizedSearch) ||
                buildingRoom.includes(normalizedSearch)
            );
        });
    }, [displayUsers, searchTerm]);

    // Open deposit modal
    const openDepositModal = (user, existingDeposit = null) => {
        setSelectedUser(user);
        if (existingDeposit) {
            setEditingDeposit(existingDeposit);
            setDepositAmount(existingDeposit.amount);
            setDepositMonth(existingDeposit.month || currentMonth);
            setDepositNotes(existingDeposit.notes);
        } else {
            setEditingDeposit(null);
            setDepositAmount('');
            setDepositMonth(defaultDepositMonth);
            setDepositNotes('');
        }
        setShowDepositModal(true);
    };

    // Handle deposit submission
    const handleDepositSubmit = async () => {
        if (!depositAmount || depositAmount <= 0) {
            toast.error('Please enter a valid amount');
            return;
        }

        if (!depositMonth) {
            toast.error('Please select a month');
            return;
        }

        try {
            if (editingDeposit) {
                // Update existing deposit
                toast.promise(
                    async () => {
                        await axiosSecure.put(`/finance/deposits/${editingDeposit._id}`, {
                            amount: parseFloat(depositAmount),
                            month: depositMonth,
                            notes: depositNotes
                        });
                        setShowDepositModal(false);
                        refetchDeposits();
                        refetchBalances();
                    },
                    {
                        loading: 'Updating deposit',
                        success: 'Deposit updated successfully',
                        error: 'Failed to update deposit',
                    }
                )
            } else {
                // Add new deposit
                toast.promise(
                    async () => {
                        await axiosSecure.post('/finance/deposits/add', {
                            userId: selectedUser._id.toString(),
                            amount: parseFloat(depositAmount),
                            month: depositMonth,
                            notes: depositNotes
                        });
                        setShowDepositModal(false);
                        refetchDeposits();
                        refetchBalances();
                    },
                    {
                        loading: 'Adding deposit',
                        success: 'Deposit added successfully',
                        error: 'Failed to add deposit',
                    }
                )
            }
            queryClient.invalidateQueries(['allBalances']);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to save deposit');
        }
    };

    // Get user balance
    const getUserBalance = (userId) => {
        if (monthFinalized) {
            const finalizedMember = finalizationData?.memberDetails?.find(
                member => member.userId?.toString() === userId?.toString()
            );

            if (finalizedMember) return Number(finalizedMember.newBalance) || 0;
        }

        const balance = balancesData?.find(b => b.userId?.toString() === userId?.toString());
        return Number(balance?.balance) || 0;
    };

    // Delete deposit
    const handleDeleteDeposit = async (depositId) => {
        if (!confirm('Are you sure you want to delete this deposit?')) return;

        try {
            await axiosSecure.delete(`/finance/deposits/${depositId}`);
            toast.success('Deposit deleted successfully');
            refetchDeposits();
            queryClient.invalidateQueries(['allBalances']);
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to delete deposit');
        }
    };
    return (
        <div className='w-full'>
            {/* Member List with Balances and Deposit Actions */}
            <div>
                <div className='flex items-center justify-between gap-3 mb-4'>
                    <h2 className='text-xl font-semibold'>Member Information</h2>
                    {isRefreshing && !isLoading && (
                        <span className='flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-foreground/40'>
                            <Spinner className='size-4' label='Updating member data' />
                            Updating
                        </span>
                    )}
                </div>
                <div className='mb-4 flex flex-col md:flex-row gap-3 items-center md:justify-between'>
                    <Input
                        type="text"
                        placeholder="Search by Name/Room.."
                        className='w-full sm:max-w-sm bg-muted/70 tracking-tight h-10 text-sm'
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <span className='text-sm font-semibold opacity-40 uppercase tracking-widest'>
                        <span className='font-black text-lg'>{filteredUsers.length}</span> Members
                    </span>
                </div>

                <div className='overflow-auto max-h-screen'>
                    <Table>
                        <TableHeader className='sticky bg-background/50 backdrop-blur-2xl top-0 z-10'>
                            <TableRow>
                                <TableHead>Member</TableHead>
                                <TableHead className='text-center'>Balance</TableHead>
                                <TableHead className='text-center'>Deposit</TableHead>
                                <TableHead className='text-center'>Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 8 }).map((_, index) => (
                                    <MemberRowSkeleton key={index} />
                                ))
                            ) : filteredUsers.length ? filteredUsers.map((user) => {
                                const userDeposits = user.isFinalizedSnapshot
                                    ? []
                                    : depositsData?.filter(d => d.userId?.toString() === user._id?.toString()) || [];
                                const monthlyDeposits = user.isFinalizedSnapshot
                                    ? user.finalizedDeposit
                                    : userDeposits.reduce((sum, d) => sum + d.amount, 0);

                                return (
                                    <TableRow key={user._id}>
                                        <TableCell>
                                            <div className='flex flex-col'>
                                                <span className='font-medium'>{user.name}</span>
                                                <span className='text-xs text-foreground/60'>{user.room}</span>
                                            </div>
                                        </TableCell>
                                        <TableCell className='text-center'>
                                            <span className={`font-bold ${getUserBalance(user._id) < 0 ? 'text-destructive' : 'text-success'}`}>
                                                ৳{getUserBalance(user._id).toFixed(2)}
                                            </span>
                                        </TableCell>
                                        <TableCell className='text-center'>৳{monthlyDeposits.toFixed(2)}</TableCell>
                                        <TableCell className='text-center'>
                                            <Button
                                                type='button'
                                                onClick={() => openDepositModal(user)} disabled={monthFinalized}
                                                size='sm'
                                            >
                                                <div className='flex gap-2 items-center'>
                                                    {monthFinalized ? <LockKeyhole size={20} /> : <IoIosAddCircle className='text-2xl' />}
                                                    <p>Deposit</p>
                                                </div>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            }) : (
                                <TableRow>
                                    <TableCell colSpan={4} className='text-center py-12'>
                                        <div className='flex flex-col items-center opacity-10'>
                                            <UserSearch size={56} />
                                            <p className='mt-2 font-black uppercase tracking-[0.2em]'>No results</p>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Recent Deposits */}
                <div className='mt-6'>
                    <div className='flex items-center justify-between gap-3 mb-3'>
                        <h3 className='text-lg font-semibold'>Recent Deposits</h3>
                        {!depositsLoading && recentDeposits.length > 0 && (
                            <span className='text-xs font-semibold uppercase tracking-widest text-foreground/40'>
                                {recentDeposits.length} Deposits
                            </span>
                        )}
                    </div>
                    <div className='overflow-auto max-h-96'>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Member</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Notes</TableHead>
                                    <TableHead></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {depositsLoading ? (
                                    Array.from({ length: 5 }).map((_, index) => (
                                        <DepositRowSkeleton key={index} />
                                    ))
                                ) : recentDeposits.length ? recentDeposits.map((deposit) => (
                                    <TableRow key={deposit._id}>
                                        <TableCell>{format(new Date(deposit.depositDate), 'dd MMM')}</TableCell>
                                        <TableCell>{deposit.userName}</TableCell>
                                        <TableCell className='font-medium'>৳{deposit.amount.toFixed(2)}</TableCell>
                                        <TableCell className='text-xs'>{deposit.notes || '-'}</TableCell>
                                        <TableCell>
                                            <Button
                                                type='button'
                                                variant='ghost'
                                                size='icon-sm'
                                                aria-label={`Delete deposit for ${deposit.userName}`}
                                                onClick={() => handleDeleteDeposit(deposit._id)}
                                                className='text-destructive'
                                            >
                                                <FiTrash2 />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                )) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className='text-center text-foreground/50 py-6'>No deposits recorded</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </div>
            </div>
            <Dialog open={showDepositModal} onOpenChange={setShowDepositModal}>
                <DialogContent className="w-[94vw] max-w-lg">
                    <DialogHeader>
                        <DialogTitle>{editingDeposit ? 'Edit Deposit' : 'Add Deposit'} - {selectedUser?.name}</DialogTitle>
                        <DialogDescription>Enter the deposit month, amount, and optional notes.</DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col gap-3">
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Month</label>
                                <Select
                                    value={selectedDepositMonth}
                                    onValueChange={(monthValue) => {
                                        const depositYear = depositMonth?.split('-')[0] || String(currentYear);
                                        setDepositMonth(depositYear + '-' + monthValue);
                                    }}
                                >
                                    <SelectTrigger className="w-full" aria-label="Deposit month"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                    {depositMonthOptions.map((month) => (
                                        <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Amount (&#2547;)</label>
                                <Input
                                    type="number"
                                    value={depositAmount}
                                    onChange={(event) => setDepositAmount(event.target.value)}
                                    placeholder="Enter amount"
                                />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Notes (Optional)</label>
                            <Textarea
                                value={depositNotes}
                                onChange={(event) => setDepositNotes(event.target.value)}
                                placeholder="Add notes"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={handleDepositSubmit}>
                            {editingDeposit ? 'Update' : 'Add'} Deposit
                        </Button>
                        <Button variant="outline" onClick={() => setShowDepositModal(false)}>
                            Cancel
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default MemberInfoTable
