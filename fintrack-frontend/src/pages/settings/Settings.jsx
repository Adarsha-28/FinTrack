import { Sun, Moon, LogOut, User, Palette, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import PageHeader from "../../components/common/PageHeader";

export default function Settings() {
    const { user, logout } = useAuth();
    const { theme, setTheme } = useTheme();

    const initials = (user?.name || "U")
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <div className="space-y-7 max-w-3xl">
            <PageHeader
                title="Settings"
                subtitle="Manage your profile details, appearance preferences, and active session."
            />

            {/* Profile Information */}
            <section className="wm-card p-6 space-y-5">
                <div className="flex items-center gap-3">
                    <div
                        className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                        style={{
                            backgroundColor: "var(--accent-primary-soft)",
                            color: "var(--accent-primary)",
                        }}
                    >
                        <User size={18} />
                    </div>
                    <div>
                        <h2
                            className="text-base font-semibold"
                            style={{ color: "var(--text-primary)" }}
                        >
                            Profile Information
                        </h2>
                        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                            Your authenticated FinTrack account details
                        </p>
                    </div>
                </div>

                <div
                    className="flex items-center gap-4 rounded-[12px] border p-4"
                    style={{
                        backgroundColor: "var(--bg-secondary)",
                        borderColor: "var(--border-color)",
                    }}
                >
                    <div
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-base font-bold"
                        style={{
                            backgroundColor: "var(--accent-primary)",
                            color: "var(--text-on-accent)",
                        }}
                    >
                        {initials}
                    </div>
                    <div className="min-w-0">
                        <p
                            className="font-semibold truncate"
                            style={{ color: "var(--text-primary)" }}
                        >
                            {user?.name || "FinTrack User"}
                        </p>
                        <p
                            className="text-sm truncate"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            {user?.email || "—"}
                        </p>
                    </div>
                </div>
            </section>

            {/* Appearance Preferences */}
            <section className="wm-card p-6 space-y-5">
                <div className="flex items-center gap-3">
                    <div
                        className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                        style={{
                            backgroundColor: "var(--accent-secondary-soft)",
                            color: "var(--accent-secondary)",
                        }}
                    >
                        <Palette size={18} />
                    </div>
                    <div>
                        <h2
                            className="text-base font-semibold"
                            style={{ color: "var(--text-primary)" }}
                        >
                            Appearance
                        </h2>
                        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                            Choose between Warm Light and Warm Dark themes
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <button
                        type="button"
                        onClick={() => setTheme("light")}
                        className="flex items-center gap-3 rounded-[12px] border p-4 text-left transition-colors"
                        style={{
                            backgroundColor:
                                theme === "light"
                                    ? "var(--accent-primary-soft)"
                                    : "var(--bg-main)",
                            borderColor:
                                theme === "light"
                                    ? "var(--accent-primary)"
                                    : "var(--border-color)",
                        }}
                    >
                        <div
                            className="flex h-9 w-9 items-center justify-center rounded-lg"
                            style={{
                                backgroundColor: "#FFFDF8",
                                color: "#B86E4B",
                                border: "1px solid #E8E1D5",
                            }}
                        >
                            <Sun size={17} />
                        </div>
                        <div>
                            <p
                                className="text-sm font-semibold"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Light Mode
                            </p>
                            <p
                                className="text-xs"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                Warm cream &amp; terracotta
                            </p>
                        </div>
                    </button>

                    <button
                        type="button"
                        onClick={() => setTheme("dark")}
                        className="flex items-center gap-3 rounded-[12px] border p-4 text-left transition-colors"
                        style={{
                            backgroundColor:
                                theme === "dark"
                                    ? "var(--accent-primary-soft)"
                                    : "var(--bg-main)",
                            borderColor:
                                theme === "dark"
                                    ? "var(--accent-primary)"
                                    : "var(--border-color)",
                        }}
                    >
                        <div
                            className="flex h-9 w-9 items-center justify-center rounded-lg"
                            style={{
                                backgroundColor: "#292B25",
                                color: "#D69A78",
                                border: "1px solid #3A3C34",
                            }}
                        >
                            <Moon size={17} />
                        </div>
                        <div>
                            <p
                                className="text-sm font-semibold"
                                style={{ color: "var(--text-primary)" }}
                            >
                                Dark Mode
                            </p>
                            <p
                                className="text-xs"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                Deep olive charcoal
                            </p>
                        </div>
                    </button>
                </div>
            </section>

            {/* Session & Security */}
            <section className="wm-card p-6 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div
                        className="flex h-9 w-9 items-center justify-center rounded-[10px]"
                        style={{
                            backgroundColor: "var(--color-expense-soft)",
                            color: "var(--color-expense)",
                        }}
                    >
                        <ShieldCheck size={18} />
                    </div>
                    <div>
                        <h2
                            className="text-base font-semibold"
                            style={{ color: "var(--text-primary)" }}
                        >
                            Session
                        </h2>
                        <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                            Sign out of your current FinTrack session
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={logout}
                    className="wm-btn wm-btn-danger"
                >
                    <LogOut size={16} />
                    Logout
                </button>
            </section>
        </div>
    );
}
