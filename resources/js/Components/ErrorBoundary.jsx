import React from 'react';
import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary';

function ErrorFallback({ error, resetErrorBoundary }) {
    return (
        <div className="min-h-screen flex items-center justify-center bg-surface-50 p-6">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-card p-8 text-center border border-danger-100">
                <div className="w-16 h-16 bg-danger-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-8 h-8 text-danger-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Un problème est survenu</h2>
                <p className="text-slate-500 mb-6 text-sm">
                    Une erreur inattendue s'est produite lors du chargement de ce composant.
                    Vous pouvez essayer de recharger la page.
                </p>

                {process.env.NODE_ENV === 'development' && (
                    <div className="mb-6 p-4 bg-danger-50 text-danger-700 rounded-lg text-left text-xs font-mono overflow-auto max-h-40 border border-danger-200">
                        {error.message}
                    </div>
                )}

                <div className="flex gap-3 justify-center">
                    <button
                        onClick={resetErrorBoundary}
                        className="btn-primary px-5 py-2.5"
                    >
                        Réessayer
                    </button>
                    <button
                        onClick={() => window.location.reload()}
                        className="btn-secondary px-5 py-2.5"
                    >
                        Recharger la page
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function ErrorBoundary({ children }) {
    return (
        <ReactErrorBoundary FallbackComponent={ErrorFallback}>
            {children}
        </ReactErrorBoundary>
    );
}
