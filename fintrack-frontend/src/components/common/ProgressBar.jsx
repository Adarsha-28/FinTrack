export default function ProgressBar({
    percentage = 0,
    color = "var(--accent-primary)",
    heightClass = "h-2",
}) {
    const safePct = Math.max(0, Math.min(Number(percentage) || 0, 100));

    return (
        <div
            className={`w-full ${heightClass} rounded-full overflow-hidden`}
            style={{ backgroundColor: "var(--bg-secondary)" }}
        >
            <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                    width: `${safePct}%`,
                    backgroundColor: color,
                }}
            />
        </div>
    );
}
