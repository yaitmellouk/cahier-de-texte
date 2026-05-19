import { useEffect } from 'react';
import { router } from '@inertiajs/react';

export default function useWarnOnUnsavedChanges(isDirty) {
    useEffect(() => {
        // Native window beforeunload (handles refresh, closing tab)
        const handleBeforeUnload = (e) => {
            if (isDirty) {
                e.preventDefault();
                e.returnValue = ''; // Standard requirement for modern browsers
                return '';
            }
        };

        // Inertia router listener (handles internal navigation)
        const handleBeforeVisit = (e) => {
            if (isDirty) {
                if (!window.confirm('Vous avez des modifications non enregistrées. Quitter quand même ?')) {
                    e.preventDefault(); // Cancel the Inertia clear/visit
                }
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        const unsubscribe = router.on('before', handleBeforeVisit);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            unsubscribe();
        };
    }, [isDirty]);
}
