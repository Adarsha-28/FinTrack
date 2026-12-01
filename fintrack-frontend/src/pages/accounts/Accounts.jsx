import { useEffect, useState, useMemo } from "react";
import {
    Wallet,
    Landmark,
    CreditCard,
    Smartphone,
    Plus,
    Pencil,
    Trash2,
    Eye,
} from "lucide-react";

import {
    getAccounts,
    getAccount,
    createAccount,
    updateAccount,
    deleteAccount,
} from "../../api/accountApi";
import { getApiErrorMessage } from "../../api/axiosConfig";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import Loading from "../../components/common/Loading";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import FormInput from "../../components/common/FormInput";
import FormSelect from "../../components/common/FormSelect";

const ACCOUNT_TYPES = [
    { value: "BANK", label: "Bank Account" },
    { value: "CASH", label: "Cash" },
    { value: "CREDIT_CARD", label: "Credit Card" },
    { value: "WALLET", label: "Digital Wallet" },
];

const ACCOUNT_TYPE_META = {
    BANK: {
        label: "Bank",
        icon: Landmark,
        bg: "var(--accent-primary-soft)",
        color: "var(--accent-primary)",
    },
    CASH: {
        label: "Cash",
        icon: Wallet,
        bg: "var(--color-income-soft)",
        color: "var(--color-income)",
    },
    CREDIT_CARD: {
        label: "Credit Card",
        icon: CreditCard,
        bg: "var(--color-warning-soft)",
        color: "var(--color-warning)",
    },
    WALLET: {
        label: "Wallet",
        icon: Smartphone,
        bg: "var(--accent-secondary-soft)",
        color: "var(--accent-secondary)",
    },
};

const initialForm = {
    accountName: "",
    accountType: "BANK",
    currency: "INR",
    openingBalance: "0",
};

