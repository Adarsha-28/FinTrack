export default function FormInput({
    label,
    name,
    type = "text",
    value,
    onChange,
    placeholder,
    error,
    required = false,
    disabled = false,
    min,
    max,
    step,
    maxLength,
    helperText,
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

            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
                min={min}
                max={max}
                step={step}
                maxLength={maxLength}
                className="wm-input"
                style={
                    error
                        ? { borderColor: "var(--color-expense)" }
                        : undefined
                }
            />

            {error && (
                <p className="mt-1.5 text-xs" style={{ color: "var(--color-expense)" }}>
                    {error}
                </p>
            )}
            {!error && helperText && (
                <p className="mt-1.5 text-xs" style={{ color: "var(--text-secondary)" }}>
                    {helperText}
                </p>
            )}
        </div>
    );
}
