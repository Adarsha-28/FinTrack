import Modal from "./Modal";

export default function ConfirmDialog({
    title = "Confirm deletion",
    message = "Are you sure you want to delete this item?",
    confirmText = "Delete",
    loading = false,
    onConfirm,
    onCancel,
}) {
    return (
        <Modal title={title} onClose={onCancel}>
            <p
                className="mb-6 text-sm leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
            >
                {message}
            </p>

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="wm-btn wm-btn-secondary"
                >
                    Cancel
                </button>

                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={loading}
                    className="wm-btn wm-btn-danger"
                >
                    {loading ? "Processing..." : confirmText}
                </button>
            </div>
        </Modal>
    );
}
