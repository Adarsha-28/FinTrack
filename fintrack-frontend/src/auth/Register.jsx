import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet, Eye, EyeOff, Sun, Moon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { getApiErrorMessage } from "../api/axiosConfig";

function Register() {
    const navigate = useNavigate();
    const { register } = useAuth();
    const { isDark, toggleTheme } = useTheme();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (formData.password !== formData.confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);

        try {
            await register({
                name: formData.name.trim(),
                email: formData.email.trim(),
                password: formData.password,
            });
            navigate("/", {
                replace: true,
                state: { message: "Account created successfully. Please sign in." },
            });
        } catch (err) {
            setError(getApiErrorMessage(err, "Registration failed. Please try again."));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div
            className="min-h-screen grid grid-cols-1 lg:grid-cols-2"
            style={{ backgroundColor: "var(--bg-main)", color: "var(--text-primary)" }}
        >
            {/* Left Editorial Brand Panel */}
            <div
                className="hidden lg:flex flex-col justify-between p-12 border-r relative overflow-hidden"
                style={{
                    backgroundColor: "var(--bg-secondary)",
                    borderColor: "var(--border-color)",
                }}
            >
                <div className="flex items-center gap-3 relative z-10">
                    <div
                        className="flex h-10 w-10 items-center justify-center rounded-[10px]"
                        style={{
                            backgroundColor: "var(--accent-primary)",
                            color: "var(--text-on-accent)",
                        }}
                    >
                        <Wallet size={20} />
                    </div>
                    <span
                        className="text-xl font-bold"
                        style={{ fontFamily: "var(--font-heading)" }}
                    >
                        FinTrack
                    </span>
                </div>

                <div className="max-w-md space-y-5 relative z-10">
                    <p
                        className="text-xs font-semibold uppercase tracking-widest"
                        style={{ color: "var(--accent-primary)" }}
                    >
                        Start With Clarity
                    </p>
                    <h1
                        className="text-4xl font-semibold leading-tight"
                        style={{ color: "var(--text-primary)" }}
                    >
                        Build mindful habits around your income and spending.
                    </h1>
                    <p
                        className="text-sm leading-relaxed"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Create your account to organize accounts, monitor monthly budgets, and visualize your financial progress effortlessly.
                    </p>
                </div>

                <p className="text-xs relative z-10" style={{ color: "var(--text-secondary)" }}>
                    FinTrack · Warm Minimalist Personal Finance
                </p>

                <div
                    className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full border"
                    style={{ borderColor: "var(--border-strong)", opacity: 0.6 }}
                />
                <div
                    className="pointer-events-none absolute -bottom-12 -right-12 h-56 w-56 rounded-full border"
                    style={{ borderColor: "var(--accent-secondary)", opacity: 0.3 }}
                />
            </div>

            {/* Right Form Panel */}
            <div className="flex flex-col justify-center items-center p-6 sm:p-10 relative">
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                    className="absolute top-6 right-6 flex h-9 w-9 items-center justify-center rounded-[10px] border transition-colors"
                    style={{
                        backgroundColor: "var(--bg-card)",
                        borderColor: "var(--border-color)",
                        color: "var(--text-primary)",
                    }}
                >
                    {isDark ? <Sun size={17} /> : <Moon size={17} />}
                </button>

                <div className="w-full max-w-md wm-card p-8 sm:p-9">
                    <div className="flex lg:hidden items-center justify-center gap-2.5 mb-7">
                        <div
                            className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                            style={{
                                backgroundColor: "var(--accent-primary)",
                                color: "var(--text-on-accent)",
                            }}
                        >
                            <Wallet size={18} />
                        </div>
                        <span
                            className="text-xl font-bold"
                            style={{ fontFamily: "var(--font-heading)" }}
                        >
                            FinTrack
                        </span>
                    </div>

                    <div className="mb-7">
                        <h2
                            className="text-2xl font-semibold"
                            style={{ color: "var(--text-primary)" }}
                        >
                            Create your account
                        </h2>
                        <p
                            className="text-sm mt-1.5"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            Start managing your finances with calm precision.
                        </p>
                    </div>

                    {error && (
                        <div
                            className="rounded-[10px] border px-3.5 py-2.5 mb-5 text-sm"
                            style={{
                                backgroundColor: "var(--color-expense-soft)",
                                borderColor: "var(--color-expense)",
                                color: "var(--color-expense)",
                            }}
                        >
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label
                                htmlFor="reg-name"
                                className="block text-sm font-medium mb-1.5"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Full name
                            </label>
                            <input
                                id="reg-name"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter your name"
                                maxLength={100}
                                required
                                className="wm-input"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="reg-email"
                                className="block text-sm font-medium mb-1.5"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Email address
                            </label>
                            <input
                                id="reg-email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                maxLength={150}
                                required
                                className="wm-input"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="reg-password"
                                className="block text-sm font-medium mb-1.5"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="reg-password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Create a password"
                                    minLength={8}
                                    maxLength={72}
                                    required
                                    className="wm-input pr-11"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3.5 top-1/2 -translate-y-1/2"
                                    style={{ color: "var(--text-secondary)" }}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            <p className="text-xs mt-1.5" style={{ color: "var(--text-secondary)" }}>
                                At least 8 characters.
                            </p>
                        </div>

                        <div>
                            <label
                                htmlFor="reg-confirm"
                                className="block text-sm font-medium mb-1.5"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Confirm password
                            </label>
                            <input
                                id="reg-confirm"
                                type={showPassword ? "text" : "password"}
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                placeholder="Re-enter your password"
                                minLength={8}
                                maxLength={72}
                                required
                                className="wm-input"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="wm-btn wm-btn-primary w-full py-2.5 mt-2"
                        >
                            {submitting ? "Creating account..." : "Create account"}
                        </button>
                    </form>

                    <p
                        className="text-center text-sm mt-7"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Already have an account?{" "}
                        <Link
                            to="/"
                            className="font-semibold hover:underline"
                            style={{ color: "var(--accent-primary)" }}
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Register;
