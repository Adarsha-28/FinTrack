import { useState } from "react";
import { Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

const SIDEBAR_STORAGE_KEY = "fintrack-sidebar-collapsed";

function MainLayout() {
    const { user, logout } = useAuth();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(() => {
        try {
            return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
        } catch {
            return false;
        }
    });

    const handleToggleCollapse = () => {
        setCollapsed((prev) => {
            const next = !prev;
            try {
                localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
            } catch {
                // Ignore storage write errors
            }
            return next;
        });
    };

    return (
        <div
            className="min-h-screen flex"
            style={{ backgroundColor: "var(--bg-main)", color: "var(--text-primary)" }}
        >
            {/* Desktop Collapsible Sidebar */}
            <div className="hidden lg:block lg:shrink-0 sticky top-0 h-screen">
                <Sidebar
                    collapsed={collapsed}
                    onToggleCollapse={handleToggleCollapse}
                    onLogout={logout}
                />
            </div>

            {/* Mobile Sidebar Drawer */}
            {mobileMenuOpen && (
                <div className="fixed inset-0 z-50 flex lg:hidden">
                    <div
                        className="fixed inset-0"
                        style={{ backgroundColor: "var(--overlay-bg)" }}
                        onClick={() => setMobileMenuOpen(false)}
                    />
                    <div className="relative z-10 h-full">
                        <Sidebar
                            collapsed={false}
                            onLogout={logout}
                            onClose={() => setMobileMenuOpen(false)}
                        />
                    </div>
                </div>
            )}

            <div className="flex-1 min-w-0 flex flex-col">
                <Topbar
                    user={user}
                    onMenuClick={() => setMobileMenuOpen(true)}
                />

                <main className="flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
                    <div className="mx-auto max-w-[1320px]">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}

export default MainLayout;
