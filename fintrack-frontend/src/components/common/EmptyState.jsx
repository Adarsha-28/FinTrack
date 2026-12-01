export default function EmptyState({
    icon: Icon,
    title = "No data found",
    description,
    action,
}) {
    return (
        <div className="wm-card p-10 text-center">
            {Icon && (
                <div
                    className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl"
                    style={{
                        backgroundColor: "var(--accent-primary-soft)",
                        color: "var(--accent-primary)",
                    }}
                >
                    <Icon size={22} />
                </div>
            )}
            <h3
                className="text-base font-semibold"
                style={{ color: "var(--text-primary)" }}
            >
                {title}
            </h3>
            {description && (
                <p
                    className="mt-1.5 text-sm max-w-md mx-auto leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                >
                    {description}
                </p>
            )}
            {action && <div className="mt-5 flex justify-center">{action}</div>}
        </div>
    );
}
