import { Link, usePage } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    const { site } = usePage().props;
    const siteName = site?.name || 'Cahier Numérique';
    const siteLogo = site?.logo_url || null;
    const siteInitials = siteName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

    const LogoMark = ({ size = 'md' }) => {
        const sizes = { sm: 'h-9 w-9 text-xs', md: 'h-10 w-10 text-sm' };
        if (siteLogo) {
            return (
                <span className={`flex items-center justify-center rounded-xl bg-white border border-surface-200 overflow-hidden p-1 ${sizes[size]}`}>
                    <img src={siteLogo} alt={siteName} className="max-h-full max-w-full object-contain" />
                </span>
            );
        }
        return (
            <span className={`flex items-center justify-center rounded-xl bg-primary-600 font-bold text-white ${sizes[size]}`}>
                {siteInitials}
            </span>
        );
    };

    return (
        <div className="min-h-screen bg-surface-50 lg:grid lg:grid-cols-[minmax(420px,0.9fr)_minmax(460px,1fr)]">
            {/* Left panel */}
            <aside className="relative hidden overflow-hidden bg-slate-900 text-white lg:flex">
                <div className="absolute inset-0 opacity-10" style={{
                    backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)',
                    backgroundSize: '32px 32px',
                }} />
                <div className="absolute right-[-80px] top-24 h-64 w-64 rounded-full border border-white/10" />
                <div className="absolute bottom-[-100px] left-[-60px] h-72 w-72 rounded-full border border-white/10" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-96 w-96 rounded-full bg-primary-600/20 blur-3xl" />

                <div className="relative flex min-h-screen w-full flex-col p-12 xl:p-16">
                    <header className="flex items-center justify-between">
                        <Link href="/" className="flex items-center gap-3">
                            <LogoMark size="md" />
                            <span className="font-semibold text-white text-lg">{siteName}</span>
                        </Link>
                    </header>

                    <div className="my-auto max-w-xl py-16">
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/70 mb-6">
                            <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
                            Suivi pédagogique quotidien
                        </div>
                        <h1 className="text-[48px] xl:text-[56px] font-bold leading-[1.05] text-white">
                            Gérez vos cours avec{' '}
                            <span className="text-primary-400">simplicité</span>
                        </h1>
                        <p className="mt-6 max-w-md text-lg leading-relaxed text-white/60">
                            Leçons, devoirs, annonces et échanges restent liés au bon module, au bon groupe, au bon moment.
                        </p>

                        <div className="mt-10 grid max-w-md grid-cols-2 gap-3">
                            {[
                                ['08:30', 'Séance publiée'],
                                ['12', 'Rendus suivis'],
                                ['3', 'Groupes actifs'],
                                ['1', 'Fil de messages'],
                            ].map(([value, label]) => (
                                <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
                                    <p className="tabular-nums text-2xl font-bold text-white">{value}</p>
                                    <p className="mt-1 text-xs text-white/50">{label}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <footer className="flex items-center justify-between border-t border-white/10 pt-6 text-xs text-white/40">
                        <span>Pour enseignants et étudiants</span>
                        <span>{new Date().getFullYear()}</span>
                    </footer>
                </div>
            </aside>

            {/* Right panel */}
            <main className="flex min-h-screen flex-col">
                <header className="flex h-16 items-center justify-between border-b border-surface-200 px-5 lg:hidden">
                    <Link href="/" className="flex items-center gap-2.5">
                        <LogoMark size="sm" />
                        <span className="font-semibold text-slate-900">{siteName}</span>
                    </Link>
                </header>

                <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
                    <div className="w-full max-w-[440px] rounded-2xl border border-surface-200 bg-white p-6 shadow-card sm:p-8">
                        {children}
                    </div>
                </div>

                <footer className="flex items-center justify-between border-t border-surface-200 px-5 py-5 text-xs text-slate-400 sm:px-8">
                    <span>&copy; {new Date().getFullYear()} {siteName}</span>
                    <Link href="/" className="font-medium text-primary-600 hover:text-primary-700">
                        Accueil
                    </Link>
                </footer>
            </main>
        </div>
    );
}
