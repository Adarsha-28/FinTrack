export default function ErrorMessage({ message }) {
    if (!message) return null;

    return (
        <div
            className="rounded-[10px] border px-4 py-3 text-sm"
            style={{
                backgroundColor: "var(--color-expense-soft)",
                borderColor: "var(--color-expense)",
                color: "var(--color-expense)",
            }}
        >
            {message}
        </div>
    );
}
