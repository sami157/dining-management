import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { useState } from 'react';
import { FiEdit2, FiTrash2 } from 'react-icons/fi';
import { format } from 'date-fns';
import { LockKeyhole, PlusCircle, TrendingDown } from 'lucide-react';
import useAxiosSecure from '../../hooks/useAxiosSecure';
import toast from 'react-hot-toast';
import { Button } from '../ui/button';
import { Spinner } from '../ui/spinner';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog';

const currency = (value) => `Tk ${Number(value || 0).toLocaleString(undefined, {
    maximumFractionDigits: 2
})}`;

const CategorySkeleton = () => (
    <div className='flex justify-between py-3 animate-pulse'>
        <div className='animate-pulse bg-muted h-4 w-20'></div>
        <div className='animate-pulse bg-muted h-4 w-14'></div>
    </div>
);

const ExpenseRowSkeleton = () => (
    <TableRow>
        <TableCell><div className='animate-pulse bg-muted h-3 w-12'></div></TableCell>
        <TableCell><div className='animate-pulse bg-muted h-3 w-16'></div></TableCell>
        <TableCell><div className='animate-pulse bg-muted h-3 w-14 ml-auto'></div></TableCell>
        <TableCell><div className='animate-pulse bg-muted h-3 w-14'></div></TableCell>
        <TableCell><div className='animate-pulse bg-muted h-3 w-28'></div></TableCell>
        <TableCell><div className='animate-pulse bg-muted h-7 w-16 ml-auto'></div></TableCell>
    </TableRow>
);

