import { Head, Link, usePage } from '@inertiajs/react';

export default function Welcome({ auth }) {
    const { site } = usePage().props;
    const siteName = site?.name || 'Cahier Numérique';
    const siteLogo = site?.logo_url || null;
    const siteInitials = siteName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

    return (
        <>
            <Head title="Bienvenue" />
            <div className="min-h-screen bg-slate-900 flex flex-col">
                {/* Navigation */}
                <nav className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto w-full">
                    <Link href="/" className="flex items-center gap-3">
                        {siteLogo ? (
                            <span className="h-10 w-10 rounded-xl bg-white border border-white/20 overflow-hidden p-1 flex items-center justify-center">
                                <img src={siteLogo} alt={siteName} className="max-h-full max-w-full object-contain" />
                            </span>
                        ) : (
                            <div className="h-10 w-10 rounded-xl bg-primary-600 flex items-center justify-center">
                                <span className="text-white font-bold text-lg">{siteInitials}</span>
                            </div>
                        )}
                        <span className="text-white font-bold text-xl">{siteName}</span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <Link
                            href={auth.user ? route('dashboard') : route('login')}
                            className="bg-primary-600 hover:bg-primary-700 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors"
                        >
                            {auth.user ? 'Tableau de bord' : 'Se connecter'}
                        </Link>
                    </div>
                </nav>

                {/* Hero Section */}
                <div className="flex-1 flex items-center justify-center px-6">
                    <div className="max-w-3xl text-center">
                        <div className="inline-flex items-center gap-2 bg-accent-500/10 border border-accent-500/20 rounded-full px-4 py-1.5 mb-8">
                            <div className="h-2 w-2 rounded-full bg-accent-500 animate-pulse" />
                            <span className="text-accent-400 text-sm font-medium">Plateforme éducative moderne</span>
                        </div>
                        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight mb-6">
                            Votre cahier de texte{' '}
                            <span className="text-primary-400">numérique</span>
                        </h1>
                        <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
                            Gérez vos cours, devoirs et leçons dans un espace centralisé.
                            Une solution complète pour professeurs et étudiants.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                href={auth.user ? route('dashboard') : route('login')}
                                className="bg-primary-600 hover:bg-primary-700 text-white px-8 py-3.5 rounded-xl font-semibold text-base transition-colors shadow-lg shadow-primary-600/25"
                            >
                                {auth.user ? 'Accéder au tableau de bord' : 'Se connecter'}
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Features Grid */}
                <div className="max-w-5xl mx-auto px-6 pb-20">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                            <div className="h-11 w-11 rounded-xl bg-primary-500/20 flex items-center justify-center mb-4">
                                <svg className="w-5 h-5 text-primary-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                            </div>
                            <h3 className="text-white font-semibold text-base mb-2">Gestion des cours</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">Organisez vos modules, leçons et devoirs en toute simplicité.</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                            <div className="h-11 w-11 rounded-xl bg-accent-500/20 flex items-center justify-center mb-4">
                                <svg className="w-5 h-5 text-accent-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <h3 className="text-white font-semibold text-base mb-2">Multi-rôles</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">Espaces dédiés pour administrateurs, professeurs et étudiants.</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                            <div className="h-11 w-11 rounded-xl bg-violet-500/20 flex items-center justify-center mb-4">
                                <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                            <h3 className="text-white font-semibold text-base mb-2">Suivi & statistiques</h3>
                            <p className="text-slate-400 text-sm leading-relaxed">Visualisez la progression et les performances en temps réel.</p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <footer className="border-t border-white/5 py-6 text-center">
                    <p className="text-sm text-slate-500">{siteName} — Plateforme éducative</p>
                </footer>
            </div>
        </>
    );
}
