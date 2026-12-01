import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Wallet, Eye, EyeOff, Sun, Moon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { getApiErrorMessage } from "../api/axiosConfig";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const { isDark, toggleTheme } = useTheme();
    const successMessage = location.state?.message || "";

    const [formData, setFormData] = useState({
        email: "",
        password: "",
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
        setSubmitting(true);

        try {
            await login(formData);
            navigate("/dashboard", { replace: true });
        } catch (err) {
            setError(getApiErrorMessage(err, "Invalid email or password."));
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
                        Personal Finance Workspace
                    </p>
                    <h1
                        className="text-4xl font-semibold leading-tight"
                        style={{ color: "var(--text-primary)" }}
                    >
                        Clarity and calm for every financial decision.
                    </h1>
                    <p
                        className="text-sm leading-relaxed"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Track accounts, categorize transactions, set thoughtful monthly budgets, and build lasting savings goals in one quiet space.
                    </p>
                </div>

                <p className="text-xs relative z-10" style={{ color: "var(--text-secondary)" }}>
                    FinTrack · Built for intentional money management
                </p>

                {/* Minimal geometric accent */}
                <div
                    className="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full border"
                    style={{ borderColor: "var(--border-strong)", opacity: 0.6 }}
                />
                <div
                    className="pointer-events-none absolute -bottom-12 -right-12 h-56 w-56 rounded-full border"
                    style={{ borderColor: "var(--accent-primary)", opacity: 0.25 }}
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
                            Welcome back
                        </h2>
                        <p
                            className="text-sm mt-1.5"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            Sign in to continue to your workspace.
                        </p>
                    </div>

                    {successMessage && (
                        <div
                            className="rounded-[10px] border px-3.5 py-2.5 mb-5 text-sm"
                            style={{
                                backgroundColor: "var(--color-income-soft)",
                                borderColor: "var(--color-income)",
                                color: "var(--color-income)",
                            }}
                        >
                            {successMessage}
                        </div>
                    )}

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

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label
                                htmlFor="login-email"
                                className="block text-sm font-medium mb-1.5"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Email address
                            </label>
                            <input
                                id="login-email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="you@example.com"
                                required
                                className="wm-input"
                            />
                        </div>

                        <div>
                            <label
                                htmlFor="login-password"
                                className="block text-sm font-medium mb-1.5"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="login-password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder="Enter your password"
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
                        </div>

                        <button
                            type="submit"
                            disabled={submitting}
                            className="wm-btn wm-btn-primary w-full py-2.5"
                        >
                            {submitting ? "Signing in..." : "Sign in"}
                        </button>
                    </form>

                    <p
                        className="text-center text-sm mt-7"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Don&apos;t have an account?{" "}
                        <Link
                            to="/register"
                            className="font-semibold hover:underline"
                            style={{ color: "var(--accent-primary)" }}
                        >
                            Create account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

export default Login;
