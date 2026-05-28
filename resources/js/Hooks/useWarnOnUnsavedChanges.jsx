import { useEffect, useRef, useState, useCallback } from 'react';
import { router } from '@inertiajs/react';
import Modal from '@/Components/Modal';

/**
 * Hook that shows a styled modal when navigating away with unsaved changes.
 * Replaces the native window.confirm() dialog.
 *
 * Usage:
 *   const { UnsavedModal } = useWarnOnUnsavedChanges(isDirty);
 *   return <>...your form...<UnsavedModal /></>;
 */
export default function useWarnOnUnsavedChanges(isDirty) {
    const [showModal, setShowModal] = useState(false);
    const pendingUrl = useRef(null);
    const skipGuard = useRef(false);

    const handleConfirm = useCallback(() => {
        setShowModal(false);
        if (pendingUrl.current) {
            const url = pendingUrl.current;
            pendingUrl.current = null;
            skipGuard.current = true;
            router.visit(url);
        }
    }, []);

    const handleCancel = useCallback(() => {
        setShowModal(false);
        pendingUrl.current = null;
    }, []);

    useEffect(() => {
        const handleBeforeUnload = (e) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = '';
                return '';
            }
        };

        const handleBeforeVisit = (event) => {
            const method = (event.detail.visit.method || 'get').toLowerCase();

            // Only block GET navigations (link clicks, menu navigation).
            // Let form submissions (POST, PUT, PATCH, DELETE) through — those
            // are intentional actions like "Publish", "Save", "Delete", etc.
            if (method !== 'get') return;

            if (!isDirty || skipGuard.current) {
                skipGuard.current = false;
                return;
            }

            event.preventDefault();
            pendingUrl.current = event.detail.visit.url;
            setShowModal(true);
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        const unsubscribe = router.on('before', handleBeforeVisit);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            unsubscribe();
        };
    }, [isDirty]);

    function UnsavedModal() {
        return (
            <Modal show={showModal} maxWidth="md" onClose={handleCancel}>
                <div className="p-6">
                    <div className="flex items-start gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-warning-50">
                            <svg className="h-5 w-5 text-warning-600" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M8.485 2.495c.673-1.167 2.357-1.167 3.03 0l6.28 10.875c.673 1.167-.168 2.625-1.516 2.625H3.72c-1.347 0-2.189-1.458-1.515-2.625L8.485 2.495zM10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zm0 9a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
                            </svg>
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold text-slate-900">
                                Modifications non enregistrées
                            </h3>
                            <p className="mt-2 text-sm text-slate-500">
                                Vous avez des modifications non enregistrées. Êtes-vous sûr de vouloir quitter cette page ?
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 flex items-center justify-end gap-3">
                        <button type="button" onClick={handleCancel} className="btn-secondary whitespace-nowrap">
                            Annuler
                        </button>
                        <button
                            type="button"
                            onClick={handleConfirm}
                            className="inline-flex items-center whitespace-nowrap rounded-lg bg-warning-500 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-warning-600 focus:outline-none focus:ring-2 focus:ring-warning-200"
                        >
                            Quitter sans enregistrer
                        </button>
                    </div>
                </div>
            </Modal>
        );
    }

    return { UnsavedModal };
}
