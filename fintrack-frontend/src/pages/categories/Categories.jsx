import { useEffect, useState, useMemo } from "react";
import { Tags, Plus, Pencil, Trash2, TrendingUp, TrendingDown } from "lucide-react";

import {
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
} from "../../api/categoryApi";
import { getApiErrorMessage } from "../../api/axiosConfig";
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

const CATEGORY_TYPES = [
    { value: "EXPENSE", label: "Expense" },
    { value: "INCOME", label: "Income" },
];

const initialForm = {
    name: "",
    categoryType: "EXPENSE",
};

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);
    const [formData, setFormData] = useState(initialForm);
    const [formErrors, setFormErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    const [deletingCategory, setDeletingCategory] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const fetchCategories = async () => {
        try {
            const data = await getCategories();
            setError("");
            setCategories(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to load categories."));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        getCategories()
            .then((data) => {
                if (!active) return;
                setError("");
                setCategories(Array.isArray(data) ? data : []);
            })
            .catch((err) => {
                if (!active) return;
                setError(getApiErrorMessage(err, "Unable to load categories."));
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const incomeCategories = useMemo(
        () => categories.filter((c) => c.categoryType === "INCOME"),
        [categories]
    );
    const expenseCategories = useMemo(
        () => categories.filter((c) => c.categoryType === "EXPENSE"),
        [categories]
    );

    const displayedCategories = useMemo(() => {
        if (activeTab === "INCOME") return incomeCategories;
        if (activeTab === "EXPENSE") return expenseCategories;
        return categories;
    }, [activeTab, categories, incomeCategories, expenseCategories]);

    const openCreateModal = (defaultType = "EXPENSE") => {
        setEditingCategory(null);
        setFormData({
            name: "",
            categoryType: activeTab === "INCOME" ? "INCOME" : defaultType,
        });
        setFormErrors({});
        setSubmitError("");
        setModalOpen(true);
    };

    const openEditModal = (category) => {
        setEditingCategory(category);
        setFormData({
            name: category.name || "",
            categoryType: category.categoryType || "EXPENSE",
        });
        setFormErrors({});
        setSubmitError("");
        setModalOpen(true);
    };

    const validateForm = () => {
        const errors = {};
        const name = formData.name.trim();

        if (!name) {
            errors.name = "Category name is required.";
        } else if (name.length < 2) {
            errors.name = "Category name must be at least 2 characters.";
        } else if (name.length > 100) {
            errors.name = "Category name cannot exceed 100 characters.";
        }

        if (!formData.categoryType) {
            errors.categoryType = "Category type is required.";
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
            name: formData.name.trim(),
            categoryType: formData.categoryType,
        };

        try {
            if (editingCategory) {
                await updateCategory(editingCategory.id, payload);
            } else {
                await createCategory(payload);
            }
            setModalOpen(false);
            await fetchCategories();
        } catch (err) {
            setSubmitError(getApiErrorMessage(err, "Failed to save category."));
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!deletingCategory) return;
        setDeleting(true);
        try {
            await deleteCategory(deletingCategory.id);
            setDeletingCategory(null);
            await fetchCategories();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to delete category."));
            setDeletingCategory(null);
        } finally {
            setDeleting(false);
        }
    };

    if (loading) {
        return <Loading message="Loading categories..." />;
    }

    return (
        <div className="space-y-7">
            <PageHeader
                title="Categories"
                subtitle="Organize your income and expense categories."
                action={
                    <button
                        type="button"
                        onClick={() => openCreateModal("EXPENSE")}
                        className="wm-btn wm-btn-primary"
                    >
                        <Plus size={17} />
                        Add Category
                    </button>
                }
            />

            <ErrorMessage message={error} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <StatCard
                    title="Total Categories"
                    formattedValue={String(categories.length)}
                    icon={Tags}
                    tone="accent"
                    description="All active categories"
                />
                <StatCard
                    title="Income Categories"
                    formattedValue={String(incomeCategories.length)}
                    icon={TrendingUp}
                    tone="income"
                    valueColor="var(--color-income)"
                    description="Salary, freelance, returns"
                />
                <StatCard
                    title="Expense Categories"
                    formattedValue={String(expenseCategories.length)}
                    icon={TrendingDown}
                    tone="expense"
                    valueColor="var(--color-expense)"
                    description="Bills, food, shopping"
                />
            </div>

            {/* Filter tabs */}
            <div
                className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-[12px] border"
                style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: "var(--border-color)",
                }}
            >
                {[
                    { key: "ALL", label: `All (${categories.length})` },
                    { key: "INCOME", label: `Income (${incomeCategories.length})` },
                    { key: "EXPENSE", label: `Expense (${expenseCategories.length})` },
                ].map((tab) => {
                    const active = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => setActiveTab(tab.key)}
                            className="px-3.5 py-1.5 rounded-[8px] text-sm font-medium transition-colors"
                            style={{
                                backgroundColor: active ? "var(--accent-primary)" : "transparent",
                                color: active ? "var(--text-on-accent)" : "var(--text-secondary)",
                            }}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>

            {displayedCategories.length === 0 ? (
                <EmptyState
                    icon={Tags}
                    title="No categories found"
                    description="Create income and expense categories to classify your transactions and budgets."
                    action={
                        <button
                            type="button"
                            onClick={() => openCreateModal("EXPENSE")}
                            className="wm-btn wm-btn-primary"
                        >
                            <Plus size={17} />
                            Create Category
                        </button>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {displayedCategories.map((category) => {
                        const isIncome = category.categoryType === "INCOME";

                        return (
                            <div
                                key={category.id}
                                className="wm-card wm-card-hover p-5 flex items-center justify-between gap-3"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]"
                                        style={{
                                            backgroundColor: isIncome
                                                ? "var(--color-income-soft)"
                                                : "var(--color-expense-soft)",
                                            color: isIncome
                                                ? "var(--color-income)"
                                                : "var(--color-expense)",
                                        }}
                                    >
                                        {isIncome ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                                    </div>
                                    <div className="min-w-0">
                                        <h3
                                            className="font-semibold truncate"
                                            style={{ color: "var(--text-primary)" }}
                                        >
                                            {category.name}
                                        </h3>
                                        <div className="flex items-center gap-2 mt-1">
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
                                                {category.categoryType}
                                            </span>
                                            {category.createdAt && (
                                                <span
                                                    className="text-xs"
                                                    style={{ color: "var(--text-secondary)" }}
                                                >
                                                    {formatDate(category.createdAt)}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => openEditModal(category)}
                                        className="rounded-lg p-2 transition-colors"
                                        style={{ color: "var(--text-secondary)" }}
                                        title="Edit category"
                                    >
                                        <Pencil size={15} />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setDeletingCategory(category)}
                                        className="rounded-lg p-2 transition-colors"
                                        style={{ color: "var(--color-expense)" }}
                                        title="Delete category"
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
                    title={editingCategory ? "Edit Category" : "Create Category"}
                    onClose={() => setModalOpen(false)}
                >
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <ErrorMessage message={submitError} />

                        <FormInput
                            label="Category Name"
                            name="name"
                            value={formData.name}
                            onChange={(e) =>
                                setFormData({ ...formData, name: e.target.value })
                            }
                            placeholder="e.g., Groceries, Salary"
                            maxLength={100}
                            error={formErrors.name}
                            required
                        />

                        <FormSelect
                            label="Category Type"
                            name="categoryType"
                            value={formData.categoryType}
                            onChange={(e) =>
                                setFormData({ ...formData, categoryType: e.target.value })
                            }
                            options={CATEGORY_TYPES}
                            placeholder=""
                            error={formErrors.categoryType}
                            required
                        />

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
                                    : editingCategory
                                        ? "Update Category"
                                        : "Create Category"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* Delete Confirmation */}
            {deletingCategory && (
                <ConfirmDialog
                    title="Delete Category"
                    message={`Are you sure you want to delete "${deletingCategory.name}"?`}
                    loading={deleting}
                    onConfirm={handleDelete}
                    onCancel={() => setDeletingCategory(null)}
                />
            )}
        </div>
    );
}
