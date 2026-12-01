import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import {
    Wallet,
    TrendingUp,
    TrendingDown,
    PiggyBank,
    ArrowUpRight,
    ArrowDownRight,
    RefreshCw,
    Plus,
    ArrowRight,
} from "lucide-react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    PieChart,
    Pie,
    Cell,
    Legend,
} from "recharts";

import { getDashboard } from "../../api/dashboardApi";
import { getYearlyReport } from "../../api/reportApi";
import { getApiErrorMessage } from "../../api/axiosConfig";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

import StatCard from "../../components/common/StatCard";
import ProgressBar from "../../components/common/ProgressBar";
import Loading from "../../components/common/Loading";
import ErrorMessage from "../../components/common/ErrorMessage";

const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
};

function ChartTooltip({ active, payload, label }) {
    if (!active || !payload || payload.length === 0) return null;

    return (
        <div
            className="rounded-[10px] border px-3.5 py-2.5 text-xs shadow-md"
            style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-color)",
                color: "var(--text-primary)",
            }}
        >
            {label && (
                <p className="font-semibold mb-1.5" style={{ color: "var(--text-primary)" }}>
                    {label}
                </p>
            )}
            <div className="space-y-1">
                {payload.map((entry) => (
                    <div key={entry.name} className="flex items-center justify-between gap-4">
                        <span className="flex items-center gap-1.5" style={{ color: "var(--text-secondary)" }}>
                            <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: entry.color }}
                            />
                            {entry.name}
                        </span>
                        <span className="font-semibold tabular-nums">
                            {formatCurrency(entry.value)}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function Dashboard() {
    const { user } = useAuth();
    const { isDark } = useTheme();

    const [data, setData] = useState(null);
    const [yearlyTrends, setYearlyTrends] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const currentYear = new Date().getFullYear();
    const currentMonthLabel = new Date().toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
    });

    const chartPalette = useMemo(
        () => ({
            income: isDark ? "#8EBB91" : "#66866C",
            expense: isDark ? "#E18A7B" : "#C66F60",
            accent: isDark ? "#D69A78" : "#B86E4B",
            sage: isDark ? "#A4B395" : "#87947A",
            warning: isDark ? "#D9B46F" : "#C69A52",
            grid: isDark ? "#3A3C34" : "#E8E1D5",
            axis: isDark ? "#A7A394" : "#858073",
            pie: isDark
                ? ["#D69A78", "#8EBB91", "#A4B395", "#D9B46F", "#E18A7B", "#8F8B7E"]
                : ["#B86E4B", "#66866C", "#87947A", "#C69A52", "#C66F60", "#858073"],
        }),
        [isDark]
    );

    const fetchDashboard = async () => {
        try {
            const [dashResult, yearlyResult] = await Promise.all([
                getDashboard(),
                getYearlyReport(currentYear).catch(() => null),
            ]);
            setError("");
            setData(dashResult);
            setYearlyTrends(
                Array.isArray(yearlyResult?.monthlyTrends)
                    ? yearlyResult.monthlyTrends.map((m) => ({
                          monthName: m.monthName,
                          expenses: Number(m.expenses || 0),
                          income: Number(m.income || 0),
                      }))
                    : []
            );
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to load dashboard. Please try again."));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        Promise.all([
            getDashboard(),
            getYearlyReport(currentYear).catch(() => null),
        ])
            .then(([dashResult, yearlyResult]) => {
                if (!active) return;
                setError("");
                setData(dashResult);
                setYearlyTrends(
                    Array.isArray(yearlyResult?.monthlyTrends)
                        ? yearlyResult.monthlyTrends.map((m) => ({
                              monthName: m.monthName,
                              expenses: Number(m.expenses || 0),
                              income: Number(m.income || 0),
                          }))
                        : []
                );
            })
            .catch((err) => {
                if (!active) return;
                setError(
                    getApiErrorMessage(err, "Unable to load dashboard. Please try again.")
                );
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [currentYear]);

    if (loading) {
        return <Loading message="Loading your financial overview..." />;
    }

    if (error) {
        return (
            <div className="wm-card p-8 text-center space-y-4">
                <ErrorMessage message={error} />
                <button
                    type="button"
                    onClick={fetchDashboard}
                    className="wm-btn wm-btn-primary"
                >
                    <RefreshCw size={16} />
                    Try again
                </button>
            </div>
        );
    }

    const categoryData = (data?.categoryExpenses || [])
        .map((item) => ({
            name: item.categoryName,
            amount: Number(item.totalAmount || 0),
        }))
        .filter((item) => item.amount > 0);

    const comparisonData = [
        {
            name: currentMonthLabel,
            income: Number(data?.monthlyIncome || 0),
            expenses: Number(data?.monthlyExpenses || 0),
        },
    ];

    const hasComparisonData =
        Number(data?.monthlyIncome || 0) > 0 || Number(data?.monthlyExpenses || 0) > 0;

    const hasTrendData = yearlyTrends.some((t) => t.expenses > 0 || t.income > 0);

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p
                        className="text-xs font-medium uppercase tracking-wider"
                        style={{ color: "var(--accent-primary)" }}
                    >
                        {currentMonthLabel}
                    </p>
                    <h1
                        className="mt-1 text-2xl sm:text-3xl font-semibold"
                        style={{ color: "var(--text-primary)" }}
                    >
                        {getGreeting()}
                        {user?.name ? `, ${user.name.split(" ")[0]}` : ""}
                    </h1>
                    <p
                        className="mt-1 text-sm"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Here is a calm summary of your balances, cash flow, and goals.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                    <button
                        type="button"
                        onClick={fetchDashboard}
                        className="wm-btn wm-btn-secondary"
                    >
                        <RefreshCw size={15} />
                        Refresh
                    </button>
                    <Link to="/transactions" className="wm-btn wm-btn-primary">
                        <Plus size={16} />
                        Add Transaction
                    </Link>
                </div>
            </div>

            {/* Financial Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                <StatCard
                    title="Total Balance"
                    amount={data?.totalBalance}
                    icon={Wallet}
                    tone="accent"
                    description="Across all accounts"
                />
                <StatCard
                    title="Total Income"
                    amount={data?.monthlyIncome}
                    icon={TrendingUp}
                    tone="income"
                    valueColor="var(--color-income)"
                    description="Received this month"
                />
                <StatCard
                    title="Total Expenses"
                    amount={data?.monthlyExpenses}
                    icon={TrendingDown}
                    tone="expense"
                    valueColor="var(--color-expense)"
                    description="Spent this month"
                />
                <StatCard
                    title="Monthly Savings"
                    amount={data?.monthlySavings}
                    icon={PiggyBank}
                    tone="sage"
                    description="Income minus expenses"
                />
            </div>

            {/* Primary Charts: Income vs Expense & Category Breakdown */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <div className="wm-card p-6">
                    <div className="mb-5">
                        <h2
                            className="text-base font-semibold"
                            style={{ color: "var(--text-primary)" }}
                        >
                            Income vs Expenses
                        </h2>
                        <p
                            className="text-xs mt-0.5"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            Current month comparison
                        </p>
                    </div>

                    <div className="h-72">
                        {!hasComparisonData ? (
                            <div
                                className="h-full flex items-center justify-center text-sm"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                No income or expense data for this month yet.
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={comparisonData} barGap={24}>
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke={chartPalette.grid}
                                    />
                                    <XAxis
                                        dataKey="name"
                                        tick={{ fill: chartPalette.axis, fontSize: 12 }}
                                        axisLine={{ stroke: chartPalette.grid }}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tick={{ fill: chartPalette.axis, fontSize: 12 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip content={<ChartTooltip />} />
                                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                                    <Bar
                                        dataKey="income"
                                        name="Income"
                                        fill={chartPalette.income}
                                        radius={[6, 6, 0, 0]}
                                        maxBarSize={68}
                                    />
                                    <Bar
                                        dataKey="expenses"
                                        name="Expenses"
                                        fill={chartPalette.expense}
                                        radius={[6, 6, 0, 0]}
                                        maxBarSize={68}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                <div className="wm-card p-6">
                    <div className="mb-5">
                        <h2
                            className="text-base font-semibold"
                            style={{ color: "var(--text-primary)" }}
                        >
                            Expense Category Breakdown
                        </h2>
                        <p
                            className="text-xs mt-0.5"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            Distribution across spending categories
                        </p>
                    </div>

                    <div className="h-72">
                        {categoryData.length === 0 ? (
                            <div
                                className="h-full flex items-center justify-center text-sm"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                No expense data available yet.
                            </div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={categoryData}
                                        dataKey="amount"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={92}
                                        innerRadius={56}
                                        paddingAngle={3}
                                    >
                                        {categoryData.map((item, index) => (
                                            <Cell
                                                key={item.name}
                                                fill={
                                                    chartPalette.pie[
                                                        index % chartPalette.pie.length
                                                    ]
                                                }
                                            />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<ChartTooltip />} />
                                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>
            </div>

            {/* Monthly Spending Trend */}
            <div className="wm-card p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                    <div>
                        <h2
                            className="text-base font-semibold"
                            style={{ color: "var(--text-primary)" }}
                        >
                            Monthly Spending Trend ({currentYear})
                        </h2>
                        <p
                            className="text-xs mt-0.5"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            Monthly expenses vs income over the year
                        </p>
                    </div>
                    <Link
                        to="/reports"
                        className="inline-flex items-center gap-1 text-xs font-medium"
                        style={{ color: "var(--accent-primary)" }}
                    >
                        Full Reports
                        <ArrowRight size={14} />
                    </Link>
                </div>

                <div className="h-72">
                    {!hasTrendData ? (
                        <div
                            className="h-full flex items-center justify-center text-sm"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            No monthly trend data recorded for {currentYear} yet.
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={yearlyTrends}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                    stroke={chartPalette.grid}
                                />
                                <XAxis
                                    dataKey="monthName"
                                    tick={{ fill: chartPalette.axis, fontSize: 12 }}
                                    axisLine={{ stroke: chartPalette.grid }}
                                    tickLine={false}
                                />
                                <YAxis
                                    tick={{ fill: chartPalette.axis, fontSize: 12 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <Tooltip content={<ChartTooltip />} />
                                <Legend wrapperStyle={{ fontSize: "12px" }} />
                                <Area
                                    type="monotone"
                                    dataKey="income"
                                    name="Income"
                                    stroke={chartPalette.income}
                                    fill={chartPalette.income}
                                    fillOpacity={0.14}
                                    strokeWidth={2}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="expenses"
                                    name="Expenses"
                                    stroke={chartPalette.expense}
                                    fill={chartPalette.expense}
                                    fillOpacity={0.14}
                                    strokeWidth={2}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>

            {/* Recent Transactions & Budget Overview */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                <div className="wm-card p-6">
                    <div className="flex items-center justify-between gap-3 mb-5">
                        <h2
                            className="text-base font-semibold"
                            style={{ color: "var(--text-primary)" }}
                        >
                            Recent Transactions
                        </h2>
                        <Link
                            to="/transactions"
                            className="inline-flex items-center gap-1 text-xs font-medium"
                            style={{ color: "var(--accent-primary)" }}
                        >
                            View All
                            <ArrowRight size={14} />
                        </Link>
                    </div>

                    {(data?.recentTransactions || []).length === 0 ? (
                        <p
                            className="text-sm py-10 text-center"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            No transactions recorded yet.
                        </p>
                    ) : (
                        <div className="divide-y" style={{ borderColor: "var(--border-color)" }}>
                            {data.recentTransactions.map((tx) => {
                                const isIncome = tx.transactionType === "INCOME";

                                return (
                                    <div
                                        key={tx.id}
                                        className="flex items-center justify-between gap-3 py-3.5 first:pt-0 last:pb-0"
                                        style={{ borderColor: "var(--border-color)" }}
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div
                                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]"
                                                style={{
                                                    backgroundColor: isIncome
                                                        ? "var(--color-income-soft)"
                                                        : "var(--color-expense-soft)",
                                                    color: isIncome
                                                        ? "var(--color-income)"
                                                        : "var(--color-expense)",
                                                }}
                                            >
                                                {isIncome ? (
                                                    <ArrowDownRight size={17} />
                                                ) : (
                                                    <ArrowUpRight size={17} />
                                                )}
                                            </div>

                                            <div className="min-w-0">
                                                <p
                                                    className="text-sm font-medium truncate"
                                                    style={{ color: "var(--text-primary)" }}
                                                >
                                                    {tx.description || tx.categoryName}
                                                </p>
                                                <p
                                                    className="text-xs truncate"
                                                    style={{ color: "var(--text-secondary)" }}
                                                >
                                                    {tx.categoryName} · {formatDate(tx.transactionDate)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="text-right shrink-0">
                                            <p
                                                className="text-sm font-semibold tabular-nums"
                                                style={{
                                                    color: isIncome
                                                        ? "var(--color-income)"
                                                        : "var(--color-expense)",
                                                }}
                                            >
                                                {isIncome ? "+" : "-"}
                                                {formatCurrency(tx.amount)}
                                            </p>
                                            <span
                                                className="text-[11px]"
                                                style={{ color: "var(--text-secondary)" }}
                                            >
                                                {tx.transactionType}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                <div className="wm-card p-6">
                    <div className="flex items-center justify-between gap-3 mb-5">
                        <h2
                            className="text-base font-semibold"
                            style={{ color: "var(--text-primary)" }}
                        >
                            Budget Overview
                        </h2>
                        <Link
                            to="/budgets"
                            className="inline-flex items-center gap-1 text-xs font-medium"
                            style={{ color: "var(--accent-primary)" }}
                        >
                            Manage
                            <ArrowRight size={14} />
                        </Link>
                    </div>

                    {(data?.budgets || []).length === 0 ? (
                        <p
                            className="text-sm py-10 text-center"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            No budgets created yet.
                        </p>
                    ) : (
                        <div className="space-y-5">
                            {data.budgets.map((budget) => {
                                const percentage = Math.max(
                                    0,
                                    Number(budget.percentageUsed || 0)
                                );
                                const barColor =
                                    budget.status === "EXCEEDED"
                                        ? "var(--color-expense)"
                                        : budget.status === "WARNING"
                                            ? "var(--color-warning)"
                                            : "var(--accent-primary)";

                                return (
                                    <div key={budget.id} className="space-y-2">
                                        <div className="flex justify-between gap-3">
                                            <span
                                                className="text-sm font-medium"
                                                style={{ color: "var(--text-primary)" }}
                                            >
                                                {budget.categoryName}
                                            </span>
                                            <span
                                                className="text-xs tabular-nums"
                                                style={{ color: "var(--text-secondary)" }}
                                            >
                                                {formatCurrency(budget.spentAmount)} /{" "}
                                                {formatCurrency(budget.budgetAmount)}
                                            </span>
                                        </div>

                                        <ProgressBar percentage={percentage} color={barColor} />

                                        <p
                                            className="text-xs tabular-nums"
                                            style={{ color: "var(--text-secondary)" }}
                                        >
                                            {percentage.toFixed(1)}% used
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Savings Goals */}
            <div className="wm-card p-6">
                <div className="flex items-center justify-between gap-3 mb-5">
                    <h2
                        className="text-base font-semibold"
                        style={{ color: "var(--text-primary)" }}
                    >
                        Savings Goals
                    </h2>
                    <Link
                        to="/savings"
                        className="inline-flex items-center gap-1 text-xs font-medium"
                        style={{ color: "var(--accent-primary)" }}
                    >
                        View All
                        <ArrowRight size={14} />
                    </Link>
                </div>

                {(data?.savingsGoals || []).length === 0 ? (
                    <p
                        className="text-sm py-8 text-center"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        You haven&apos;t created any savings goals yet.
                    </p>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {data.savingsGoals.map((goal) => {
                            const percentage = Math.max(
                                0,
                                Number(goal.percentageCompleted || 0)
                            );

                            return (
                                <div
                                    key={goal.id}
                                    className="rounded-[12px] border p-4 space-y-3"
                                    style={{
                                        borderColor: "var(--border-color)",
                                        backgroundColor: "var(--bg-main)",
                                    }}
                                >
                                    <div className="flex justify-between items-start gap-2">
                                        <h3
                                            className="font-medium text-sm"
                                            style={{ color: "var(--text-primary)" }}
                                        >
                                            {goal.goalName}
                                        </h3>
                                        <PiggyBank
                                            size={18}
                                            style={{ color: "var(--accent-secondary)" }}
                                        />
                                    </div>

                                    <p
                                        className="text-xs tabular-nums"
                                        style={{ color: "var(--text-secondary)" }}
                                    >
                                        {formatCurrency(goal.savedAmount)} saved of{" "}
                                        {formatCurrency(goal.targetAmount)}
                                    </p>

                                    <ProgressBar
                                        percentage={percentage}
                                        color="var(--accent-secondary)"
                                    />

                                    <p
                                        className="text-xs font-medium tabular-nums"
                                        style={{ color: "var(--accent-secondary)" }}
                                    >
                                        {percentage.toFixed(1)}% completed
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
