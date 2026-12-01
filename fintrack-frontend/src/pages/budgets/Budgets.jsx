import { useEffect, useState, useMemo } from "react";
import {
    CreditCard,
    Plus,
    Pencil,
    Trash2,
    AlertTriangle,
    CheckCircle2,
    XCircle,
} from "lucide-react";

import {
    getBudgets,
    createBudget,
    updateBudget,
    deleteBudget,
} from "../../api/budgetApi";
import { getCategoriesByType } from "../../api/categoryApi";
import { getApiErrorMessage } from "../../api/axiosConfig";
import { formatCurrency } from "../../utils/formatCurrency";

import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import ProgressBar from "../../components/common/ProgressBar";
import Loading from "../../components/common/Loading";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import FormInput from "../../components/common/FormInput";
import FormSelect from "../../components/common/FormSelect";

const MONTHS = [
    { value: "1", label: "January" },
    { value: "2", label: "February" },
    { value: "3", label: "March" },
    { value: "4", label: "April" },
    { value: "5", label: "May" },
    { value: "6", label: "June" },
    { value: "7", label: "July" },
    { value: "8", label: "August" },
    { value: "9", label: "September" },
    { value: "10", label: "October" },
    { value: "11", label: "November" },
    { value: "12", label: "December" },
];

const STATUS_META = {
    NORMAL: {
        label: "Healthy",
        bg: "var(--color-income-soft)",
        color: "var(--color-income)",
        bar: "var(--color-income)",
        icon: CheckCircle2,
    },
    WARNING: {
        label: "Approaching Limit",
        bg: "var(--color-warning-soft)",
        color: "var(--color-warning)",
        bar: "var(--color-warning)",
        icon: AlertTriangle,
    },
    EXCEEDED: {
        label: "Exceeded",
        bg: "var(--color-expense-soft)",
        color: "var(--color-expense)",
        bar: "var(--color-expense)",
        icon: XCircle,
    },
};

