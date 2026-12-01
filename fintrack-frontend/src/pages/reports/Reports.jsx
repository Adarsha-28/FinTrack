import { useEffect, useState, useMemo, useCallback } from "react";
import {
    TrendingUp,
    TrendingDown,
    PiggyBank,
    Percent,
    ChartNoAxesCombined,
    RefreshCw,
    Download,
} from "lucide-react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    PieChart,
    Pie,
    Cell,
} from "recharts";

import {
    getMonthlyReport,
    getYearlyReport,
    getCategoryReport,
} from "../../api/reportApi";
import { getApiErrorMessage } from "../../api/axiosConfig";
import { useTheme } from "../../context/ThemeContext";
import { formatCurrency } from "../../utils/formatCurrency";

import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import Loading from "../../components/common/Loading";
import ErrorMessage from "../../components/common/ErrorMessage";

const MONTHS = [
    { value: 1, label: "January" },
    { value: 2, label: "February" },
    { value: 3, label: "March" },
    { value: 4, label: "April" },
    { value: 5, label: "May" },
    { value: 6, label: "June" },
    { value: 7, label: "July" },
    { value: 8, label: "August" },
    { value: 9, label: "September" },
    { value: 10, label: "October" },
    { value: 11, label: "November" },
    { value: 12, label: "December" },
];

const pad2 = (n) => String(n).padStart(2, "0");

