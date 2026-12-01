import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({
    page,
    totalPages,
    totalElements,
    size,
    onPageChange,
}) {
    if (!totalPages || totalPages <= 1) return null;

    const startItem = page * size + 1;
    const endItem = Math.min((page + 1) * size, totalElements);

    return (
        <div className="wm-card flex flex-wrap items-center justify-between gap-4 px-5 py-3.5">
            <p className="text-sm tabular-nums" style={{ color: "var(--text-secondary)" }}>
                Showing <strong style={{ color: "var(--text-primary)" }}>{startItem}</strong> to{" "}
                <strong style={{ color: "var(--text-primary)" }}>{endItem}</strong> of{" "}
                <strong style={{ color: "var(--text-primary)" }}>{totalElements}</strong> results
            </p>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={() => onPageChange(page - 1)}
                    disabled={page === 0}
                    className="wm-btn wm-btn-secondary py-1.5 px-3 text-xs"
                >
                    <ChevronLeft size={15} />
                    Previous
                </button>

                <span
                    className="text-xs px-2 tabular-nums"
                    style={{ color: "var(--text-secondary)" }}
                >
                    Page <strong style={{ color: "var(--text-primary)" }}>{page + 1}</strong> of{" "}
                    <strong style={{ color: "var(--text-primary)" }}>{totalPages}</strong>
                </span>

                <button
                    type="button"
                    onClick={() => onPageChange(page + 1)}
                    disabled={page >= totalPages - 1}
                    className="wm-btn wm-btn-secondary py-1.5 px-3 text-xs"
                >
                    Next
                    <ChevronRight size={15} />
                </button>
            </div>
        </div>
    );
}