export default function Budgets() {
    const now = new Date();
    const [selectedMonth, setSelectedMonth] = useState(String(now.getMonth() + 1));
    const [selectedYear, setSelectedYear] = useState(String(now.getFullYear()));

    const [budgets, setBudgets] = useState([]);
    const [expenseCategories, setExpenseCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingBudget, setEditingBudget] = useState(null);
    const [formData, setFormData] = useState({
        categoryId: "",
        amount: "",
        month: String(now.getMonth() + 1),
        year: String(now.getFullYear()),
    });
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const [deletingBudget, setDeletingBudget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const fetchBudgets = async () => {
        try {
            const params = {};
            if (selectedMonth) params.month = Number(selectedMonth);
            if (selectedYear) params.year = Number(selectedYear);

            const data = await getBudgets(params);
            setError("");
            setBudgets(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to load budgets."));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        getCategoriesByType("EXPENSE")
            .then((data) => {
                if (!active) return;
                setExpenseCategories(Array.isArray(data) ? data : []);
            })
            .catch((err) => {
                if (!active) return;
                setError(getApiErrorMessage(err, "Unable to load expense categories."));
            });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        let active = true;
        const params = {};
        if (selectedMonth) params.month = Number(selectedMonth);
        if (selectedYear) params.year = Number(selectedYear);

        getBudgets(params)
            .then((data) => {
                if (!active) return;
                setError("");
                setBudgets(Array.isArray(data) ? data : []);
            })
            .catch((err) => {
                if (!active) return;
                setError(getApiErrorMessage(err, "Unable to load budgets."));
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [selectedMonth, selectedYear]);

    const totals = useMemo(() => {
        return budgets.reduce(
            (acc, b) => ({
                budgeted: acc.budgeted + Number(b.budgetAmount || 0),
                spent: acc.spent + Number(b.spentAmount || 0),
                remaining: acc.remaining + Number(b.remainingAmount || 0),
            }),
            { budgeted: 0, spent: 0, remaining: 0 }
        );
    }, [budgets]);

    const categoryOptions = useMemo(
        () =>
            expenseCategories.map((c) => ({
                value: String(c.id),
                label: c.name,
            })),
        [expenseCategories]
    );

    const yearOptions = useMemo(() => {
        const currentYear = new Date().getFullYear();
        const years = [];
        for (let y = currentYear - 3; y <= currentYear + 2; y++) {
            years.push({ value: String(y), label: String(y) });
        }
        return years;
    }, []);

    const openCreateModal = () => {
        setEditingBudget(null);
        setFormData({
            categoryId: expenseCategories[0] ? String(expenseCategories[0].id) : "",
            amount: "",
            month: selectedMonth || String(now.getMonth() + 1),
            year: selectedYear || String(now.getFullYear()),
        });
        setFormErrors({});
        setSubmitError("");
        setModalOpen(true);
    };

    const openEditModal = (budget) => {
        setEditingBudget(budget);
        setFormData({
            categoryId: String(budget.categoryId),
            amount: String(budget.budgetAmount ?? ""),
            month: String(budget.month),
            year: String(budget.year),
        });
        setFormErrors({});
        setSubmitError("");
        setModalOpen(true);
    };

    const validateForm = () => {
        const errors = {};
        const amountNum = Number(formData.amount);
        const monthNum = Number(formData.month);
        const yearNum = Number(formData.year);

        if (!formData.categoryId) errors.categoryId = "Expense category is required.";
        if (!formData.amount || Number.isNaN(amountNum) || amountNum <= 0) {
            errors.amount = "Budget amount must be greater than 0.";
        }
        if (!monthNum || monthNum < 1 || monthNum > 12) errors.month = "Select a valid month.";
        if (!yearNum || yearNum < 2000 || yearNum > 2100) {
            errors.year = "Enter a valid year (2000-2100).";
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setSubmitting(true);
        setSubmitError("");

        const payload = {
            categoryId: Number(formData.categoryId),
            amount: Number(formData.amount),
            month: Number(formData.month),
            year: Number(formData.year),
        };

        try {
            if (editingBudget) {
                await updateBudget(editingBudget.id, payload);
            } else {
                await createBudget(payload);
            }
            setModalOpen(false);
            await fetchBudgets();
        } catch (err) {
            setSubmitError(getApiErrorMessage(err, "Failed to save budget."));
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!deletingBudget) return;
        setDeleting(true);
        try {
            await deleteBudget(deletingBudget.id);
            setDeletingBudget(null);
            await fetchBudgets();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to delete budget."));
            setDeletingBudget(null);
        } finally {
            setDeleting(false);
        }
    };

    const getMonthName = (m) =>
        MONTHS.find((item) => Number(item.value) === Number(m))?.label || m;

    if (loading) {
        return <Loading message="Loading budgets..." />;
    }

    return (
        <div className="space-y-7">
            <PageHeader
                title="Budgets"
                subtitle="Set monthly spending limits by category and track utilization."
                action={
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="wm-btn wm-btn-primary"
                    >
                        <Plus size={17} />
                        Create Budget
                    </button>
                }
            />

            <ErrorMessage message={error} />

            {/* Filter bar */}
            <div className="wm-card p-4 flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2.5">
                    <label
                        className="text-sm font-medium"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Month:
                    </label>
                    <select
                        value={selectedMonth}
                        onChange={(e) => setSelectedMonth(e.target.value)}
                        className="wm-select w-auto min-w-[140px]"
                    >
                        <option value="">All Months</option>
                        {MONTHS.map((m) => (
                            <option key={m.value} value={m.value}>
                                {m.label}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-2.5">
                    <label
                        className="text-sm font-medium"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Year:
                    </label>
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(e.target.value)}
                        className="wm-select w-auto min-w-[110px]"
                    >
                        <option value="">All Years</option>
                        {yearOptions.map((y) => (
                            <option key={y.value} value={y.value}>
                                {y.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <StatCard
                    title="Total Budget"
                    amount={totals.budgeted}
                    icon={CreditCard}
                    tone="accent"
                    description={`${budgets.length} budget${budgets.length === 1 ? "" : "s"}`}
                />
                <StatCard
                    title="Amount Spent"
                    amount={totals.spent}
                    icon={AlertTriangle}
                    tone="expense"
                    valueColor="var(--color-expense)"
                    description="Actual spending in period"
                />
                <StatCard
                    title="Remaining Budget"
                    amount={totals.remaining}
                    icon={CheckCircle2}
                    tone="income"
                    valueColor="var(--color-income)"
                    description="Available balance"
                />
            </div>

            {budgets.length === 0 ? (
                <EmptyState
                    icon={CreditCard}
                    title="No budgets for this period"
                    description="Create a monthly budget for an expense category to monitor your spending."
                    action={
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="wm-btn wm-btn-primary"
                        >
                            <Plus size={17} />
                            Create Budget
                        </button>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {budgets.map((budget) => {
                        const statusMeta = STATUS_META[budget.status] || STATUS_META.NORMAL;
                        const StatusIcon = statusMeta.icon;
                        const pct = Math.max(0, Number(budget.percentageUsed || 0));
                        const remaining = Number(budget.remainingAmount || 0);

                        return (
                            <div
                                key={budget.id}
                                className="wm-card wm-card-hover p-5 space-y-4"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h3
                                            className="font-semibold"
                                            style={{ color: "var(--text-primary)" }}
                                        >
                                            {budget.categoryName}
                                        </h3>
                                        <p
                                            className="text-xs mt-0.5"
                                            style={{ color: "var(--text-secondary)" }}
                                        >
                                            {getMonthName(budget.month)} {budget.year}
                                        </p>
                                    </div>

                                    <span
                                        className="wm-badge"
                                        style={{
                                            backgroundColor: statusMeta.bg,
                                            color: statusMeta.color,
                                        }}
                                    >
                                        <StatusIcon size={13} />
                                        {statusMeta.label}
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    <div
                                        className="flex justify-between text-xs tabular-nums"
                                        style={{ color: "var(--text-secondary)" }}
                                    >
                                        <span>
                                            Spent:{" "}
                                            <strong style={{ color: "var(--text-primary)" }}>
                                                {formatCurrency(budget.spentAmount)}
                                            </strong>
                                        </span>
                                        <span>
                                            Limit:{" "}
                                            <strong style={{ color: "var(--text-primary)" }}>
                                                {formatCurrency(budget.budgetAmount)}
                                            </strong>
                                        </span>
                                    </div>

                                    <ProgressBar percentage={pct} color={statusMeta.bar} />

                                    <div className="flex justify-between text-xs tabular-nums">
                                        <span
                                            className="font-medium"
                                            style={{ color: "var(--text-secondary)" }}
                                        >
                                            {pct.toFixed(1)}% utilized
                                        </span>
                                        <span
                                            className="font-medium"
                                            style={{
                                                color:
                                                    remaining < 0
                                                        ? "var(--color-expense)"
                                                        : "var(--color-income)",
                                            }}
                                        >
                                            {remaining < 0
                                                ? `Over by ${formatCurrency(Math.abs(remaining))}`
                                                : `${formatCurrency(remaining)} left`}
                                        </span>
                                    </div>
                                </div>

                                <div
                                    className="flex justify-end gap-1 pt-3 border-t"
                                    style={{ borderColor: "var(--border-color)" }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => openEditModal(budget)}
                                        className="rounded-lg p-2 transition-colors"
                                        style={{ color: "var(--text-secondary)" }}
                                        title="Edit budget"
                                    >
                                        <Pencil size={15} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeletingBudget(budget)}
                                        className="rounded-lg p-2 transition-colors"
                                        style={{ color: "var(--color-expense)" }}
                                        title="Delete budget"
                                    >
                                        <Trash2 size={15} />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Create / Edit Modal */}
            {modalOpen && (
                <Modal
                    title={editingBudget ? "Edit Budget" : "Create Budget"}
                    onClose={() => setModalOpen(false)}
                >
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <ErrorMessage message={submitError} />

                        <FormSelect
                            label="Expense Category"
                            name="categoryId"
                            value={formData.categoryId}
                            onChange={(e) =>
                                setFormData({ ...formData, categoryId: e.target.value })
                            }
                            options={categoryOptions}
                            placeholder={
                                categoryOptions.length === 0
                                    ? "No expense categories found"
                                    : "Select category"
                            }
                            error={formErrors.categoryId}
                            required
                        />

                        <FormInput
                            label="Budget Amount"
                            name="amount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={formData.amount}
                            onChange={(e) =>
                                setFormData({ ...formData, amount: e.target.value })
                            }
                            placeholder="0.00"
                            error={formErrors.amount}
                            required
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormSelect
                                label="Month"
                                name="month"
                                value={formData.month}
                                onChange={(e) =>
                                    setFormData({ ...formData, month: e.target.value })
                                }
                                options={MONTHS}
                                placeholder=""
                                error={formErrors.month}
                                required
                            />

                            <FormSelect
                                label="Year"
                                name="year"
                                value={formData.year}
                                onChange={(e) =>
                                    setFormData({ ...formData, year: e.target.value })
                                }
                                options={yearOptions}
                                placeholder=""
                                error={formErrors.year}
                                required
                            />
                        </div>

                        <div className="flex justify-end gap-3 pt-3">
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="wm-btn wm-btn-secondary"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                className="wm-btn wm-btn-primary"
                            >
                                {submitting
                                    ? "Saving..."
                                    : editingBudget
                                        ? "Update Budget"
                                        : "Create Budget"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* Delete Confirmation */}
            {deletingBudget && (
                <ConfirmDialog
                    title="Delete Budget"
                    message={`Are you sure you want to delete the budget for "${deletingBudget.categoryName}"?`}
                    loading={deleting}
                    onConfirm={handleDelete}
                    onCancel={() => setDeletingBudget(null)}
                />
            )}
        </div>
    );
}
