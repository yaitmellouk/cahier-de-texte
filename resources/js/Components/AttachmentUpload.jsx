import React, { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import FileViewerModal from '@/Components/FileViewerModal';

const fileIcon = (type, mime) => {
    if (type === 'video') return (
        <svg className="w-5 h-5 text-violet-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
    );
    if (type === 'image') return (
        <svg className="w-5 h-5 text-success-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
    );
    return (
        <svg className="w-5 h-5 text-primary-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
    );
};

const formatSize = (bytes) => {
    if (!bytes) return '';
    const kb = bytes / 1024;
    return kb < 1024 ? `${Math.round(kb)} KB` : `${(kb / 1024).toFixed(1)} MB`;
};

/** Displays existing (saved) attachments with optional delete */
export function AttachmentList({ attachments, onDelete, readOnly = false }) {
    const [viewerAttachment, setViewerAttachment] = useState(null);

    if (!attachments || attachments.length === 0) return null;

    return (
        <>
            <div className="space-y-2">
                {attachments.map(att => (
                    <div key={att.id} className="flex items-center justify-between bg-surface-50 border border-surface-200 rounded-lg px-3 py-2 group hover:border-primary-200 hover:bg-primary-50/30 transition-all">
                        <div className="flex items-center gap-2 min-w-0">
                            {fileIcon(att.type, att.mime_type)}
                            <div className="min-w-0">
                                <button
                                    type="button"
                                    onClick={() => setViewerAttachment(att)}
                                    className="text-sm font-medium text-slate-700 hover:text-primary-600 truncate block text-left transition-colors"
                                >
                                    {att.original_name}
                                </button>
                                {att.size && <span className="text-xs text-slate-400">{formatSize(att.size)}</span>}
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={() => setViewerAttachment(att)}
                                className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-md transition-colors"
                                title="Aperçu"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                            </button>
                            {!readOnly && onDelete && (
                                <button type="button" onClick={() => onDelete(att.id)}
                                    className="ml-1 text-slate-300 hover:text-danger-500 transition flex-shrink-0">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            <FileViewerModal
                attachment={viewerAttachment}
                onClose={() => setViewerAttachment(null)}
            />
        </>
    );
}

/** Displays attached videos inline — properly sized */
export function AttachmentVideoPreview({ attachments }) {
    const [viewerAttachment, setViewerAttachment] = useState(null);
    const videos = attachments?.filter(a => a.type === 'video') || [];
    if (videos.length === 0) return null;

    return (
        <>
            <div className="space-y-4 mt-3">
                {videos.map(v => (
                    <div key={v.id} className="rounded-xl overflow-hidden border border-surface-200 bg-black relative group cursor-pointer"
                         onClick={() => setViewerAttachment(v)}>
                        <p className="text-xs text-white/70 px-3 py-1.5 bg-slate-900 truncate flex items-center justify-between">
                            {v.original_name}
                            <span className="text-xs text-white/40 group-hover:text-primary-400 transition-colors">
                                Cliquer pour agrandir
                            </span>
                        </p>
                        <video
                            controls
                            preload="metadata"
                            style={{ display: 'block', width: '100%', maxHeight: '400px', background: '#000' }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <source src={v.url} type={v.mime_type || 'video/mp4'} />
                            Votre navigateur ne supporte pas la lecture vidéo.
                        </video>
                        <div className="absolute top-10 right-2 p-2 bg-black/60 rounded-lg text-white/80 opacity-0 group-hover:opacity-100 transition-opacity"
                             onClick={(e) => { e.stopPropagation(); setViewerAttachment(v); }}>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                            </svg>
                        </div>
                    </div>
                ))}
            </div>
            <FileViewerModal
                attachment={viewerAttachment}
                onClose={() => setViewerAttachment(null)}
            />
        </>
    );
}

/** File picker + preview for new uploads */
export default function AttachmentUpload({ onChange, accept, multiple = true, progress = null }) {
    const inputRef = useRef();
    const [files, setFiles] = useState([]);
    const [dragging, setDragging] = useState(false);

    const handleFiles = (newFiles) => {
        const validated = Array.from(newFiles).filter(file => {
            if (file.size > 50 * 1024 * 1024) {
                toast.error(`${file.name} dépasse 50 Mo`);
                return false;
            }
            return true;
        });
        const withPreviews = validated.map(f => {
            if (f.type.startsWith('image/')) {
                f.previewUrl = URL.createObjectURL(f);
            }
            return f;
        });

        const arr = [...files, ...withPreviews];
        setFiles(arr);
        onChange(arr);
    };

    const removeFile = (idx) => {
        const arr = files.filter((_, i) => i !== idx);
        setFiles(arr);
        onChange(arr);
    };

    const onDrop = (e) => {
        e.preventDefault();
        setDragging(false);
        handleFiles(e.dataTransfer.files);
    };

    return (
        <div className="space-y-3">
            {/* Drop zone */}
            <div
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current.click()}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                    dragging ? 'border-primary-400 bg-primary-50' : 'border-surface-200 hover:border-primary-300 hover:bg-surface-50'
                }`}
            >
                <svg className="w-8 h-8 text-slate-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
                <p className="text-sm text-slate-500">
                    <span className="text-primary-600 font-semibold">Cliquer pour choisir</span> ou glisser-déposer
                </p>
                <p className="text-xs text-slate-400 mt-1">PDF, Word, Images, Vidéos (MP4), ZIP — max 50 MB chacun</p>
                <input
                    ref={inputRef}
                    type="file"
                    multiple={multiple}
                    accept={accept || ".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.mp4,.webm,.avi,.mov,.ppt,.pptx,.xls,.xlsx,.zip"}
                    className="hidden"
                    onChange={e => handleFiles(e.target.files)}
                />
            </div>

            {/* Selected files preview */}
            {files.length > 0 && (
                <div className="space-y-2 mt-3">
                    {files.map((file, idx) => {
                        const isVideo = file.type.startsWith('video/');
                        const isImage = file.type.startsWith('image/');
                        const type = isVideo ? 'video' : isImage ? 'image' : 'file';
                        return (
                            <div key={idx} className="flex items-center justify-between bg-primary-50/50 border border-primary-100 rounded-lg p-2.5 hover:bg-primary-50 transition group">
                                <div className="flex items-center gap-3 min-w-0">
                                    {isImage && file.previewUrl ? (
                                        <div className="w-10 h-10 rounded-md overflow-hidden flex-shrink-0 border border-primary-200 bg-white shadow-sm">
                                            <img src={file.previewUrl} alt="preview" className="w-full h-full object-cover" />
                                        </div>
                                    ) : (
                                        <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-white rounded-md border border-primary-100 shadow-sm">
                                            {fileIcon(type, file.type)}
                                        </div>
                                    )}
                                    <div className="min-w-0">
                                        <span className="text-sm font-semibold text-slate-700 truncate block">{file.name}</span>
                                        <span className="text-xs text-slate-500">{formatSize(file.size)}</span>
                                    </div>
                                </div>
                                <button type="button" onClick={() => removeFile(idx)}
                                    className="ml-3 p-1.5 rounded-md text-slate-400 opacity-0 group-hover:opacity-100 hover:text-danger-500 hover:bg-danger-50 transition flex-shrink-0"
                                    aria-label="Supprimer"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Upload Progress Bar */}
            {progress && (
                <div className="w-full bg-surface-100 rounded-full h-1.5 mt-2 overflow-hidden relative">
                    <div
                        className="bg-primary-600 h-1.5 rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${progress.percentage}%` }}
                    />
                </div>
            )}
        </div>
    );
}
