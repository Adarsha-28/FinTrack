import { formatCurrency } from "../../utils/formatCurrency";

const TONE_STYLES = {
    accent: {
        bg: "var(--accent-primary-soft)",
        color: "var(--accent-primary)",
    },
    sage: {
        bg: "var(--accent-secondary-soft)",
        color: "var(--accent-secondary)",
    },
    income: {
        bg: "var(--color-income-soft)",
        color: "var(--color-income)",
    },
    expense: {
        bg: "var(--color-expense-soft)",
        color: "var(--color-expense)",
    },
    warning: {
        bg: "var(--color-warning-soft)",
        color: "var(--color-warning)",
    },
};

export default function StatCard({
    title,
    amount,
    formattedValue,
    icon: Icon,
    tone = "accent",
    valueColor,
    description,
}) {
    const toneStyle = TONE_STYLES[tone] || TONE_STYLES.accent;

    return (
        <div className="wm-card p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3">
                <p
                    className="text-xs font-medium uppercase tracking-wider"
                    style={{ color: "var(--text-secondary)" }}
                >
                    {title}
                </p>
                {Icon && (
                    <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]"
                        style={{
                            backgroundColor: toneStyle.bg,
                            color: toneStyle.color,
                        }}
                    >
                        <Icon size={18} />
                    </div>
                )}
            </div>

            <h3
                className="mt-4 text-2xl font-bold tabular-nums"
                style={{ color: valueColor || "var(--text-primary)" }}
            >
                {formattedValue !== undefined ? formattedValue : formatCurrency(amount)}
            </h3>

            {description && (
                <p
                    className="mt-1.5 text-xs"
                    style={{ color: "var(--text-secondary)" }}
                >
                    {description}
                </p>
            )}
        </div>
    );
}
