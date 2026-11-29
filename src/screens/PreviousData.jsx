import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Spinner } from '../components/ui/spinner';
import { Input } from '../components/ui/input';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format, subMonths } from 'date-fns';
import useAxiosSecure from '../hooks/useAxiosSecure';
import { MonthlySummaryHistory } from '../components/ManagerDashboard/MonthlySummaryHistory';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';

const currency = (value) => `Tk ${Number(value || 0).toLocaleString(undefined, {
  maximumFractionDigits: 0
})}`;

const capitalizeFirstLetter = (value) => {
  if (typeof value !== 'string' || !value) return value;
  return `${value.charAt(0).toUpperCase()}${value.slice(1)}`;
};

const Section = ({ title, description, children }) => (
  <section className='rounded-lg border border-border px-4 py-3'>
    <div className='pb-3'>
      <h2 className='text-sm font-bold tracking-tight'>{title}</h2>
      {description && (
        <p className='text-xs text-foreground/50 mt-0.5'>{description}</p>
      )}
    </div>
    {children}
  </section>
);

const CategorySkeleton = () => (
  <div className='flex items-center justify-between gap-4 py-3 animate-pulse'>
    <div className='animate-pulse bg-muted h-4 w-24'></div>
    <div className='animate-pulse bg-muted h-4 w-16'></div>
  </div>
);

const ExpenseLogSkeleton = () => (
  <div className='flex gap-3 py-2 justify-between animate-pulse'>
    <div className='flex flex-col gap-2 min-w-0'>
      <div className='animate-pulse bg-muted h-3 w-28'></div>
      <div className='animate-pulse bg-muted h-3 w-40'></div>
    </div>
    <div className='animate-pulse bg-muted h-4 w-16'></div>
  </div>
);

