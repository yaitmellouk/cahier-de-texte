import { useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';

export default function UpdateProfilePhotoForm({ className = '' }) {
    const user = usePage().props.auth.user;
    const fileInput = useRef(null);
    const [preview, setPreview] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);

    const handlePhotoSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setError(null);

        // Client-side validation
        if (file.size > 2 * 1024 * 1024) {
            setError('La photo ne doit pas dépasser 2 Mo.');
            return;
        }

        // Preview
        const reader = new FileReader();
        reader.onload = (ev) => setPreview(ev.target.result);
        reader.readAsDataURL(file);
    };

    const submitPhoto = () => {
        const file = fileInput.current?.files[0];
        if (!file) return;

        setUploading(true);
        router.post(route('profile.photo.update'), { photo: file }, {
            forceFormData: true,
            onSuccess: () => {
                setPreview(null);
                if (fileInput.current) fileInput.current.value = '';
            },
            onError: (errors) => setError(errors.photo || 'Une erreur est survenue.'),
            onFinish: () => setUploading(false),
        });
    };

    const removePhoto = () => {
        setUploading(true);
        router.delete(route('profile.photo.delete'), {
            onSuccess: () => setPreview(null),
            onFinish: () => setUploading(false),
        });
    };

    const initials = user.name
        ? user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
        : '?';

    const displayImage = preview || user.profile_photo_url;

    return (
        <section className={className}>
            <header>
                <h2 className="text-base font-semibold text-slate-900">
                    Photo de profil
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Personnalisez votre avatar en ajoutant une photo de profil.
                </p>
            </header>

            <div className="mt-6 flex items-center gap-6">
                {/* Avatar */}
                <div className="relative group">
                    {displayImage ? (
                        <img
                            src={displayImage}
                            alt={user.name}
                            className="h-20 w-20 rounded-full object-cover ring-2 ring-surface-200"
                        />
                    ) : (
                        <div className="h-20 w-20 rounded-full bg-primary-100 flex items-center justify-center ring-2 ring-surface-200">
                            <span className="text-xl font-bold text-primary-700">{initials}</span>
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={() => fileInput.current?.click()}
                        className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 11-9 0 4.5 4.5 0 019 0z" />
                        </svg>
                    </button>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2">
                    <input
                        ref={fileInput}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={handlePhotoSelect}
                    />

                    {!preview ? (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => fileInput.current?.click()}
                                className="btn-secondary text-sm"
                            >
                                <svg className="w-4 h-4 mr-1.5 inline" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                                </svg>
                                {user.profile_photo_url ? 'Changer la photo' : 'Ajouter une photo'}
                            </button>
                            {user.profile_photo_url && (
                                <button
                                    type="button"
                                    onClick={removePhoto}
                                    disabled={uploading}
                                    className="btn-secondary text-sm text-danger-600 hover:text-danger-700 hover:bg-danger-50"
                                >
                                    Supprimer
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={submitPhoto}
                                disabled={uploading}
                                className="btn-primary text-sm"
                            >
                                {uploading ? 'Envoi...' : 'Enregistrer'}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setPreview(null);
                                    setError(null);
                                    if (fileInput.current) fileInput.current.value = '';
                                }}
                                className="btn-secondary text-sm"
                            >
                                Annuler
                            </button>
                        </div>
                    )}

                    <p className="text-xs text-slate-400">JPG, PNG ou WebP. Max 2 Mo.</p>

                    {error && (
                        <p className="text-xs text-danger-600">{error}</p>
                    )}
                </div>
            </div>
        </section>
    );
}