const MonthlyExpense = ({ expensesData, expensesByCategory, monthFinalized, refetchExpenses, isLoading, isRefreshing }) => {
    const axiosSecure = useAxiosSecure();
    const [showExpenseModal, setShowExpenseModal] = useState(false);
    const [expenseData, setExpenseData] = useState({
        date: format(new Date(), 'yyyy-MM-dd'),
        category: '',
        amount: 0,
        description: '',
        person: ''
    });
    const [editingExpense, setEditingExpense] = useState(null);

    const openExpenseModal = (existingExpense = null) => {
        if (existingExpense) {
            setEditingExpense(existingExpense);
            setExpenseData({
                date: format(new Date(existingExpense.date), 'yyyy-MM-dd'),
                category: existingExpense.category,
                amount: existingExpense.amount,
                description: existingExpense.description,
                person: existingExpense.person
            });
        } else {
            setEditingExpense(null);
            setExpenseData({
                date: format(new Date(), 'yyyy-MM-dd'),
                category: 'Bazar',
                amount: 0,
                description: '',
                person: ''
            });
        }
        setShowExpenseModal(true);
    };

    const handleExpenseSubmit = async () => {
        if (!expenseData.amount || expenseData.amount <= 0) {
            toast.error('Please enter a valid amount');
            return;
        }

        if (editingExpense) {
            toast.promise(
                async () => {
                    await axiosSecure.put(`/finance/expenses/${editingExpense._id}`, expenseData);
                    setShowExpenseModal(false);
                    refetchExpenses();
                },
                {
                    loading: 'Updating expense',
                    success: 'Expense updated successfully',
                    error: 'Failed to update expense',
                }
            );
        } else {
            toast.promise(
                async () => {
                    await axiosSecure.post('/finance/expenses/add', {
                        ...expenseData,
                        amount: parseFloat(expenseData.amount)
                    });
                    setShowExpenseModal(false);
                    refetchExpenses();
                },
                {
                    loading: 'Adding expense',
                    success: 'Expense added successfully',
                    error: 'Failed to add expense',
                }
            );
        }
    };

    const handleDeleteExpense = async (expenseId) => {
        toast.promise(
            async () => {
                await axiosSecure.delete(`/finance/expenses/${expenseId}`);
                await refetchExpenses();
            },
            {
                loading: 'Deleting expense',
                success: 'Expense deleted successfully',
                error: 'Failed to delete expense',
            }
        );
    };

    const showDeletePopup = (expenseId) => {
        toast.custom((t) => (
            <div className='flex flex-col gap-4 bg-card drop-shadow-2xl p-4 rounded-2xl'>
                <p className='text-center'>Delete this expense?</p>
                <div className='flex justify-between gap-2 items-center'>
                    <Button type="button" variant="ghost" size="sm" onClick={() => toast.dismiss(t.id)}>
                        Cancel
                    </Button>
                    <Button type="button" variant="destructive" size="sm" onClick={async () => {
                        toast.dismiss(t.id);
                        await handleDeleteExpense(expenseId);
                    }}>
                        Delete
                    </Button>
                </div>
            </div>
        ), { duration: 6000 }, { style: { padding: '0px' } });
    };

    return (
        <div className='flex flex-col gap-5'>
            <section className='rounded-lg border border-border px-4 py-3'>
                <div className='pb-2'>
                    <h2 className='text-sm font-bold tracking-tight'>Expenses by Category</h2>
                    <p className='text-xs text-foreground/50 mt-0.5'>Live category totals for this month.</p>
                </div>
                <div className='divide-y divide-border'>
                    {isLoading ? (
                        Array.from({ length: 4 }).map((_, index) => <CategorySkeleton key={index} />)
                    ) : Object.entries(expensesByCategory).length ? Object.entries(expensesByCategory).map(([category, amount]) => (
                        <div key={category} className='flex items-center justify-between gap-4 py-3'>
                            <div className='flex items-center gap-3 text-foreground/60'>
                                <TrendingDown size={18} />
                                <span className='text-sm capitalize'>{category}</span>
                            </div>
                            <span className='text-sm font-semibold text-destructive'>{currency(amount)}</span>
                        </div>
                    )) : (
                        <p className='py-3 text-sm text-foreground/50'>No expenses recorded.</p>
                    )}
                </div>
            </section>

            <section className='rounded-lg border border-border px-4 py-3'>
                <div className='flex items-start justify-between gap-3 pb-3'>
                    <div>
                        <div className='flex items-center gap-3'>
                            <h2 className='text-sm font-bold tracking-tight'>Expense Log</h2>
                            {isRefreshing && !isLoading && (
                                <span className='flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-foreground/40'>
                                    <Spinner className='size-3 text-primary' />
                                    Updating
                                </span>
                            )}
                        </div>
                        <p className='text-xs text-foreground/50 mt-0.5'>Add and review individual expense records.</p>
                    </div>
                    <Button
                        type="button"
                        onClick={() => openExpenseModal()}
                        disabled={monthFinalized || isLoading}
                        size="sm"
                    >
                        {monthFinalized ? <LockKeyhole size={16} /> : <PlusCircle size={16} />}
                        Expense
                    </Button>
                </div>

                <div className='overflow-x-auto'>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead className='text-right'>Amount</TableHead>
                                <TableHead>Person</TableHead>
                                <TableHead>Description</TableHead>
                                <TableHead className='text-right'>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                Array.from({ length: 6 }).map((_, index) => <ExpenseRowSkeleton key={index} />)
                            ) : expensesData?.length ? expensesData.map((expense) => (
                                <TableRow key={expense._id}>
                                    <TableCell>{format(new Date(expense.date), 'dd MMM')}</TableCell>
                                    <TableCell className='capitalize'>{expense.category}</TableCell>
                                    <TableCell className='text-right font-medium text-destructive'>{currency(expense.amount)}</TableCell>
                                    <TableCell className='text-xs'>{expense.person || '-'}</TableCell>
                                    <TableCell className='text-xs'>{expense.description || '-'}</TableCell>
                                    <TableCell>
                                        <div className='flex justify-end gap-1'>
                                            <Button type="button" variant="ghost" size="xs" onClick={() => openExpenseModal(expense)}>
                                                <FiEdit2 />
                                            </Button>
                                            <Button type="button" variant="ghost" size="xs" className="text-destructive" onClick={() => showDeletePopup(expense._id)}>
                                                <FiTrash2 />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={6} className='text-center text-foreground/50 py-6'>No expenses recorded</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </section>

            <Dialog open={showExpenseModal} onOpenChange={setShowExpenseModal}>
                <DialogContent className="max-w-xl">
                    <DialogHeader>
                        <DialogTitle>{editingExpense ? 'Edit Expense' : 'Add Expense'}</DialogTitle>
                        <DialogDescription>Enter the expense details for this month.</DialogDescription>
                    </DialogHeader>

                    <div className="flex flex-col gap-3">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Date</label>
                            <Input type="date" value={expenseData.date} onChange={(event) => setExpenseData({ ...expenseData, date: event.target.value })} />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Category</label>
                            <Select value={expenseData.category} onValueChange={(category) => setExpenseData({ ...expenseData, category })}>
                                <SelectTrigger className="w-full"><SelectValue placeholder="Select category" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="bazar">Bazar</SelectItem>
                                    <SelectItem value="gas">Gas</SelectItem>
                                    <SelectItem value="transport">Transport</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Amount (Tk)</label>
                            <Input type="number" value={expenseData.amount} onChange={(event) => setExpenseData({ ...expenseData, amount: parseFloat(event.target.value) })} placeholder="Enter amount" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Associated Person</label>
                            <Select value={expenseData.person} onValueChange={(person) => setExpenseData({ ...expenseData, person })}>
                                <SelectTrigger className="w-full"><SelectValue placeholder="Select person" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="jakir">Jakir</SelectItem>
                                    <SelectItem value="sohan">Sohan</SelectItem>
                                    <SelectItem value="kawsar">Kawsar</SelectItem>
                                    <SelectItem value="sifat">Sifat</SelectItem>
                                    <SelectItem value="rashed">Rashed</SelectItem>
                                    <SelectItem value="hamid">Hamid</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium">Description (Optional)</label>
                            <Textarea value={expenseData.description} onChange={(event) => setExpenseData({ ...expenseData, description: event.target.value })} placeholder="Add description" />
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" onClick={handleExpenseSubmit}>{editingExpense ? 'Update' : 'Add'} Expense</Button>
                        <Button type="button" variant="outline" onClick={() => setShowExpenseModal(false)}>Cancel</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default MonthlyExpense;
