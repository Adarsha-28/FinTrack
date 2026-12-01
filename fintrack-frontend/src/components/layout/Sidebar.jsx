import { NavLink } from "react-router-dom";
import {
    Wallet,
    LayoutDashboard,
    CreditCard,
    Tags,
    ArrowLeftRight,
    PiggyBank,
    ChartNoAxesCombined,
    Settings,
    LogOut,
    X,
    PanelLeftClose,
    PanelLeftOpen,
} from "lucide-react";

const menuItems = [
    { name: "Overview", path: "/dashboard", icon: LayoutDashboard },
    { name: "Transactions", path: "/transactions", icon: ArrowLeftRight },
    { name: "Accounts", path: "/accounts", icon: Wallet },
    { name: "Categories", path: "/categories", icon: Tags },
    { name: "Budgets", path: "/budgets", icon: CreditCard },
    { name: "Savings Goals", path: "/savings", icon: PiggyBank },
    { name: "Reports", path: "/reports", icon: ChartNoAxesCombined },
    { name: "Settings", path: "/settings", icon: Settings },
];

function Sidebar({ collapsed = false, onToggleCollapse, onLogout, onClose }) {
    return (
        <aside
            className={`h-full min-h-screen flex flex-col border-r transition-[width] duration-200 ease-out select-none ${
                collapsed ? "w-[76px]" : "w-[248px]"
            }`}
            style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-color)",
            }}
        >
            {/* Brand Header */}
            <div
                className={`h-[72px] flex items-center border-b px-4 ${
                    collapsed ? "justify-center" : "justify-between px-5"
                }`}
                style={{ borderColor: "var(--border-color)" }}
            >
                <div className="flex items-center gap-3 min-w-0">
                    <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]"
                        style={{
                            backgroundColor: "var(--accent-primary)",
                            color: "var(--text-on-accent)",
                        }}
                    >
                        <Wallet size={19} />
                    </div>

                    {!collapsed && (
                        <div className="min-w-0">
                            <span
                                className="block text-[17px] font-bold leading-tight tracking-tight"
                                style={{
                                    fontFamily: "var(--font-heading)",
                                    color: "var(--text-primary)",
                                }}
                            >
                                FinTrack
                            </span>
                            <span
                                className="block text-[11px] leading-tight"
                                style={{ color: "var(--text-secondary)" }}
                            >
                                Personal Finance
                            </span>
                        </div>
                    )}
                </div>

                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        className="lg:hidden rounded-lg p-1.5 transition-colors"
                        style={{ color: "var(--text-secondary)" }}
                        aria-label="Close navigation"
                    >
                        <X size={19} />
                    </button>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-5 space-y-1">
                {!collapsed && (
                    <p
                        className="px-3 mb-2.5 text-[11px] font-semibold uppercase tracking-wider"
                        style={{ color: "var(--text-secondary)" }}
                    >
                        Workspace
                    </p>
                )}

                {menuItems.map((item) => {
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => onClose && onClose()}
                            title={collapsed ? item.name : undefined}
                            className={({ isActive }) =>
                                `group relative flex items-center gap-3 rounded-[10px] py-2.5 text-sm font-medium transition-colors ${
                                    collapsed ? "justify-center px-2" : "px-3.5"
                                } ${isActive ? "wm-nav-active" : ""}`
                            }
                            style={({ isActive }) => ({
                                backgroundColor: isActive
                                    ? "var(--accent-primary-soft)"
                                    : "transparent",
                                color: isActive
                                    ? "var(--accent-primary)"
                                    : "var(--text-secondary)",
                            })}
                        >
                            <Icon size={18} className="shrink-0" />
                            {!collapsed && (
                                <span className="truncate">{item.name}</span>
                            )}

                            {collapsed && (
                                <span
                                    className="pointer-events-none absolute left-full ml-3 z-50 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium opacity-0 shadow-md transition-opacity group-hover:opacity-100 hidden lg:block"
                                    style={{
                                        backgroundColor: "var(--bg-card)",
                                        color: "var(--text-primary)",
                                        border: "1px solid var(--border-color)",
                                    }}
                                >
                                    {item.name}
                                </span>
                            )}
                        </NavLink>
                    );
                })}
            </nav>

            {/* Footer Controls */}
            <div
                className="p-3 border-t space-y-1"
                style={{ borderColor: "var(--border-color)" }}
            >
                {onToggleCollapse && (
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                        className={`hidden lg:flex items-center gap-3 w-full rounded-[10px] py-2.5 text-sm font-medium transition-colors hover:opacity-90 ${
                            collapsed ? "justify-center px-2" : "px-3.5"
                        }`}
                        style={{ color: "var(--text-secondary)" }}
                    >
                        {collapsed ? (
                            <PanelLeftOpen size={18} />
                        ) : (
                            <>
                                <PanelLeftClose size={18} />
                                <span>Collapse</span>
                            </>
                        )}
                    </button>
                )}

                <button
                    type="button"
                    onClick={onLogout}
                    title={collapsed ? "Logout" : undefined}
                    className={`group relative flex items-center gap-3 w-full rounded-[10px] py-2.5 text-sm font-medium transition-colors ${
                        collapsed ? "justify-center px-2" : "px-3.5"
                    }`}
                    style={{ color: "var(--color-expense)" }}
                >
                    <LogOut size={18} className="shrink-0" />
                    {!collapsed && <span>Logout</span>}

                    {collapsed && (
                        <span
                            className="pointer-events-none absolute left-full ml-3 z-50 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-medium opacity-0 shadow-md transition-opacity group-hover:opacity-100 hidden lg:block"
                            style={{
                                backgroundColor: "var(--bg-card)",
                                color: "var(--color-expense)",
                                border: "1px solid var(--border-color)",
                            }}
                        >
                            Logout
                        </span>
                    )}
                </button>
            </div>
        </aside>
    );
}

export default Sidebar;
