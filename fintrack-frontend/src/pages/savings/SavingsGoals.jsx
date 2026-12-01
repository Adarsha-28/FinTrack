import { useEffect, useState, useMemo } from "react";
import {
    PiggyBank,
    Plus,
    Pencil,
    Trash2,
    Calendar,
    Coins,
    History,
    Target,
} from "lucide-react";

import {
    getSavingsGoals,
    createSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    addContribution,
    getContributions,
} from "../../api/savingsApi";
import { getApiErrorMessage } from "../../api/axiosConfig";
import { formatCurrency } from "../../utils/formatCurrency";
import { formatDate } from "../../utils/formatDate";

import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import ProgressBar from "../../components/common/ProgressBar";
import Loading from "../../components/common/Loading";
import ErrorMessage from "../../components/common/ErrorMessage";
import EmptyState from "../../components/common/EmptyState";
import Modal from "../../components/common/Modal";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import FormInput from "../../components/common/FormInput";

const todayISO = () => new Date().toISOString().split("T")[0];

const initialGoalForm = {
    goalName: "",
    targetAmount: "",
    targetDate: "",
};

const initialContributionForm = {
    amount: "",
    contributionDate: todayISO(),
};

export default function SavingsGoals() {
    const [goals, setGoals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [goalModalOpen, setGoalModalOpen] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);
    const [goalForm, setGoalForm] = useState(initialGoalForm);
    const [goalFormErrors, setGoalFormErrors] = useState({});
    const [submittingGoal, setSubmittingGoal] = useState(false);
    const [goalSubmitError, setGoalSubmitError] = useState("");

    const [contribGoal, setContribGoal] = useState(null);
    const [contribForm, setContribForm] = useState(initialContributionForm);
    const [contribErrors, setContribErrors] = useState({});
    const [submittingContrib, setSubmittingContrib] = useState(false);
    const [contribSubmitError, setContribSubmitError] = useState("");

    const [historyGoal, setHistoryGoal] = useState(null);
    const [contributions, setContributions] = useState([]);
    const [historyLoading, setHistoryLoading] = useState(false);
    const [historyError, setHistoryError] = useState("");

    const [deletingGoal, setDeletingGoal] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const fetchGoals = async () => {
        try {
            const data = await getSavingsGoals();
            setError("");
            setGoals(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to load savings goals."));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        getSavingsGoals()
            .then((data) => {
                if (!active) return;
                setError("");
                setGoals(Array.isArray(data) ? data : []);
            })
            .catch((err) => {
                if (!active) return;
                setError(getApiErrorMessage(err, "Unable to load savings goals."));
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const totals = useMemo(() => {
        return goals.reduce(
            (acc, g) => ({
                target: acc.target + Number(g.targetAmount || 0),
                saved: acc.saved + Number(g.savedAmount || 0),
                remaining: acc.remaining + Number(g.remainingAmount || 0),
            }),
            { target: 0, saved: 0, remaining: 0 }
        );
    }, [goals]);

    const openCreateModal = () => {
        setEditingGoal(null);
        setGoalForm(initialGoalForm);
        setGoalFormErrors({});
        setGoalSubmitError("");
        setGoalModalOpen(true);
    };

    const openEditModal = (goal) => {
        setEditingGoal(goal);
        setGoalForm({
            goalName: goal.goalName || "",
            targetAmount: String(goal.targetAmount ?? ""),
            targetDate: goal.targetDate || "",
        });
        setGoalFormErrors({});
        setGoalSubmitError("");
        setGoalModalOpen(true);
    };

    const openContribModal = (goal) => {
        setContribGoal(goal);
        setContribForm(initialContributionForm);
        setContribErrors({});
        setContribSubmitError("");
    };

    const openHistoryModal = async (goal) => {
        setHistoryGoal(goal);
        setContributions([]);
        setHistoryError("");
        setHistoryLoading(true);
        try {
            const data = await getContributions(goal.id);
            setContributions(Array.isArray(data) ? data : []);
        } catch (err) {
            setHistoryError(getApiErrorMessage(err, "Unable to load contribution history."));
        } finally {
            setHistoryLoading(false);
        }
    };

    const validateGoalForm = () => {
        const errors = {};
        const name = goalForm.goalName.trim();
        const target = Number(goalForm.targetAmount);

        if (!name) errors.goalName = "Goal name is required.";
        else if (name.length > 100) errors.goalName = "Goal name cannot exceed 100 characters.";

        if (!goalForm.targetAmount || Number.isNaN(target) || target <= 0) {
            errors.targetAmount = "Target amount must be greater than 0.";
        }

        setGoalFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleGoalSubmit = async (e) => {
        e.preventDefault();
        if (!validateGoalForm()) return;

        setSubmittingGoal(true);
        setGoalSubmitError("");

        const payload = {
            goalName: goalForm.goalName.trim(),
            targetAmount: Number(goalForm.targetAmount),
            targetDate: goalForm.targetDate || null,
        };

        try {
            if (editingGoal) {
                await updateSavingsGoal(editingGoal.id, payload);
            } else {
                await createSavingsGoal(payload);
            }
            setGoalModalOpen(false);
            await fetchGoals();
        } catch (err) {
            setGoalSubmitError(getApiErrorMessage(err, "Failed to save savings goal."));
        } finally {
            setSubmittingGoal(false);
        }
    };

    const validateContribForm = () => {
        const errors = {};
        const amount = Number(contribForm.amount);
        if (!contribForm.amount || Number.isNaN(amount) || amount <= 0) {
            errors.amount = "Contribution amount must be greater than 0.";
        }
        setContribErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleContribSubmit = async (e) => {
        e.preventDefault();
        if (!contribGoal || !validateContribForm()) return;

        setSubmittingContrib(true);
        setContribSubmitError("");

        const payload = {
            amount: Number(contribForm.amount),
            contributionDate: contribForm.contributionDate || todayISO(),
        };

        try {
            await addContribution(contribGoal.id, payload);
            setContribGoal(null);
            await fetchGoals();
        } catch (err) {
            setContribSubmitError(getApiErrorMessage(err, "Failed to add contribution."));
        } finally {
            setSubmittingContrib(false);
        }
    };

    const handleDeleteGoal = async () => {
        if (!deletingGoal) return;
        setDeleting(true);
        try {
            await deleteSavingsGoal(deletingGoal.id);
            setDeletingGoal(null);
            await fetchGoals();
        } catch (err) {
            setError(getApiErrorMessage(err, "Unable to delete savings goal."));
            setDeletingGoal(null);
        } finally {
            setDeleting(false);
        }
    };

    if (loading) {
        return <Loading message="Loading savings goals..." />;
    }

    return (
        <div className="space-y-7">
            <PageHeader
                title="Savings Goals"
                subtitle="Plan for your future targets and track every contribution."
                action={
                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="wm-btn wm-btn-primary"
                    >
                        <Plus size={17} />
                        New Goal
                    </button>
                }
            />

            <ErrorMessage message={error} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <StatCard
                    title="Total Target"
                    amount={totals.target}
                    icon={Target}
                    tone="accent"
                    description={`${goals.length} active goal${goals.length === 1 ? "" : "s"}`}
                />
                <StatCard
                    title="Total Saved"
                    amount={totals.saved}
                    icon={PiggyBank}
                    tone="income"
                    valueColor="var(--color-income)"
                    description="Contributions made so far"
                />
                <StatCard
                    title="Remaining to Save"
                    amount={totals.remaining}
                    icon={Coins}
                    tone="sage"
                    description="Across all goals"
                />
            </div>

            {goals.length === 0 ? (
                <EmptyState
                    icon={PiggyBank}
                    title="No savings goals yet"
                    description="Create a savings goal like an emergency fund or vacation to start tracking progress."
                    action={
                        <button
                            type="button"
                            onClick={openCreateModal}
                            className="wm-btn wm-btn-primary"
                        >
                            <Plus size={17} />
                            Create Goal
                        </button>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                    {goals.map((goal) => {
                        const pct = Math.max(0, Number(goal.percentageCompleted || 0));
                        const isCompleted = goal.status === "COMPLETED" || pct >= 100;

                        return (
                            <div
                                key={goal.id}
                                className="wm-card wm-card-hover p-5 flex flex-col justify-between gap-4"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div
                                                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px]"
                                                style={{
                                                    backgroundColor: "var(--accent-secondary-soft)",
                                                    color: "var(--accent-secondary)",
                                                }}
                                            >
                                                <PiggyBank size={19} />
                                            </div>
                                            <div className="min-w-0">
                                                <h3
                                                    className="font-semibold truncate"
                                                    style={{ color: "var(--text-primary)" }}
                                                >
                                                    {goal.goalName}
                                                </h3>
                                                {goal.targetDate && (
                                                    <p
                                                        className="inline-flex items-center gap-1 text-xs mt-0.5"
                                                        style={{ color: "var(--text-secondary)" }}
                                                    >
                                                        <Calendar size={12} />
                                                        Target: {formatDate(goal.targetDate)}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {goal.status && (
                                            <span
                                                className="wm-badge"
                                                style={{
                                                    backgroundColor: isCompleted
                                                        ? "var(--color-income-soft)"
                                                        : "var(--accent-primary-soft)",
                                                    color: isCompleted
                                                        ? "var(--color-income)"
                                                        : "var(--accent-primary)",
                                                }}
                                            >
                                                {goal.status}
                                            </span>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <div
                                            className="flex justify-between text-xs tabular-nums"
                                            style={{ color: "var(--text-secondary)" }}
                                        >
                                            <span>
                                                Saved:{" "}
                                                <strong style={{ color: "var(--text-primary)" }}>
                                                    {formatCurrency(goal.savedAmount)}
                                                </strong>
                                            </span>
                                            <span>
                                                Target:{" "}
                                                <strong style={{ color: "var(--text-primary)" }}>
                                                    {formatCurrency(goal.targetAmount)}
                                                </strong>
                                            </span>
                                        </div>

                                        <ProgressBar
                                            percentage={pct}
                                            color={
                                                isCompleted
                                                    ? "var(--color-income)"
                                                    : "var(--accent-secondary)"
                                            }
                                        />

                                        <div className="flex justify-between text-xs tabular-nums">
                                            <span
                                                className="font-semibold"
                                                style={{ color: "var(--accent-secondary)" }}
                                            >
                                                {pct.toFixed(1)}% completed
                                            </span>
                                            <span style={{ color: "var(--text-secondary)" }}>
                                                {formatCurrency(goal.remainingAmount)} remaining
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div
                                    className="flex flex-wrap items-center justify-between gap-2 pt-3.5 border-t"
                                    style={{ borderColor: "var(--border-color)" }}
                                >
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => openContribModal(goal)}
                                            className="wm-btn py-1.5 px-3 text-xs"
                                            style={{
                                                backgroundColor: "var(--accent-primary-soft)",
                                                color: "var(--accent-primary)",
                                            }}
                                        >
                                            <Plus size={14} />
                                            Contribute
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => openHistoryModal(goal)}
                                            className="wm-btn wm-btn-secondary py-1.5 px-3 text-xs"
                                        >
                                            <History size={14} />
                                            History
                                        </button>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <button
                                            type="button"
                                            onClick={() => openEditModal(goal)}
                                            className="rounded-lg p-1.5 transition-colors"
                                            style={{ color: "var(--text-secondary)" }}
                                            title="Edit goal"
                                        >
                                            <Pencil size={15} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setDeletingGoal(goal)}
                                            className="rounded-lg p-1.5 transition-colors"
                                            style={{ color: "var(--color-expense)" }}
                                            title="Delete goal"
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

            {/* Create / Edit Goal Modal */}
            {goalModalOpen && (
                <Modal
                    title={editingGoal ? "Edit Savings Goal" : "Create Savings Goal"}
                    onClose={() => setGoalModalOpen(false)}
                >
                    <form onSubmit={handleGoalSubmit} className="space-y-4">
                        <ErrorMessage message={goalSubmitError} />

                        <FormInput
                            label="Goal Name"
                            name="goalName"
                            value={goalForm.goalName}
                            onChange={(e) =>
                                setGoalForm({ ...goalForm, goalName: e.target.value })
                            }
                            placeholder="e.g., Emergency Fund"
                            maxLength={100}
                            error={goalFormErrors.goalName}
                            required
                        />

                        <FormInput
                            label="Target Amount"
                            name="targetAmount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={goalForm.targetAmount}
                            onChange={(e) =>
                                setGoalForm({ ...goalForm, targetAmount: e.target.value })
                            }
                            placeholder="0.00"
                            error={goalFormErrors.targetAmount}
                            required
                        />

                        <FormInput
                            label="Target Date"
                            name="targetDate"
                            type="date"
                            value={goalForm.targetDate}
                            onChange={(e) =>
                                setGoalForm({ ...goalForm, targetDate: e.target.value })
                            }
                            helperText="Optional target date for reaching your goal"
                        />

                        <div className="flex justify-end gap-3 pt-3">
                            <button
                                type="button"
                                onClick={() => setGoalModalOpen(false)}
                                className="wm-btn wm-btn-secondary"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submittingGoal}
                                className="wm-btn wm-btn-primary"
                            >
                                {submittingGoal
                                    ? "Saving..."
                                    : editingGoal
                                        ? "Update Goal"
                                        : "Create Goal"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* Add Contribution Modal */}
            {contribGoal && (
                <Modal
                    title={`Add Contribution — ${contribGoal.goalName}`}
                    onClose={() => setContribGoal(null)}
                >
                    <form onSubmit={handleContribSubmit} className="space-y-4">
                        <ErrorMessage message={contribSubmitError} />

                        <div
                            className="rounded-[10px] p-3.5 text-sm flex justify-between border"
                            style={{
                                backgroundColor: "var(--bg-secondary)",
                                borderColor: "var(--border-color)",
                                color: "var(--text-secondary)",
                            }}
                        >
                            <span>Remaining to reach target:</span>
                            <strong
                                className="tabular-nums"
                                style={{ color: "var(--text-primary)" }}
                            >
                                {formatCurrency(contribGoal.remainingAmount)}
                            </strong>
                        </div>

                        <FormInput
                            label="Contribution Amount"
                            name="amount"
                            type="number"
                            step="0.01"
                            min="0.01"
                            value={contribForm.amount}
                            onChange={(e) =>
                                setContribForm({ ...contribForm, amount: e.target.value })
                            }
                            placeholder="0.00"
                            error={contribErrors.amount}
                            required
                        />

                        <FormInput
                            label="Contribution Date"
                            name="contributionDate"
                            type="date"
                            value={contribForm.contributionDate}
                            onChange={(e) =>
                                setContribForm({
                                    ...contribForm,
                                    contributionDate: e.target.value,
                                })
                            }
                        />

                        <div className="flex justify-end gap-3 pt-3">
                            <button
                                type="button"
                                onClick={() => setContribGoal(null)}
                                className="wm-btn wm-btn-secondary"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submittingContrib}
                                className="wm-btn wm-btn-primary"
                            >
                                {submittingContrib ? "Adding..." : "Add Contribution"}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {/* Contribution History Modal */}
            {historyGoal && (
                <Modal
                    title={`Contribution History — ${historyGoal.goalName}`}
                    onClose={() => setHistoryGoal(null)}
                >
                    {historyLoading ? (
                        <Loading message="Loading contributions..." />
                    ) : historyError ? (
                        <ErrorMessage message={historyError} />
                    ) : contributions.length === 0 ? (
                        <p
                            className="text-sm text-center py-6"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            No contributions recorded for this goal yet.
                        </p>
                    ) : (
                        <div
                            className="divide-y max-h-80 overflow-y-auto"
                            style={{ borderColor: "var(--border-color)" }}
                        >
                            {contributions.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between py-3 text-sm"
                                    style={{ borderColor: "var(--border-color)" }}
                                >
                                    <span style={{ color: "var(--text-secondary)" }}>
                                        {formatDate(item.contributionDate)}
                                    </span>
                                    <span
                                        className="font-semibold tabular-nums"
                                        style={{ color: "var(--color-income)" }}
                                    >
                                        +{formatCurrency(item.amount)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex justify-end pt-4">
                        <button
                            type="button"
                            onClick={() => setHistoryGoal(null)}
                            className="wm-btn wm-btn-primary"
                        >
                            Close
                        </button>
                    </div>
                </Modal>
            )}

            {/* Delete Confirmation */}
            {deletingGoal && (
                <ConfirmDialog
                    title="Delete Savings Goal"
                    message={`Are you sure you want to delete "${deletingGoal.goalName}" and its contributions?`}
                    loading={deleting}
                    onConfirm={handleDeleteGoal}
                    onCancel={() => setDeletingGoal(null)}
                />
            )}
        </div>
    );
}