const MemberDetailsSkeleton = () => (
  <Section
    title='Member Details'
    description='Finalized member meal cost, fees, deposits, and balances.'
  >
    <div className='mb-4 flex flex-col md:flex-row gap-3 items-center md:justify-between'>
      <div className='animate-pulse bg-muted h-10 w-full sm:max-w-sm rounded-md'></div>
      <div className='animate-pulse bg-muted h-5 w-24'></div>
    </div>
    <div className='space-y-3'>
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className='flex items-center justify-between gap-4 animate-pulse'>
          <div className='animate-pulse bg-muted h-4 w-32'></div>
          <div className='grid grid-cols-3 sm:grid-cols-6 gap-3 w-3/4'>
            {Array.from({ length: 6 }).map((__, valueIndex) => (
              <div key={valueIndex} className='animate-pulse bg-muted h-4 w-full'></div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </Section>
);

const HistoryReportSkeleton = ({ showMemberDetails }) => (
  <>
    <div className='grid grid-cols-1 lg:grid-cols-2 gap-5 items-start'>
      <div className='flex flex-col gap-5 min-w-0'>
        <MonthlySummaryHistory isLoading />

        <Section title='Expenses by Category' description='Category totals for this finalized month.'>
          <div className='divide-y divide-border'>
            {Array.from({ length: 3 }).map((_, index) => <CategorySkeleton key={index} />)}
          </div>
        </Section>
      </div>

      <Section title='Expense Log' description='Individual expense records for audit review.'>
        <div className='divide-y divide-border'>
          {Array.from({ length: 5 }).map((_, index) => <ExpenseLogSkeleton key={index} />)}
        </div>
      </Section>
    </div>

    {showMemberDetails && <MemberDetailsSkeleton />}
  </>
);

const PreviousData = () => {
  const axiosSecure = useAxiosSecure();
  const [currentMonth, setCurrentMonth] = useState(format(subMonths(new Date(), 1), 'yyyy-MM'));
  const [memberSearchTerm, setMemberSearchTerm] = useState('');

  const [selectedYear, setSelectedYear] = useState(currentMonth.split('-')[0]);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth.split('-')[1]);

  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  const monthOptions = [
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

  const handleYearChange = (year) => {
    setSelectedYear(year);
    setCurrentMonth(`${year}-${selectedMonth}`);
  };

  const handleMonthChange = (month) => {
    setSelectedMonth(month);
    setCurrentMonth(`${selectedYear}-${month}`);
  };

  const { data: finalizationData, isLoading: finalizationLoading, isFetching: finalizationFetching } = useQuery({
    queryKey: ['finalization', currentMonth],
    queryFn: async () => {
      const response = await axiosSecure.get(`/finance/finalization/${currentMonth}`);
      return response.data.finalization;
    },
  });

  const monthFinalized = finalizationData?.isFinalized || false;

  const { data: depositsData, isLoading: depositsLoading, isFetching: depositsFetching } = useQuery({
    queryKey: ['deposits', currentMonth],
    queryFn: async () => {
      const response = await axiosSecure.get(`/finance/deposits?month=${currentMonth}`);
      return response.data.deposits;
    },
  });

  const { data: expensesData, isLoading: expensesLoading, isFetching: expensesFetching } = useQuery({
    queryKey: ['expenses', currentMonth],
    queryFn: async () => {
      const [year, month] = currentMonth.split('-');
      const startDate = `${year}-${month}-01`;
      const lastDay = new Date(year, month, 0).getDate();
      const endDate = `${year}-${month}-${lastDay}`;

      const response = await axiosSecure.get(`/finance/expenses?startDate=${startDate}&endDate=${endDate}`);
      return response.data.expenses;
    },
  });

  const totalExpenses = expensesData?.reduce((sum, exp) => sum + exp.amount, 0) || 0;
  const expensesByCategory = expensesData?.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {}) || {};

  const { data: usersData, isLoading: usersLoading, isFetching: usersFetching } = useQuery({
    queryKey: ['allUsers'],
    queryFn: async () => {
      const response = await axiosSecure.get('/users');
      return response.data.users;
    },
  });

  const finalizedById = finalizationData?.finalizedBy?._id
    || finalizationData?.finalizedBy?.id
    || finalizationData?.finalizedBy
    || finalizationData?.finalizedByUserId
    || finalizationData?.finalizedById;
  const finalizedByUser = (usersData || []).find((user) => user._id?.toString() === finalizedById?.toString());
  const finalizedByName = finalizationData?.finalizedBy?.name
    || finalizationData?.finalizedByName
    || finalizedByUser?.name
    || finalizedByUser?.email
    || finalizedById;

  const reportLoading = finalizationLoading || (monthFinalized && (depositsLoading || expensesLoading || usersLoading));
  const reportRefreshing = finalizationFetching || depositsFetching || expensesFetching || usersFetching;

  const memberDetails = finalizationData?.memberDetails || [];
  const normalizedMemberSearch = memberSearchTerm.trim().toLowerCase();
  const filteredMemberDetails = memberDetails.filter((member) => {
    if (!normalizedMemberSearch) return true;

    const currentUser = (usersData || []).find(
      user => user._id?.toString() === member.userId?.toString()
    );
    const room = currentUser?.room?.toString().toLowerCase() || '';
    const building = currentUser?.building?.toLowerCase() || '';
    const buildingRoom = `${building.slice(0, 1)}-${room}`;

    return (
      member.userName?.toLowerCase().includes(normalizedMemberSearch)
      || room.includes(normalizedMemberSearch)
      || building.includes(normalizedMemberSearch)
      || buildingRoom.includes(normalizedMemberSearch)
    );
  });

  return (
    <div className='p-4 md:p-6'>
      <div className='max-w-7xl mx-auto flex flex-col gap-5'>
        <div className='flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4'>
          <div>
            <div className='flex items-center gap-4'>
              <h1 className='text-2xl font-bold tracking-tight'>Previous Data</h1>
              {reportRefreshing && !reportLoading && monthFinalized && (
                <Spinner className='size-4 text-primary' label='Loading historical data' />
              )}
            </div>
            <p className='text-sm text-foreground/50'>Review finalized monthly finance history and member balances.</p>
          </div>

          <div className='flex gap-3'>
            <div>
              <label className='block text-sm font-medium py-1'>
                <span className='text-xs'>Year</span>
              </label>
              <Select
                value={selectedYear}
                onValueChange={handleYearChange}
              >
                <SelectTrigger aria-label="Select year"><SelectValue /></SelectTrigger>
                <SelectContent>
                {yearOptions.map(year => (
                  <SelectItem key={year} value={String(year)}>{year}</SelectItem>
                ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className='block text-sm font-medium py-1'>
                <span className='text-xs'>Month</span>
              </label>
              <Select
                value={selectedMonth}
                onValueChange={handleMonthChange}
              >
                <SelectTrigger aria-label="Select month"><SelectValue /></SelectTrigger>
                <SelectContent>
                {monthOptions.map(month => (
                  <SelectItem key={month.value} value={month.value}>{month.label}</SelectItem>
                ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>



        {reportLoading ? (
          <HistoryReportSkeleton
            showMemberDetails={finalizationLoading || Boolean(finalizationData?.memberDetails?.length)}
          />
        ) : !monthFinalized ? (
          <div className='rounded-lg border border-dashed border-border px-4 py-10 text-center'>
            <p className='text-sm font-semibold'>No finalized data found for {format(new Date(`${currentMonth}-01`), 'MMMM yyyy')}</p>
            <p className='text-xs text-foreground/50 mt-1'>Previous data is available after management finalizes a month.</p>
          </div>
        ) : (
          <>
            <div className='grid grid-cols-1 lg:grid-cols-2 gap-5 items-start'>
              <div className='flex flex-col gap-5 min-w-0'>
                <MonthlySummaryHistory
                  totalExpenses={totalExpenses}
                  depositsData={depositsData}
                  finalizationData={finalizationData}
                  finalizedByName={finalizedByName}
                  isLoading={false}
                />

                <Section title='Expenses by Category' description='Category totals for this finalized month.'>
                  <div className='divide-y divide-border'>
                    {Object.entries(expensesByCategory).length ? Object.entries(expensesByCategory).map(([category, amount]) => (
                      <div key={category} className='flex items-center justify-between gap-4 py-3'>
                        <span className='text-sm capitalize text-foreground/60'>{category}</span>
                        <span className='text-sm font-semibold text-destructive'>{currency(amount)}</span>
                      </div>
                    )) : (
                      <p className='py-3 text-sm text-foreground/50'>No expenses recorded.</p>
                    )}
                  </div>
                </Section>
              </div>

              <Section title='Expense Log' description='Individual expense records for audit review.'>
                <div className='divide-y divide-border'>
                  {expensesData?.length ? expensesData.map((expense) => (
                    <div key={expense._id} className='max-w-[96vw] flex gap-3 py-1 justify-between'>
                      <div className='space-x-2'>
                        <div className='min-w-0'>
                          <span className='text-xs text-foreground/50 w-12'>
                            {format(new Date(expense.date), 'dd MMM')}
                            <span className='text-sm ml-2 font-black text-destructive'>
                              {capitalizeFirstLetter(expense.category)}
                            </span>
                          </span>
                          {/* <p className='text-sm capitalize wrap-break-word'>{expense.category}</p> */}
                          {
                            expense.description
                            && <p className='text-xs text-foreground/60 wrap-break-word'>
                              {expense.description}
                            </p>
                          }
                        </div>
                      </div>
                      <span className='text-sm font-semibold text-destructive text-right whitespace-nowrap'>{currency(expense.amount)}</span>
                    </div>
                  )) : (
                    <p className='py-6 text-center text-sm text-foreground/50'>No expenses recorded.</p>
                  )}
                </div>
              </Section>
            </div>

            {finalizationData?.memberDetails?.length > 0 && (
              <Section
                title='Member Details'
                description='Finalized member meal cost, fees, deposits, and balances.'>
                <div className='mb-4 flex flex-col md:flex-row gap-3 items-center md:justify-between'>
                  <Input
                    type='text'
                    placeholder='Search by Name/Room..'
                    className='w-full sm:max-w-sm bg-muted/70 border-border tracking-tight h-10 text-sm'
                    value={memberSearchTerm}
                    onChange={(e) => setMemberSearchTerm(e.target.value)}
                  />
                  <span className='text-sm font-semibold opacity-40 uppercase tracking-widest'>
                    <span className='font-black text-lg'>{filteredMemberDetails.length}</span> Members
                  </span>
                </div>
                <div className='hidden md:block max-h-[70vh] overflow-y-auto'>
                  <Table>
                    <colgroup>
                      <col className='w-[22%]' />
                      <col className='w-[8%]' />
                      <col className='w-[14%]' />
                      <col className='w-[14%]' />
                      <col className='w-[14%]' />
                      <col className='w-[14%]' />
                      <col className='w-[14%]' />
                    </colgroup>
                    <TableHeader>
                      <TableRow>
                        <TableHead className='sticky top-0 z-10 bg-card/20 backdrop-blur-md'>Name</TableHead>
                        <TableHead className='sticky top-0 z-10 bg-card/20 backdrop-blur-md text-center'>Meals</TableHead>
                        <TableHead className='sticky top-0 z-10 bg-card/20 backdrop-blur-md text-right'>Deposits</TableHead>
                        <TableHead className='sticky top-0 z-10 bg-card/20 backdrop-blur-md text-right'>Meal Cost</TableHead>
                        <TableHead className='sticky top-0 z-10 bg-card/20 backdrop-blur-md text-right'>Mosque Fee</TableHead>
                        <TableHead className='sticky top-0 z-10 bg-card/20 backdrop-blur-md text-right'>Prev. Balance</TableHead>
                        <TableHead className='sticky top-0 z-10 bg-card/20 backdrop-blur-md text-right'>New Balance</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredMemberDetails.length ? filteredMemberDetails.map((member) => (
                        <TableRow key={member.userId}>
                          <TableCell className='font-semibold wrap-break-word whitespace-normal'>{member.userName}</TableCell>
                          <TableCell className='text-center wrap-break-word'>{member.totalMeals}</TableCell>
                          <TableCell className='text-right text-success wrap-break-word'>{currency(member.totalDeposits)}</TableCell>
                          <TableCell className='text-right text-destructive wrap-break-word'>{currency(member.mealCost)}</TableCell>
                          <TableCell className='text-right text-destructive wrap-break-word'>{currency(member.mosqueFee)}</TableCell>
                          <TableCell className={`text-right wrap-break-word ${member.previousBalance >= 0 ? 'text-success' : 'text-destructive'}`}>
                            {currency(member.previousBalance)}
                          </TableCell>
                          <TableCell className={`text-right font-bold wrap-break-word ${member.newBalance >= 0 ? 'text-success' : 'text-destructive'}`}>
                            {currency(member.newBalance)}
                          </TableCell>
                        </TableRow>
                      )) : (
                        <TableRow>
                          <TableCell colSpan={7} className='py-8 text-center text-sm text-foreground/50'>No members found.</TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4 md:hidden'>
                  {filteredMemberDetails.length ? filteredMemberDetails.map((member) => (
                    <article key={member.userId} className='rounded-xl bg-muted p-3'>
                      <div className='flex items-start justify-between mb-2 gap-3'>
                        <p className='text-lg font-bold wrap-break-word min-w-0'>{member.userName}</p>
                      </div>
                      <dl className='grid grid-cols-3 gap-x-6 gap-y-2 text-sm'>
                        <div>
                          <dt className='text-foreground/50'>Meals</dt>
                          <dd className='font-medium'>{member.totalMeals}</dd>
                        </div>
                        <div>
                          <dt className='text-foreground/50'>Deposits</dt>
                          <dd className='font-medium text-success'>{currency(member.totalDeposits)}</dd>
                        </div>
                        <div>
                          <dt className='text-foreground/50'>Meal Cost</dt>
                          <dd className='font-medium text-destructive'>{currency(member.mealCost)}</dd>
                        </div>
                        <div>
                          <dt className='text-foreground/50'>Mosque Fee</dt>
                          <dd className='font-medium text-destructive'>{currency(member.mosqueFee)}</dd>
                        </div>
                        <div>
                          <dt className='text-foreground/50'>Prev. Balance</dt>
                          <dd className={`font-medium ${member.previousBalance >= 0 ? 'text-success' : 'text-destructive'}`}>
                            {currency(member.previousBalance)}
                          </dd>
                        </div>
                        <div>
                          <dt className='text-foreground/50'>New Balance</dt>
                          <dd className={`font-bold ${member.newBalance >= 0 ? 'text-success' : 'text-destructive'}`}>
                            {currency(member.newBalance)}
                          </dd>
                        </div>
                      </dl>
                    </article>
                  )) : (
                    <p className='col-span-full py-8 text-center text-sm text-foreground/50'>No members found.</p>
                  )}
                </div>
              </Section>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PreviousData;
