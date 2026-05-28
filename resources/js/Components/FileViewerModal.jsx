import React, { useState, useEffect, useCallback } from 'react';

/* ─── Icon helpers ─── */
const DownloadIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);
const CloseIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
    </svg>
);
const ExpandIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
    </svg>
);
const PdfIcon = () => (
    <svg className="w-6 h-6 text-danger-400" fill="currentColor" viewBox="0 0 24 24">
        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 2l5 5h-5V4zM6 20V4h6v6h6v10H6z" />
        <text x="7" y="17" fontSize="6" fontWeight="bold" fill="currentColor">PDF</text>
    </svg>
);
const VideoIcon = () => (
    <svg className="w-6 h-6 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
const ImageIcon = () => (
    <svg className="w-6 h-6 text-success-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const formatSize = (bytes) => {
    if (!bytes) return '';
    const kb = bytes / 1024;
    return kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
};

const getFileCategory = (att) => {
    if (att.type === 'video') return 'video';
    if (att.type === 'image') return 'image';
    const mime = (att.mime_type || '').toLowerCase();
    const name = (att.original_name || '').toLowerCase();
    if (mime === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
    if (mime.startsWith('video/')) return 'video';
    if (mime.startsWith('image/')) return 'image';
    return 'other';
};

const getCategoryIcon = (category) => {
    switch (category) {
        case 'pdf': return <PdfIcon />;
        case 'video': return <VideoIcon />;
        case 'image': return <ImageIcon />;
        default: return <PdfIcon />;
    }
};

/* ─── Main Modal Component ─── */
export default function FileViewerModal({ attachment, onClose }) {
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [imageZoom, setImageZoom] = useState(1);

    const category = attachment ? getFileCategory(attachment) : null;

    /* Close on ESC */
    const handleKeyDown = useCallback((e) => {
        if (e.key === 'Escape') onClose();
    }, [onClose]);

    useEffect(() => {
        if (attachment) {
            document.addEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'hidden';
            setIsLoading(true);
            setImageZoom(1);
        }
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = '';
        };
    }, [attachment, handleKeyDown]);

    if (!attachment) return null;

    const toggleFullscreen = () => setIsFullscreen(f => !f);

    /* ─── Render the file content ─── */
    const renderContent = () => {
        switch (category) {
            case 'pdf':
                return (
                    <div className="relative w-full h-full bg-slate-900">
                        {isLoading && (
                            <div className="absolute inset-0 flex items-center justify-center z-10">
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-10 h-10 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                                    <span className="text-sm text-white/70">Chargement du PDF...</span>
                                </div>
                            </div>
                        )}
                        <iframe
                            src={attachment.url + '#toolbar=1&navpanes=1&scrollbar=1'}
                            className="w-full h-full border-0"
                            style={{ background: '#525659' }}
                            title={attachment.original_name}
                            onLoad={() => setIsLoading(false)}
                        />
                    </div>
                );

            case 'video':
                return (
                    <div className="flex items-center justify-center w-full h-full bg-black p-4">
                        <video
                            controls
                            autoPlay
                            preload="metadata"
                            className="max-w-full max-h-full rounded-lg shadow-2xl"
                            style={{ outline: 'none' }}
                            onLoadedData={() => setIsLoading(false)}
                        >
                            <source src={attachment.url} type={attachment.mime_type || 'video/mp4'} />
                            Votre navigateur ne supporte pas la lecture vidéo.
                        </video>
                        {isLoading && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="flex flex-col items-center gap-3">
                                    <div className="w-10 h-10 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                                    <span className="text-sm text-white/70">Chargement de la vidéo...</span>
                                </div>
                            </div>
                        )}
                    </div>
                );

            case 'image':
                return (
                    <div
                        className="flex items-center justify-center w-full h-full bg-slate-950/90 p-4 overflow-auto"
                        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
                    >
                        <img
                            src={attachment.url}
                            alt={attachment.original_name}
                            className="max-w-full max-h-full object-contain rounded-lg shadow-2xl cursor-zoom-in transition-transform duration-300"
                            style={{ transform: `scale(${imageZoom})` }}
                            onClick={() => setImageZoom(z => z >= 2 ? 1 : z + 0.5)}
                            onLoad={() => setIsLoading(false)}
                        />
                        {isLoading && (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-10 h-10 border-3 border-white/20 border-t-white rounded-full animate-spin" />
                            </div>
                        )}
                    </div>
                );

            default:
                return (
                    <div className="flex items-center justify-center w-full h-full bg-slate-900">
                        <div className="text-center px-8 py-16 max-w-md">
                            <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-white/10 flex items-center justify-center">
                                <svg className="w-10 h-10 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">
                                Aperçu non disponible
                            </h3>
                            <p className="text-white/50 text-sm mb-6">
                                Ce type de fichier ne peut pas être prévisualisé dans le navigateur.
                            </p>
                            <a
                                href={attachment.url}
                                download
                                className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-500 text-white font-semibold rounded-xl transition-colors shadow-lg shadow-primary-500/25"
                            >
                                <DownloadIcon />
                                Télécharger le fichier
                            </a>
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className="fixed inset-0 z-[9999] flex flex-col" style={{ animation: 'fadeIn 0.2s ease-out' }}>
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Content container */}
            <div
                className={`relative z-10 flex flex-col transition-all duration-300 ${
                    isFullscreen ? 'inset-0 m-0' : 'm-3 sm:m-6 lg:m-10'
                } flex-1 min-h-0`}
                style={{ animation: 'slideUp 0.25s ease-out' }}
            >
                {/* ── Top Bar ── */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-900/95 backdrop-blur-xl rounded-t-2xl border-b border-white/10">
                    {/* File info */}
                    <div className="flex items-center gap-3 min-w-0">
                        {getCategoryIcon(category)}
                        <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-white truncate">
                                {attachment.original_name}
                            </h3>
                            <div className="flex items-center gap-2">
                                {attachment.size && (
                                    <span className="text-xs text-white/40">{formatSize(attachment.size)}</span>
                                )}
                                <span className="text-xs text-white/30 uppercase">{category}</span>
                            </div>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-1">
                        <a
                            href={attachment.url}
                            download
                            className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                            title="Télécharger"
                        >
                            <DownloadIcon />
                        </a>
                        {(category === 'pdf' || category === 'image') && (
                            <a
                                href={attachment.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                                title="Ouvrir dans un nouvel onglet"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                </svg>
                            </a>
                        )}
                        <button
                            onClick={toggleFullscreen}
                            className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                            title={isFullscreen ? 'Quitter le plein écran' : 'Plein écran'}
                        >
                            <ExpandIcon />
                        </button>
                        <div className="w-px h-6 bg-white/10 mx-1" />
                        <button
                            onClick={onClose}
                            className="p-2 text-white/60 hover:text-white hover:bg-danger-500/20 rounded-lg transition-colors"
                            title="Fermer (Échap)"
                        >
                            <CloseIcon />
                        </button>
                    </div>
                </div>

                {/* ── File content area ── */}
                <div className="flex-1 min-h-0 rounded-b-2xl overflow-hidden bg-slate-900">
                    {renderContent()}
                </div>
            </div>

            {/* Animations */}
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px) scale(0.98); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
}
