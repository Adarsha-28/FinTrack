import { useEffect, useState, useMemo, useCallback } from "react";
import {
    ArrowLeftRight,
    Plus,
    Pencil,
    Trash2,
    Search,
    ArrowUpRight,
    ArrowDownRight,
    RotateCcw,
} from "lucide-react";

import {
    getTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
} from "../../api/transactionApi";
import { getAccounts } from "../../api/accountApi";
import { getCategories } from "../../api/categoryApi";
import { getApiErrorMessage } from "../../api/axiosConfig";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

import PageHeader from "../../components/common/PageHeader";
import DataTable from "../../components/common/DataTable";
import Pagination from "../../components/common/Pagination";
import Loading from "../../components/common/Loading";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import FormInput from "../../components/common/FormInput";
import FormSelect from "../../components/common/FormSelect";

const TRANSACTION_TYPES = [
    { value: "EXPENSE", label: "Expense" },
    { value: "INCOME", label: "Income" },
];

const todayISO = () => new Date().toISOString().split("T")[0];

const createInitialForm = (type = "EXPENSE") => ({
    accountId: "",
    categoryId: "",
    amount: "",
    transactionType: type,
    description: "",
    transactionDate: todayISO(),
});

export default function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [pageInfo, setPageInfo] = useState({
        page: 0,
        size: 10,
        totalPages: 0,
        totalElements: 0,
    });

    const [accounts, setAccounts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Filters
    const [typeFilter, setTypeFilter] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [page, setPage] = useState(0);

    // Modal & Form
    const [modalOpen, setModalOpen] = useState(false);
    const [editingTx, setEditingTx] = useState(null);
    const [formData, setFormData] = useState(createInitialForm());
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    // Delete
    const [deletingTx, setDeletingTx] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const fetchTransactions = useCallback(async () => {
        try {
            const params = {
                page,
                size: 10,
            };
            if (typeFilter) params.type = typeFilter;
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;

            const data = await getTransactions(params);
            setError("");
            setTransactions(Array.isArray(data?.content) ? data.content : []);
            setPageInfo({
                page: data?.number ?? page,
                size: data?.size ?? 10,
                totalPages: data?.totalPages ?? 0,
                totalElements: data?.totalElements ?? 0,
            });
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to load transactions."));
        } finally {
            setLoading(false);
        }
    }, [page, typeFilter, startDate, endDate]);

    useEffect(() => {
        let active = true;
        Promise.all([getAccounts(), getCategories()])
            .then(([accData, catData]) => {
                if (!active) return;
                setAccounts(Array.isArray(accData) ? accData : []);
                setCategories(Array.isArray(catData) ? catData : []);
            })
            .catch((err) => {
                if (!active) return;
                setError(getApiErrorMessage(err, "Unable to load accounts or categories."));
            });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        let active = true;
        const params = { page, size: 10 };
        if (typeFilter) params.type = typeFilter;
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;

        getTransactions(params)
            .then((data) => {
                if (!active) return;
                setError("");
                setTransactions(Array.isArray(data?.content) ? data.content : []);
                setPageInfo({
                    page: data?.number ?? page,
                    size: data?.size ?? 10,
                    totalPages: data?.totalPages ?? 0,
                    totalElements: data?.totalElements ?? 0,
                });
            })
            .catch((err) => {
                if (!active) return;
                setError(getApiErrorMessage(err, "Unable to load transactions."));
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [page, typeFilter, startDate, endDate]);

    const filteredTransactions = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        return transactions.filter((tx) => {
            if (categoryFilter && String(tx.categoryId) !== String(categoryFilter)) {
                return false;
            }
            if (!q) return true;
            return (
                (tx.description || "").toLowerCase().includes(q) ||
                (tx.categoryName || "").toLowerCase().includes(q) ||
                (tx.accountName || "").toLowerCase().includes(q)
            );
        });
    }, [transactions, searchTerm, categoryFilter]);

    const matchingCategories = useMemo(
        () =>
            categories.filter(
                (cat) => cat.categoryType === formData.transactionType
            ),
        [categories, formData.transactionType]
    );

    const accountOptions = useMemo(
        () =>
            accounts.map((acc) => ({
                value: String(acc.id),
                label: `${acc.accountName} (${acc.currency})`,
            })),
        [accounts]
    );

    const categoryOptions = useMemo(
        () =>
            matchingCategories.map((cat) => ({
                value: String(cat.id),
                label: cat.name,
            })),
        [matchingCategories]
    );

    const openCreateModal = (type = "EXPENSE") => {
        setEditingTx(null);
        setFormData({
            ...createInitialForm(type),
            accountId: accounts[0] ? String(accounts[0].id) : "",
        });
        setFormErrors({});
        setSubmitError("");
        setModalOpen(true);
    };

    const openEditModal = (tx) => {
        setEditingTx(tx);
        setFormData({
            accountId: String(tx.accountId || ""),
            categoryId: String(tx.categoryId || ""),
            amount: String(tx.amount ?? ""),
            transactionType: tx.transactionType || "EXPENSE",
            description: tx.description || "",
            transactionDate: tx.transactionDate || todayISO(),
        });
        setFormErrors({});
        setSubmitError("");
        setModalOpen(true);
    };

    const handleTypeChange = (newType) => {
        setFormData((prev) => {
            const stillValid = categories.some(
                (c) =>
                    String(c.id) === String(prev.categoryId) &&
                    c.categoryType === newType
            );
            return {
                ...prev,
                transactionType: newType,
                categoryId: stillValid ? prev.categoryId : "",
            };
        });
    };

    const validateForm = () => {
        const errors = {};
        const amountNum = Number(formData.amount);

        if (!formData.accountId) errors.accountId = "Please select an account.";
        if (!formData.categoryId) errors.categoryId = "Please select a matching category.";
        if (!formData.transactionType) errors.transactionType = "Transaction type is required.";
        if (!formData.amount || Number.isNaN(amountNum) || amountNum <= 0) {
            errors.amount = "Amount must be greater than 0.";
        }
        if (!formData.transactionDate) errors.transactionDate = "Transaction date is required.";
        if (formData.description && formData.description.length > 500) {
            errors.description = "Description cannot exceed 500 characters.";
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
            accountId: Number(formData.accountId),
            categoryId: Number(formData.categoryId),
            amount: Number(formData.amount),
            transactionType: formData.transactionType,
            description: formData.description.trim() || null,
            transactionDate: formData.transactionDate,
        };

        try {
            if (editingTx) {
                await updateTransaction(editingTx.id, payload);
            } else {
                await createTransaction(payload);
            }
            setModalOpen(false);
            await fetchTransactions();
        } catch (err) {
            setSubmitError(getApiErrorMessage(err, "Failed to save transaction."));
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!deletingTx) return;
        setDeleting(true);
        try {
            await deleteTransaction(deletingTx.id);
            setDeletingTx(null);
            await fetchTransactions();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to delete transaction."));
            setDeletingTx(null);
        } finally {
            setDeleting(false);
        }
    };

    const handleResetFilters = () => {
        setTypeFilter("");
        setCategoryFilter("");
        setStartDate("");
        setEndDate("");
        setSearchTerm("");
        setPage(0);
    };

    const columns = [
        {
            key: "transaction",
            header: "Transaction",
            render: (tx) => (
                <div>
                    <p className="font-medium" style={{ color: "var(--text-primary)" }}>
                        {tx.description || tx.categoryName}
                    </p>
                    <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                        {tx.accountName}
                    </p>
                </div>
            ),
        },
        {
            key: "categoryName",
            header: "Category",
            render: (tx) => (
                <span style={{ color: "var(--text-secondary)" }}>{tx.categoryName}</span>
            ),
        },
        {
            key: "transactionDate",
            header: "Date",
            render: (tx) => (
                <span className="whitespace-nowrap" style={{ color: "var(--text-secondary)" }}>
                    {formatDate(tx.transactionDate)}
                </span>
            ),
        },
        {
            key: "transactionType",
            header: "Type",
            render: (tx) => {
                const isIncome = tx.transactionType === "INCOME";
                return (
                    <span
                        className="wm-badge"
                        style={{
                            backgroundColor: isIncome
                                ? "var(--color-income-soft)"
                                : "var(--color-expense-soft)",
                            color: isIncome
                                ? "var(--color-income)"
                                : "var(--color-expense)",
                        }}
                    >
                        {isIncome ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}
                        {tx.transactionType}
                    </span>
                );
            },
        },
        {
            key: "amount",
            header: "Amount",
            headerClassName: "text-right",
            cellClassName: "text-right",
            render: (tx) => {
                const isIncome = tx.transactionType === "INCOME";
                return (
                    <span
                        className="font-semibold whitespace-nowrap tabular-nums"
                        style={{
                            color: isIncome
                                ? "var(--color-income)"
                                : "var(--color-expense)",
                        }}
                    >
                        {isIncome ? "+" : "-"}
                        {formatCurrency(tx.amount)}
                    </span>
                );
            },
        },
        {
            key: "actions",
            header: "Actions",
            headerClassName: "text-right",
            cellClassName: "text-right",
            render: (tx) => (
                <div className="inline-flex items-center justify-end gap-1">
                    <button
                        type="button"
                        onClick={() => openEditModal(tx)}
                        className="rounded-lg p-1.5 transition-colors"
                        style={{ color: "var(--text-secondary)" }}
                        title="Edit transaction"
                    >
                        <Pencil size={15} />
                    </button>
                    <button
                        type="button"
                        onClick={() => setDeletingTx(tx)}
                        className="rounded-lg p-1.5 transition-colors"
                        style={{ color: "var(--color-expense)" }}
                        title="Delete transaction"
                    >
                        <Trash2 size={15} />
                    </button>
                </div>
            ),
        },
    ];

    if (loading) {
        return <Loading message="Loading transactions..." />;
    }

    return (
        <div className="space-y-7">
            <PageHeader
                title="Transactions"
                subtitle="Record, search, and filter all your income and expenses."
                action={
                    <>
                        <button
                            type="button"
                            onClick={() => openCreateModal("INCOME")}
                            className="wm-btn wm-btn-secondary"
                        >
                            <Plus size={16} />
                            Add Income
                        </button>
                        <button
                            type="button"
                            onClick={() => openCreateModal("EXPENSE")}
                            className="wm-btn wm-btn-primary"
                        >
                            <Plus size={16} />
                            Add Transaction
                        </button>
                    </>
                }
            />

            <ErrorMessage message={error} />

            {/* Filters */}
            <div className="wm-card p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                    <div className="relative lg:col-span-2">
                        <Search
                            size={16}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2"
                            style={{ color: "var(--text-secondary)" }}
                        />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search description, category, account..."
                            className="wm-input pl-10"
                        />
                    </div>

                    <select
                        value={typeFilter}
                        onChange={(e) => {
                            setTypeFilter(e.target.value);
                            setPage(0);
                        }}
                        aria-label="Filter by type"
                        className="wm-select"
                    >
                        <option value="">All Types</option>
                        <option value="INCOME">Income</option>
                        <option value="EXPENSE">Expense</option>
                    </select>

                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        aria-label="Filter by category"
                        className="wm-select"
                    >
                        <option value="">All Categories</option>
                        {categories.map((cat) => (
                            <option key={cat.id} value={String(cat.id)}>
                                {cat.name}
                            </option>
                        ))}
                    </select>

                    <input
                        type="date"
                        value={startDate}
                        onChange={(e) => {
                            setStartDate(e.target.value);
                            setPage(0);
                        }}
                        aria-label="Start date"
                        className="wm-input"
                    />

                    <div className="flex gap-2">
                        <input
                            type="date"
                            value={endDate}
                            onChange={(e) => {
                                setEndDate(e.target.value);
                                setPage(0);
                            }}
                            aria-label="End date"
                            className="wm-input"
                        />
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            title="Reset filters"
                            className="wm-btn wm-btn-secondary px-3 shrink-0"
                        >
                            <RotateCcw size={15} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Table */}
            <DataTable
                columns={columns}
                data={filteredTransactions}
                emptyState={
                    <EmptyState
                        icon={ArrowLeftRight}
                        title="No transactions found"
                        description={
                            typeFilter || categoryFilter || startDate || endDate || searchTerm
                                ? "Try adjusting your filters or search query."
                                : "Record your first income or expense transaction to see it here."
                        }
                        action={
                            <button
                                type="button"
                                onClick={() => openCreateModal("EXPENSE")}
                                className="wm-btn wm-btn-primary"
                            >
                                <Plus size={16} />
                                Add Transaction
                            </button>
                        }
                    />
                }
            />

            <Pagination
                page={pageInfo.page}
                totalPages={pageInfo.totalPages}
                totalElements={pageInfo.totalElements}
                size={pageInfo.size}
                onPageChange={(newPage) => setPage(newPage)}
            />

            {/* Create / Edit Modal */}
            {modalOpen && (
                <Modal
                    title={editingTx ? "Edit Transaction" : "Add Transaction"}
                    onClose={() => setModalOpen(false)}
                >
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <ErrorMessage message={submitError} />

                        <div>
                            <label
                                className="block text-sm font-medium mb-1.5"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Transaction Type{" "}
                                <span style={{ color: "var(--color-expense)" }}>*</span>
                            </label>
                            <div className="grid grid-cols-2 gap-2.5">
                                {TRANSACTION_TYPES.map((t) => {
                                    const active = formData.transactionType === t.value;
                                    const isIncome = t.value === "INCOME";
                                    return (
                                        <button
                                            key={t.value}
                                            type="button"
                                            onClick={() => handleTypeChange(t.value)}
                                            className="rounded-[10px] border py-2.5 text-sm font-semibold transition-colors"
                                            style={{
                                                borderColor: active
                                                    ? isIncome
                                                        ? "var(--color-income)"
                                                        : "var(--color-expense)"
                                                    : "var(--border-color)",
                                                backgroundColor: active
                                                    ? isIncome
                                                        ? "var(--color-income-soft)"
                                                        : "var(--color-expense-soft)"
                                                    : "var(--bg-card)",
                                                color: active
                                                    ? isIncome
                                                        ? "var(--color-income)"
                                                        : "var(--color-expense)"
                                                    : "var(--text-secondary)",
                                            }}
                                        >
                                            {t.label}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <FormSelect
                            label="Account"
                            name="accountId"
                            value={formData.accountId}
                            onChange={(e) =>
                                setFormData({ ...formData, accountId: e.target.value })
                            }
                            options={accountOptions}
                            placeholder="Select an account"
                            error={formErrors.accountId}
                            required
                        />

                        <FormSelect
                            label={`Category (${formData.transactionType === "INCOME" ? "Income" : "Expense"})`}
                            name="categoryId"
                            value={formData.categoryId}
                            onChange={(e) =>
                                setFormData({ ...formData, categoryId: e.target.value })
                            }
                            options={categoryOptions}
                            placeholder={
                                categoryOptions.length === 0
                                    ? `No ${formData.transactionType.toLowerCase()} categories available`
                                    : "Select a category"
                            }
                            error={formErrors.categoryId}
                            required
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormInput
                                label="Amount"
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

                            <FormInput
                                label="Date"
                                name="transactionDate"
                                type="date"
                                value={formData.transactionDate}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        transactionDate: e.target.value,
                                    })
                                }
                                error={formErrors.transactionDate}
                                required
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="description"
                                className="block text-sm font-medium mb-1.5"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Description
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                rows={3}
                                maxLength={500}
                                value={formData.description}
                                onChange={(e) =>
                                    setFormData({ ...formData, description: e.target.value })
                                }
                                placeholder="Optional note about this transaction"
                                className="wm-input"
                            />
                            {formErrors.description && (
                                <p
                                    className="mt-1.5 text-xs"
                                    style={{ color: "var(--color-expense)" }}
                                >
                                    {formErrors.description}
                                </p>
                            )}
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
                                    : editingTx
                                        ? "Update Transaction"
                                        : "Save Transaction"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* Delete Confirmation */}
            {deletingTx && (
                <ConfirmDialog
                    title="Delete Transaction"
                    message={`Are you sure you want to delete this ${deletingTx.transactionType.toLowerCase()} of ${formatCurrency(deletingTx.amount)}?`}
                    loading={deleting}
                    onConfirm={handleDelete}
                    onCancel={() => setDeletingTx(null)}
                />
            )}
        </div>
    );
}
