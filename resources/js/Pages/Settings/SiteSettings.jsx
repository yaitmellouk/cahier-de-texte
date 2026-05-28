import React, { useRef, useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';

export default function SiteSettings({ auth, settings = {} }) {
    const logoInput = useRef(null);
    const faviconInput = useRef(null);
    const [logoPreview, setLogoPreview] = useState(null);
    const [faviconPreview, setFaviconPreview] = useState(null);

    const { data, setData, post, processing, errors, recentlySuccessful } = useForm({
        site_name: settings.site_name || 'Cahier Numérique',
        logo: null,
        favicon: null,
    });

    const handleFilePreview = (e, type) => {
        const file = e.target.files[0];
        if (!file) return;
        setData(type, file);
        const reader = new FileReader();
        reader.onload = (ev) => {
            if (type === 'logo') setLogoPreview(ev.target.result);
            else setFaviconPreview(ev.target.result);
        };
        reader.readAsDataURL(file);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('settings.site.update'), { forceFormData: true });
    };

    const deleteLogo = () => router.delete(route('settings.site.logo.delete'));
    const deleteFavicon = () => router.delete(route('settings.site.favicon.delete'));

    const logoUrl = logoPreview || (settings.logo_path ? `/storage/${settings.logo_path}` : null);
    const faviconUrl = faviconPreview || (settings.favicon_path ? `/storage/${settings.favicon_path}` : null);

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h1 className="text-xl font-bold text-slate-900">Paramètres du site</h1>
                    <p className="text-sm text-slate-500 mt-0.5">Personnalisez le logo, le favicon et le nom de votre plateforme</p>
                </div>
            }
        >
            <Head title="Paramètres du site" />

            <div className="max-w-2xl">
                <form onSubmit={submit} className="card p-6 sm:p-8 space-y-8">
                    {/* Site Name */}
                    <div>
                        <InputLabel htmlFor="site_name" value="Nom du site" />
                        <input
                            id="site_name"
                            value={data.site_name}
                            onChange={e => setData('site_name', e.target.value)}
                            className="field mt-1.5"
                            required
                        />
                        <InputError message={errors.site_name} className="mt-1.5" />
                        <p className="text-xs text-slate-400 mt-1.5">Affiché dans la barre latérale et les onglets du navigateur</p>
                    </div>

                    {/* Logo */}
                    <div>
                        <InputLabel value="Logo" />
                        <p className="text-sm text-slate-500 mt-1">Utilisé dans la barre latérale et la page de connexion</p>

                        <div className="mt-4 flex items-center gap-6">
                            <div className="relative group">
                                {logoUrl ? (
                                    <div className="h-16 w-16 rounded-xl bg-white border border-surface-200 flex items-center justify-center overflow-hidden p-2">
                                        <img src={logoUrl} alt="Logo" className="max-h-full max-w-full object-contain" />
                                    </div>
                                ) : (
                                    <div className="h-16 w-16 rounded-xl bg-primary-600 flex items-center justify-center">
                                        <span className="text-white font-bold text-xl">CN</span>
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-col gap-2">
                                <input ref={logoInput} type="file" accept="image/jpeg,image/png,image/svg+xml,image/webp" className="hidden" onChange={e => handleFilePreview(e, 'logo')} />
                                <div className="flex items-center gap-2">
                                    <button type="button" onClick={() => logoInput.current?.click()} className="btn-secondary text-sm">
                                        <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                                        </svg>
                                        Changer le logo
                                    </button>
                                    {settings.logo_path && !logoPreview && (
                                        <button type="button" onClick={deleteLogo} className="btn-secondary text-sm text-danger-600 hover:text-danger-700 hover:bg-danger-50">
                                            Supprimer
                                        </button>
                                    )}
                                </div>
                                <p className="text-xs text-slate-400">JPG, PNG, SVG ou WebP. Max 2 Mo.</p>
                                <InputError message={errors.logo} className="mt-1" />
                            </div>
                        </div>
                    </div>

                    {/* Favicon */}
                    <div>
                        <InputLabel value="Favicon" />
                        <p className="text-sm text-slate-500 mt-1">Petite icône affichée dans les onglets du navigateur</p>

                        <div className="mt-4 flex items-center gap-6">
                            <div className="relative group">
                                {faviconUrl ? (
                                    <div className="h-12 w-12 rounded-lg bg-white border border-surface-200 flex items-center justify-center overflow-hidden p-1.5">
                                        <img src={faviconUrl} alt="Favicon" className="max-h-full max-w-full object-contain" />
                                    </div>
                                ) : (
                                    <div className="h-12 w-12 rounded-lg bg-surface-100 border border-surface-200 flex items-center justify-center">
                                        <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
                                        </svg>
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-col gap-2">
                                <input ref={faviconInput} type="file" accept="image/x-icon,image/png,image/svg+xml" className="hidden" onChange={e => handleFilePreview(e, 'favicon')} />
                                <div className="flex items-center gap-2">
                                    <button type="button" onClick={() => faviconInput.current?.click()} className="btn-secondary text-sm">
                                        <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
                                        </svg>
                                        Changer le favicon
                                    </button>
                                    {settings.favicon_path && !faviconPreview && (
                                        <button type="button" onClick={deleteFavicon} className="btn-secondary text-sm text-danger-600 hover:text-danger-700 hover:bg-danger-50">
                                            Supprimer
                                        </button>
                                    )}
                                </div>
                                <p className="text-xs text-slate-400">ICO, PNG ou SVG. Max 512 Ko.</p>
                                <InputError message={errors.favicon} className="mt-1" />
                            </div>
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="flex items-center gap-4 pt-4 border-t border-surface-200">
                        <button type="submit" disabled={processing} className="btn-primary">
                            {processing ? 'Enregistrement...' : 'Enregistrer les paramètres'}
                        </button>
                        {recentlySuccessful && (
                            <p className="text-sm text-success-600 font-medium">Paramètres enregistrés avec succès.</p>
                        )}
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
