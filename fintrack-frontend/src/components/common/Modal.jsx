import { X } from "lucide-react";

export default function Modal({ title, onClose, children }) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: "var(--overlay-bg)" }}
            onClick={onClose}
        >
            <div
                className="wm-card max-h-[90vh] w-full max-w-lg overflow-y-auto"
                style={{ boxShadow: "var(--shadow-md)" }}
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    className="flex items-center justify-between border-b px-6 py-4"
                    style={{ borderColor: "var(--border-color)" }}
                >
                    <h2
                        className="text-lg font-semibold"
                        style={{ color: "var(--text-primary)" }}
                    >
                        {title}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-1.5 transition-colors"
                        style={{ color: "var(--text-secondary)" }}
                        aria-label="Close"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="p-6">{children}</div>
            </div>
        </div>
    );
}
