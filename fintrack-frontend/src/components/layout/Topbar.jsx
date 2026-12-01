import { Menu, Sun, Moon } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";

const ROUTE_TITLES = {
    "/dashboard": "Overview",
    "/accounts": "Accounts",
    "/categories": "Categories",
    "/transactions": "Transactions",
    "/budgets": "Budgets",
    "/savings": "Savings Goals",
    "/reports": "Reports",
    "/settings": "Settings",
};

function Topbar({ user, onMenuClick }) {
    const location = useLocation();
    const { isDark, toggleTheme } = useTheme();
    const title = ROUTE_TITLES[location.pathname] || "FinTrack";

    const formattedToday = new Date().toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
    });

    const initials = (user?.name || "U")
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase();

    return (
        <header
            className="h-[72px] border-b flex items-center justify-between px-4 sm:px-6 lg:px-10 shrink-0"
            style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-color)",
            }}
        >
            <div className="flex items-center gap-3 min-w-0">
                <button
                    type="button"
                    onClick={onMenuClick}
                    className="lg:hidden rounded-[10px] p-2 transition-colors"
                    style={{
                        color: "var(--text-primary)",
                        backgroundColor: "var(--bg-secondary)",
                    }}
                    aria-label="Open navigation menu"
                >
                    <Menu size={20} />
                </button>

                <div className="min-w-0">
                    <h2
                        className="text-lg sm:text-xl font-semibold truncate"
                        style={{ color: "var(--text-primary)" }}
                    >
                        {title}
                    </h2>
                    <p
                        className="hidden sm:block text-xs"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        {formattedToday}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-2.5 sm:gap-3">
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                    title={isDark ? "Switch to light mode" : "Switch to dark mode"}
                    className="flex h-9 w-9 items-center justify-center rounded-[10px] border transition-colors"
                    style={{
                        backgroundColor: "var(--bg-secondary)",
                        borderColor: "var(--border-color)",
                        color: "var(--text-primary)",
                    }}
                >
                    {isDark ? <Sun size={17} /> : <Moon size={17} />}
                </button>

                <Link
                    to="/settings"
                    className="flex items-center gap-2.5 rounded-[10px] px-2 py-1.5 transition-colors hover:opacity-90"
                    style={{
                        border: "1px solid var(--border-color)",
                        backgroundColor: "var(--bg-main)",
                    }}
                >
                    <div
                        className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold shrink-0"
                        style={{
                            backgroundColor: "var(--accent-primary-soft)",
                            color: "var(--accent-primary)",
                        }}
                    >
                        {initials}
                    </div>
                    <div className="hidden sm:block text-left pr-1">
                        <p
                            className="text-xs font-semibold leading-tight"
                            style={{ color: "var(--text-primary)" }}
                        >
                            {user?.name || "User"}
                        </p>
                        <p
                            className="text-[11px] leading-tight"
                            style={{ color: "var(--text-secondary)" }}
                        >
                            {user?.email || "Account"}
                        </p>
                    </div>
                </Link>
            </div>
        </header>
    );
}

export default Topbar;