export default function Accounts() {
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState(null);
    const [formData, setFormData] = useState(initialForm);
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const [viewingAccount, setViewingAccount] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);

    const [deletingAccount, setDeletingAccount] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const fetchAccounts = async () => {
        try {
            const data = await getAccounts();
            setError("");
            setAccounts(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to load accounts."));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        getAccounts()
            .then((data) => {
                if (!active) return;
                setError("");
                setAccounts(Array.isArray(data) ? data : []);
            })
            .catch((err) => {
                if (!active) return;
                setError(getApiErrorMessage(err, "Unable to load accounts."));
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const totalOpeningBalance = useMemo(
        () => accounts.reduce((sum, acc) => sum + Number(acc.openingBalance || 0), 0),
        [accounts]
    );

    const openCreateModal = () => {
        setEditingAccount(null);
        setFormData(initialForm);
        setFormErrors({});
        setSubmitError("");
        setModalOpen(true);
    };

    const openEditModal = (account) => {
        setEditingAccount(account);
        setFormData({
            accountName: account.accountName || "",
            accountType: account.accountType || "BANK",
            currency: account.currency || "INR",
            openingBalance: String(account.openingBalance ?? "0"),
        });
        setFormErrors({});
        setSubmitError("");
        setModalOpen(true);
    };

    const handleViewDetails = async (id) => {
        setViewLoading(true);
        setViewingAccount({ id });
        try {
            const detail = await getAccount(id);
            setViewingAccount(detail);
        } catch (err) {
            setViewingAccount(null);
            setError(getApiErrorMessage(err, "Unable to load account details."));
        } finally {
            setViewLoading(false);
        }
    };

    const validateForm = () => {
        const errors = {};
        const name = formData.accountName.trim();
        const currency = formData.currency.trim().toUpperCase();
        const balance = Number(formData.openingBalance);

        if (!name) {
            errors.accountName = "Account name is required.";
        } else if (name.length > 100) {
            errors.accountName = "Account name cannot exceed 100 characters.";
        }

        if (!formData.accountType) {
            errors.accountType = "Account type is required.";
        }

        if (!/^[A-Z]{3}$/.test(currency)) {
            errors.currency = "Currency must be a 3-letter uppercase code (e.g., INR, USD).";
        }

        if (formData.openingBalance === "" || Number.isNaN(balance) || balance < 0) {
            errors.openingBalance = "Opening balance must be 0 or greater.";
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
            accountName: formData.accountName.trim(),
            accountType: formData.accountType,
            currency: formData.currency.trim().toUpperCase(),
            openingBalance: Number(formData.openingBalance),
        };

        try {
            if (editingAccount) {
                await updateAccount(editingAccount.id, payload);
            } else {
                await createAccount(payload);
            }
            setModalOpen(false);
            await fetchAccounts();
        } catch (err) {
            setSubmitError(getApiErrorMessage(err, "Failed to save account."));
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!deletingAccount) return;
        setDeleting(true);
        try {
            await deleteAccount(deletingAccount.id);
            setDeletingAccount(null);
            await fetchAccounts();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to delete account."));
            setDeletingAccount(null);
        } finally {
            setDeleting(false);
        }
    };

    if (loading) {
        return <Loading message="Loading your accounts..." />;
    }

    return (
        <div className="space-y-7">
            <PageHeader
                title="Accounts"
                subtitle="Manage your bank accounts, cash, credit cards, and digital wallets."
                action={
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="wm-btn wm-btn-primary"
                    >
                        <Plus size={17} />
                        Add Account
                    </button>
                }
            />

            <ErrorMessage message={error} />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                <StatCard
                    title="Total Opening Balance"
                    amount={totalOpeningBalance}
                    icon={Wallet}
                    tone="accent"
                    description={`Across ${accounts.length} account${accounts.length === 1 ? "" : "s"}`}
                />
                <StatCard
                    title="Total Accounts"
                    formattedValue={String(accounts.length)}
                    icon={Landmark}
                    tone="sage"
                    description="Active financial accounts"
                />
            </div>

            {accounts.length === 0 ? (
                <EmptyState
                    icon={Wallet}
                    title="No accounts yet"
                    description="Add your first bank account, cash wallet, or credit card to start tracking your finances."
                    action={
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="wm-btn wm-btn-primary"
                        >
                            <Plus size={17} />
                            Create Account
                        </button>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {accounts.map((account) => {
                        const meta = ACCOUNT_TYPE_META[account.accountType] || ACCOUNT_TYPE_META.BANK;
                        const Icon = meta.icon;

                        return (
                            <div
                                key={account.id}
                                className="wm-card wm-card-hover p-5 flex flex-col justify-between gap-5"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div
                                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]"
                                            style={{ backgroundColor: meta.bg, color: meta.color }}
                                        >
                                            <Icon size={19} />
                                        </div>
                                        <div className="min-w-0">
                                            <h3
                                                className="font-semibold truncate"
                                                style={{ color: "var(--text-primary)" }}
                                            >
                                                {account.accountName}
                                            </h3>
                                            <span
                                                className="wm-badge mt-1"
                                                style={{ backgroundColor: meta.bg, color: meta.color }}
                                            >
                                                {meta.label}
                                            </span>
                                        </div>
                                    </div>

                                    <span
                                        className="rounded-lg px-2.5 py-1 text-xs font-semibold"
                                        style={{
                                            backgroundColor: "var(--bg-secondary)",
                                            color: "var(--text-secondary)",
                                        }}
                                    >
                                        {account.currency}
                                    </span>
                                </div>

                                <div>
                                    <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                                        Opening Balance
                                    </p>
                                    <p
                                        className="text-2xl font-bold mt-0.5 tabular-nums"
                                        style={{ color: "var(--text-primary)" }}
                                    >
                                        {formatCurrency(account.openingBalance, account.currency || "INR")}
                                    </p>
                                </div>

                                <div
                                    className="flex items-center justify-between pt-3.5 border-t"
                                    style={{ borderColor: "var(--border-color)" }}
                                >
                                    <button
                                        type="button"
                                        onClick={() => handleViewDetails(account.id)}
                                        className="inline-flex items-center gap-1.5 text-xs font-medium"
                                        style={{ color: "var(--accent-primary)" }}
                                    >
                                        <Eye size={15} />
                                        View Details
                                    </button>

                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(account)}
                                            className="rounded-lg p-2 transition-colors"
                                            style={{ color: "var(--text-secondary)" }}
                                            title="Edit account"
                                        >
                                            <Pencil size={15} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeletingAccount(account)}
                                            className="rounded-lg p-2 transition-colors"
                                            style={{ color: "var(--color-expense)" }}
                                            title="Delete account"
                                        >
                                            <Trash2 size={15} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Create / Edit Modal */}
            {modalOpen && (
                <Modal
                    title={editingAccount ? "Edit Account" : "Create Account"}
                    onClose={() => setModalOpen(false)}
                >
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <ErrorMessage message={submitError} />

                        <FormInput
                            label="Account Name"
                            name="accountName"
                            value={formData.accountName}
                            onChange={(e) =>
                                setFormData({ ...formData, accountName: e.target.value })
                            }
                            placeholder="e.g., HDFC Savings"
                            maxLength={100}
                            error={formErrors.accountName}
                            required
                        />

                        <FormSelect
                            label="Account Type"
                            name="accountType"
                            value={formData.accountType}
                            onChange={(e) =>
                                setFormData({ ...formData, accountType: e.target.value })
                            }
                            options={ACCOUNT_TYPES}
                            placeholder=""
                            error={formErrors.accountType}
                            required
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <FormInput
                                label="Currency"
                                name="currency"
                                value={formData.currency}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        currency: e.target.value.toUpperCase(),
                                    })
                                }
                                placeholder="INR"
                                maxLength={3}
                                error={formErrors.currency}
                                helperText="3-letter code (e.g., INR, USD)"
                                required
                            />

                            <FormInput
                                label="Opening Balance"
                                name="openingBalance"
                                type="number"
                                step="0.01"
                                min="0"
                                value={formData.openingBalance}
                                onChange={(e) =>
                                    setFormData({ ...formData, openingBalance: e.target.value })
                                }
                                error={formErrors.openingBalance}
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
                                    : editingAccount
                                        ? "Update Account"
                                        : "Create Account"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* View Details Modal */}
            {viewingAccount && (
                <Modal
                    title="Account Details"
                    onClose={() => setViewingAccount(null)}
                >
                    {viewLoading ? (
                        <Loading message="Loading details..." />
                    ) : (
                        <div className="space-y-5">
                            <div
                                className="rounded-[12px] p-4 space-y-3 border"
                                style={{
                                    backgroundColor: "var(--bg-secondary)",
                                    borderColor: "var(--border-color)",
                                }}
                            >
                                <div className="flex justify-between text-sm">
                                    <span style={{ color: "var(--text-secondary)" }}>Account Name</span>
                                    <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                                        {viewingAccount.accountName}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span style={{ color: "var(--text-secondary)" }}>Account Type</span>
                                    <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                                        {ACCOUNT_TYPE_META[viewingAccount.accountType]?.label ||
                                            viewingAccount.accountType}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span style={{ color: "var(--text-secondary)" }}>Currency</span>
                                    <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                                        {viewingAccount.currency}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span style={{ color: "var(--text-secondary)" }}>Opening Balance</span>
                                    <span className="font-semibold tabular-nums" style={{ color: "var(--text-primary)" }}>
                                        {formatCurrency(
                                            viewingAccount.openingBalance,
                                            viewingAccount.currency || "INR"
                                        )}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span style={{ color: "var(--text-secondary)" }}>Created On</span>
                                    <span className="font-semibold" style={{ color: "var(--text-primary)" }}>
                                        {formatDate(viewingAccount.createdAt)}
                                    </span>
                                </div>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={() => setViewingAccount(null)}
                                    className="wm-btn wm-btn-primary"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    )}
                </Modal>
            )}

            {/* Delete Confirmation */}
            {deletingAccount && (
                <ConfirmDialog
                    title="Delete Account"
                    message={`Are you sure you want to delete "${deletingAccount.accountName}"? This action cannot be undone.`}
                    loading={deleting}
                    onConfirm={handleDelete}
                    onCancel={() => setDeletingAccount(null)}
                />
            )}
        </div>
    );
}