function ReportTooltip({ active, payload, label }) {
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
            {label && <p className="font-semibold mb-1.5">{label}</p>}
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

export default function Reports() {
    const { isDark } = useTheme();
    const now = new Date();
    const [month, setMonth] = useState(now.getMonth() + 1);
    const [year, setYear] = useState(now.getFullYear());

    const defaultStart = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-01`;
    const defaultEnd = now.toISOString().split("T")[0];

    const [startDate, setStartDate] = useState(defaultStart);
    const [endDate, setEndDate] = useState(defaultEnd);

    const [monthlyReport, setMonthlyReport] = useState(null);
    const [yearlyReport, setYearlyReport] = useState(null);
    const [categoryReport, setCategoryReport] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const chartPalette = useMemo(
        () => ({
            income: isDark ? "#8EBB91" : "#66866C",
            expense: isDark ? "#E18A7B" : "#C66F60",
            accent: isDark ? "#D69A78" : "#B86E4B",
            grid: isDark ? "#3A3C34" : "#E8E1D5",
            axis: isDark ? "#A7A394" : "#858073",
            pie: isDark
                ? ["#D69A78", "#8EBB91", "#A4B395", "#D9B46F", "#E18A7B", "#8F8B7E"]
                : ["#B86E4B", "#66866C", "#87947A", "#C69A52", "#C66F60", "#858073"],
        }),
        [isDark]
    );

    const yearOptions = useMemo(() => {
        const cur = new Date().getFullYear();
        const list = [];
        for (let y = cur - 4; y <= cur + 1; y++) {
            list.push(y);
        }
        return list;
    }, []);

    const fetchReports = useCallback(async () => {
        if (startDate && endDate && startDate > endDate) {
            setError("Start date cannot be after end date.");
            return;
        }

        setLoading(true);
        setError("");
        try {
            const [monthly, yearly, categories] = await Promise.all([
                getMonthlyReport(month, year),
                getYearlyReport(year),
                getCategoryReport(startDate, endDate),
            ]);

            setMonthlyReport(monthly);
            setYearlyReport(yearly);
            setCategoryReport(categories);
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to load financial reports."));
        } finally {
            setLoading(false);
        }
    }, [month, year, startDate, endDate]);

    useEffect(() => {
        let active = true;
        if (startDate && endDate && startDate > endDate) {
            return;
        }

        Promise.all([
            getMonthlyReport(month, year),
            getYearlyReport(year),
            getCategoryReport(startDate, endDate),
        ])
            .then(([monthly, yearly, categories]) => {
                if (!active) return;
                setError("");
                setMonthlyReport(monthly);
                setYearlyReport(yearly);
                setCategoryReport(categories);
            })
            .catch((err) => {
                if (!active) return;
                setError(getApiErrorMessage(err, "Unable to load financial reports."));
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [month, year, startDate, endDate]);

    const yearlyTrendsData = useMemo(() => {
        if (!yearlyReport?.monthlyTrends) return [];
        return yearlyReport.monthlyTrends.map((item) => ({
            monthName: item.monthName,
            income: Number(item.income || 0),
            expenses: Number(item.expenses || 0),
            savings: Number(item.savings || 0),
        }));
    }, [yearlyReport]);

    const hasYearlyActivity = useMemo(
        () =>
            yearlyTrendsData.some(
                (m) => m.income > 0 || m.expenses > 0 || m.savings !== 0
            ),
        [yearlyTrendsData]
    );

    const categoryData = useMemo(() => {
        if (!categoryReport?.categories) return [];
        return categoryReport.categories
            .map((c) => ({
                name: c.categoryName,
                amount: Number(c.totalAmount || 0),
                percentage: Number(c.percentage || 0),
            }))
            .filter((c) => c.amount > 0);
    }, [categoryReport]);

    const selectedMonthLabel =
        MONTHS.find((m) => m.value === Number(month))?.label || month;

    const handleExportCsv = () => {
        const rows = [
            ["FinTrack Financial Report", `${selectedMonthLabel} ${year}`],
            [],
            ["Monthly Summary"],
            ["Total Income", monthlyReport?.totalIncome ?? 0],
            ["Total Expenses", monthlyReport?.totalExpenses ?? 0],
            ["Net Savings", monthlyReport?.netSavings ?? 0],
            ["Savings Rate (%)", Number(monthlyReport?.savingsRate ?? 0).toFixed(1)],
            [],
            [`Yearly Trends (${year})`],
            ["Month", "Income", "Expenses", "Savings"],
            ...yearlyTrendsData.map((m) => [m.monthName, m.income, m.expenses, m.savings]),
            [],
            [`Category Expenses (${startDate} to ${endDate})`],
            ["Category", "Amount", "Percentage (%)"],
            ...categoryData.map((c) => [c.name, c.amount, c.percentage.toFixed(1)]),
        ];

        const csv = rows.map((r) => r.join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `fintrack-report-${year}-${pad2(month)}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-7">
            <PageHeader
                title="Reports & Analytics"
                subtitle="Analyze monthly performance, yearly trends, and category-wise spending."
                action={
                    <>
                        <button
                            type="button"
                            onClick={handleExportCsv}
                            disabled={loading}
                            className="wm-btn wm-btn-secondary"
                        >
                            <Download size={15} />
                            Export CSV
                        </button>
                        <button
                            type="button"
                            onClick={fetchReports}
                            className="wm-btn wm-btn-primary"
                        >
                            <RefreshCw size={15} />
                            Refresh
                        </button>
                    </>
                }
            />

            {/* Filters */}
            <div className="wm-card p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                        <label
                            className="block text-xs font-medium mb-1.5"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            Month (Monthly Report)
                        </label>
                        <select
                            value={month}
                            onChange={(e) => setMonth(Number(e.target.value))}
                            className="wm-select"
                        >
                            {MONTHS.map((m) => (
                                <option key={m.value} value={m.value}>
                                    {m.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            className="block text-xs font-medium mb-1.5"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            Year (Monthly &amp; Yearly)
                        </label>
                        <select
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                            className="wm-select"
                        >
                            {yearOptions.map((y) => (
                                <option key={y} value={y}>
                                    {y}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label
                            className="block text-xs font-medium mb-1.5"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            Category Start Date
                        </label>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="wm-input"
                        />
                    </div>

                    <div>
                        <label
                            className="block text-xs font-medium mb-1.5"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            Category End Date
                        </label>
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="wm-input"
                        />
                    </div>
                </div>
            </div>

            <ErrorMessage message={error} />

            {loading ? (
                <Loading message="Generating financial reports..." />
            ) : (
                <>
                    {/* Monthly Report Summary */}
                    <div>
                        <h2
                            className="text-base font-semibold mb-3"
                            style={{ color: "var(--text-primary)" }}
                        >
                            Monthly Summary — {selectedMonthLabel} {year}
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                            <StatCard
                                title="Monthly Income"
                                amount={monthlyReport?.totalIncome || 0}
                                icon={TrendingUp}
                                tone="income"
                                valueColor="var(--color-income)"
                                description="Total income in selected month"
                            />
                            <StatCard
                                title="Monthly Expenses"
                                amount={monthlyReport?.totalExpenses || 0}
                                icon={TrendingDown}
                                tone="expense"
                                valueColor="var(--color-expense)"
                                description="Total expenses in selected month"
                            />
                            <StatCard
                                title="Net Savings"
                                amount={monthlyReport?.netSavings || 0}
                                icon={PiggyBank}
                                tone="accent"
                                description="Income minus expenses"
                            />
                            <StatCard
                                title="Savings Rate"
                                formattedValue={`${Number(monthlyReport?.savingsRate || 0).toFixed(1)}%`}
                                icon={Percent}
                                tone="sage"
                                description="Percentage of income saved"
                            />
                        </div>
                    </div>

                    {/* Yearly Trend Chart */}
                    <div className="wm-card p-6">
                        <div className="mb-5">
                            <h2
                                className="text-base font-semibold"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Yearly Income vs Expenses ({year})
                            </h2>
                            <p
                                className="text-xs mt-1 tabular-nums"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                Total Income: {formatCurrency(yearlyReport?.totalIncome || 0)} · Total Expenses:{" "}
                                {formatCurrency(yearlyReport?.totalExpenses || 0)} · Net Savings:{" "}
                                {formatCurrency(yearlyReport?.netSavings || 0)}
                            </p>
                        </div>

                        {!hasYearlyActivity ? (
                            <div
                                className="h-72 flex flex-col items-center justify-center text-sm"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                <ChartNoAxesCombined size={30} className="mb-2 opacity-50" />
                                No income or expense activity recorded for {year}.
                            </div>
                        ) : (
                            <div className="h-80">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={yearlyTrendsData}>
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
                                        <Tooltip content={<ReportTooltip />} />
                                        <Legend wrapperStyle={{ fontSize: "12px" }} />
                                        <Bar
                                            dataKey="income"
                                            name="Income"
                                            fill={chartPalette.income}
                                            radius={[5, 5, 0, 0]}
                                        />
                                        <Bar
                                            dataKey="expenses"
                                            name="Expenses"
                                            fill={chartPalette.expense}
                                            radius={[5, 5, 0, 0]}
                                        />
                                        <Bar
                                            dataKey="savings"
                                            name="Savings"
                                            fill={chartPalette.accent}
                                            radius={[5, 5, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </div>

                    {/* Category-wise Expense Report */}
                    <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
                        <div className="wm-card p-6">
                            <h2
                                className="text-base font-semibold"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Category Expense Distribution
                            </h2>
                            <p
                                className="text-xs mt-1 mb-5 tabular-nums"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                {startDate} to {endDate} · Total:{" "}
                                {formatCurrency(categoryReport?.totalExpenses || 0)}
                            </p>

                            {categoryData.length === 0 ? (
                                <div
                                    className="h-72 flex items-center justify-center text-sm"
                                    style={{ color: "var(--text-secondary)" }}
                                >
                                    No expense transactions in this date range.
                                </div>
                            ) : (
                                <div className="h-72">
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
                                                {categoryData.map((item, idx) => (
                                                    <Cell
                                                        key={item.name}
                                                        fill={
                                                            chartPalette.pie[
                                                                idx % chartPalette.pie.length
                                                            ]
                                                        }
                                                    />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<ReportTooltip />} />
                                            <Legend wrapperStyle={{ fontSize: "12px" }} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>

                        <div className="wm-card p-6">
                            <h2
                                className="text-base font-semibold mb-4"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Category Spending Details
                            </h2>

                            {categoryData.length === 0 ? (
                                <div
                                    className="h-64 flex items-center justify-center text-sm"
                                    style={{ color: "var(--text-secondary)" }}
                                >
                                    No category breakdown available for the selected range.
                                </div>
                            ) : (
                                <div
                                    className="divide-y"
                                    style={{ borderColor: "var(--border-color)" }}
                                >
                                    {categoryData.map((cat, idx) => (
                                        <div
                                            key={cat.name}
                                            className="flex items-center justify-between py-3 text-sm"
                                            style={{ borderColor: "var(--border-color)" }}
                                        >
                                            <div className="flex items-center gap-3">
                                                <span
                                                    className="h-2.5 w-2.5 rounded-full shrink-0"
                                                    style={{
                                                        backgroundColor:
                                                            chartPalette.pie[
                                                                idx % chartPalette.pie.length
                                                            ],
                                                    }}
                                                />
                                                <span
                                                    className="font-medium"
                                                    style={{ color: "var(--text-primary)" }}
                                                >
                                                    {cat.name}
                                                </span>
                                            </div>

                                            <div className="text-right tabular-nums">
                                                <span
                                                    className="font-semibold"
                                                    style={{ color: "var(--text-primary)" }}
                                                >
                                                    {formatCurrency(cat.amount)}
                                                </span>
                                                <span
                                                    className="ml-2 text-xs"
                                                    style={{ color: "var(--text-secondary)" }}
                                                >
                                                    ({cat.percentage.toFixed(1)}%)
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
