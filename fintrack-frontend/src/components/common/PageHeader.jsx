export default function PageHeader({ title, subtitle, action }) {
    return (
        <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
                <h1
                    className="text-2xl font-semibold"
                    style={{ color: "var(--text-primary)" }}
                >
                    {title}
                </h1>
                {subtitle && (
                    <p
                        className="mt-1 text-sm"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        {subtitle}
                    </p>
                )}
            </div>
            {action && <div className="flex flex-wrap items-center gap-2.5">{action}</div>}
        </div>
    );
}
