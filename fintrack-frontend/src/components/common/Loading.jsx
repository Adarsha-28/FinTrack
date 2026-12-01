export default function Loading({ message = "Loading..." }) {
    return (
        <div className="flex min-h-48 items-center justify-center gap-3">
            <div
                className="h-5 w-5 animate-spin rounded-full border-2 border-t-transparent"
                style={{
                    borderColor: "var(--accent-primary)",
                    borderTopColor: "transparent",
                }}
            />
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                {message}
            </p>
        </div>
    );
}
