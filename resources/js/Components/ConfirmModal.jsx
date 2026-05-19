import Modal from '@/Components/Modal';

export default function ConfirmModal({
    show = false,
    title = 'Confirmer l\'action',
    message = 'Êtes-vous sûr de vouloir continuer ?',
    confirmLabel = 'Confirmer',
    cancelLabel = 'Annuler',
    variant = 'danger',
    onConfirm = () => {},
    onCancel = () => {},
}) {
    const variants = {
        danger: 'bg-danger-600 text-white hover:bg-danger-700',
        warning: 'bg-warning-500 text-white hover:bg-warning-600',
        primary: 'bg-primary-600 text-white hover:bg-primary-700',
    };

    const iconBg = {
        danger: 'bg-danger-50',
        warning: 'bg-warning-50',
        primary: 'bg-primary-50',
    };

    const iconColor = {
        danger: 'text-danger-600',
        warning: 'text-warning-600',
        primary: 'text-primary-600',
    };

    return (
        <Modal show={show} maxWidth="sm" onClose={onCancel}>
            <div className="p-6">
                <div className="flex items-start gap-4">
                    <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${iconBg[variant]}`}>
                        <svg className={`h-5 w-5 ${iconColor[variant]}`} viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.168 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                        </svg>
                    </div>
                    <div className="flex-1">
                        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
                        <p className="mt-2 text-sm text-slate-500">{message}</p>
                    </div>
                </div>

                <div className="mt-6 flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="btn-secondary"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        className={`btn ${variants[variant]}`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
