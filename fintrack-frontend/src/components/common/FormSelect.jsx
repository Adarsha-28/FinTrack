export default function FormSelect({
    label,
    name,
    value,
    onChange,
    options = [],
    placeholder = "Select an option",
    error,
    required = false,
    disabled = false,
    className = "",
}) {
    return (
        <div className={className}>
            {label && (
                <label
                    htmlFor={name}
                    className="block text-sm font-medium mb-1.5"
                    style={{ color: "var(--text-primary)" }}
                >
                    {label}
                    {required && (
                        <span className="ml-0.5" style={{ color: "var(--color-expense)" }}>
                            *
                        </span>
                    )}
                </label>
            )}

            <select
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                required={required}
                disabled={disabled}
                className="wm-select"
                style={
                    error
                        ? { borderColor: "var(--color-expense)" }
                        : undefined
                }
            >
                {placeholder && <option value="">{placeholder}</option>}
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                        {opt.label}
                    </option>
                ))}
            </select>

            {error && (
                <p className="mt-1.5 text-xs" style={{ color: "var(--color-expense)" }}>
                    {error}
                </p>
            )}
        </div>
    );
}
