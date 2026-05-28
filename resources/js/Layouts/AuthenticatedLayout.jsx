import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import ErrorBoundary from '@/Components/ErrorBoundary';
import NotificationDropdown from '@/Components/NotificationDropdown';

const I = (path) => (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24" aria-hidden>
        {path}
    </svg>
);

const Icons = {
    dashboard: I(<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="4" rx="1.5" /><rect x="14" y="11" width="7" height="10" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>),
    devoirs: I(<><path strokeLinecap="round" strokeLinejoin="round" d="M8 4h8a2 2 0 0 1 2 2v14l-3-2-3 2-3-2-3 2V6a2 2 0 0 1 2-2Z" /><path strokeLinecap="round" d="M9 9h6M9 13h4" /></>),
    lecons: I(<path strokeLinecap="round" strokeLinejoin="round" d="M4 4.5v15a.5.5 0 0 0 .65.48A8 8 0 0 1 12 20.5a8 8 0 0 1 7.35-.52.5.5 0 0 0 .65-.48v-15a.5.5 0 0 0-.65-.48A8 8 0 0 0 12 4.5a8 8 0 0 0-7.35.52A.5.5 0 0 0 4 4.5ZM12 4.5v16" />),
    annonces: I(<path strokeLinecap="round" strokeLinejoin="round" d="M3 11v2a2 2 0 0 0 2 2h1l3 4v-4l9 3V5L9 8H5a2 2 0 0 0-2 2v1Z" />),
    groups: I(<><circle cx="9" cy="9" r="3" /><path strokeLinecap="round" strokeLinejoin="round" d="M3 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M21 20a6 6 0 0 0-5-5.92" /></>),
    modules: I(<><path strokeLinecap="round" strokeLinejoin="round" d="M4 7l8-4 8 4-8 4-8-4Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M4 12l8 4 8-4M4 17l8 4 8-4" /></>),
    fields: I(<path strokeLinecap="round" strokeLinejoin="round" d="M3 7h4l3-3h4l3 3h4v12H3V7Z" />),
    levels: I(<path strokeLinecap="round" strokeLinejoin="round" d="M3 17h4v-4H3v4Zm7 0h4V9h-4v8Zm7 0h4V5h-4v12Z" />),
    people: I(<><circle cx="12" cy="8" r="3.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M5 20a7 7 0 0 1 14 0" /></>),
    students: I(<path strokeLinecap="round" strokeLinejoin="round" d="M12 14 2.5 9 12 4l9.5 5L12 14Zm0 0v6m-5.5-4v3a1 1 0 0 0 .55.9l5 2.5a2 2 0 0 0 1.9 0l5-2.5a1 1 0 0 0 .55-.9v-3" />),
    quizzes: I(<><path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 17h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></>),
    diary: I(<><rect x="4" y="5" width="16" height="16" rx="1" /><path strokeLinecap="round" d="M4 9h16M9 3v4M15 3v4" /></>),
    logout: I(<path strokeLinecap="round" strokeLinejoin="round" d="M15 16l4-4m0 0l-4-4m4 4H8m6 4v1a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h5a3 3 0 0 1 3 3v1" />),
    messages: I(<path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5Z" />),
    menu: I(<path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />),
    close: I(<path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />),
    search: I(<path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.2-5.2M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" />),
    settings: I(<path strokeLinecap="round" strokeLinejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z" />),
};

const roleLabels = {
    admin: 'Administrateur',
    professor: 'Professeur',
    student: 'Étudiant',
};

const roleBadgeColors = {
    admin: 'bg-primary-50 text-primary-700',
    professor: 'bg-accent-50 text-accent-700',
    student: 'bg-violet-50 text-violet-700',
};

function getNavItems(role) {
    if (role === 'admin') {
        return [
            { label: 'Tableau de bord', icon: Icons.dashboard, href: route('dashboard'), active: 'dashboard' },
            { type: 'divider', label: 'Pédagogie' },
            { label: 'Devoirs', icon: Icons.devoirs, href: route('devoirs.index'), active: 'devoirs.*' },
            { label: 'Leçons', icon: Icons.lecons, href: route('lecons.index'), active: 'lecons.*' },
            { label: 'Annonces', icon: Icons.annonces, href: route('annonces.index'), active: 'annonces.*' },
            { label: 'Quizzes', icon: Icons.quizzes, href: route('quizzes.index'), active: 'quizzes.*' },
            { type: 'divider', label: 'Administration' },
            { label: 'Professeurs', icon: Icons.people, href: route('professors.index'), active: 'professors.*' },
            { label: 'Étudiants', icon: Icons.students, href: route('students.index'), active: 'students.*' },
            { label: 'Modules', icon: Icons.modules, href: route('modules.index'), active: 'modules.*' },
            { label: 'Groupes', icon: Icons.groups, href: route('groups.index'), active: 'groups.*' },
            { label: 'Filières', icon: Icons.fields, href: route('fields.index'), active: 'fields.*' },
            { label: 'Niveaux', icon: Icons.levels, href: route('levels.index'), active: 'levels.*' },
            { type: 'divider', label: 'Configuration' },
            { label: 'Paramètres', icon: Icons.settings, href: route('settings.site'), active: 'settings.*' },
        ];
    }

    if (role === 'professor') {
        return [
            { label: 'Tableau de bord', icon: Icons.dashboard, href: route('dashboard'), active: 'dashboard' },
            { label: 'Mes groupes', icon: Icons.groups, href: route('professor.groups'), active: 'professor.groups' },
            { type: 'divider', label: 'Pédagogie' },
            { label: 'Devoirs', icon: Icons.devoirs, href: route('devoirs.index'), active: 'devoirs.*' },
            { label: 'Leçons', icon: Icons.lecons, href: route('lecons.index'), active: 'lecons.*' },
            { label: 'Annonces', icon: Icons.annonces, href: route('annonces.index'), active: 'annonces.*' },
            { label: 'Quizzes', icon: Icons.quizzes, href: route('quizzes.index'), active: 'quizzes.*' },
            { label: 'Cahier de texte', icon: Icons.diary, href: route('diary-entries.index'), active: 'diary-entries.*' },
        ];
    }

    return [
        { label: 'Tableau de bord', icon: Icons.dashboard, href: route('student.dashboard'), active: 'student.dashboard' },
        { type: 'divider', label: 'Mes cours' },
        { label: 'Mes devoirs', icon: Icons.devoirs, href: route('devoirs.index'), active: 'devoirs.*' },
        { label: 'Leçons', icon: Icons.lecons, href: route('lecons.index'), active: 'lecons.*' },
        { label: 'Annonces', icon: Icons.annonces, href: route('annonces.index'), active: 'annonces.*' },
        { label: 'Quizzes', icon: Icons.quizzes, href: route('quizzes.index'), active: 'quizzes.*' },
    ];
}

function SidebarLink({ item, collapsed }) {
    const isActive = route().current(item.active);

    return (
        <Link
            href={item.href}
            title={collapsed ? item.label : undefined}
            aria-current={isActive ? 'page' : undefined}
            className={[
                'group relative flex h-10 items-center gap-3 rounded-lg mx-3 px-3 text-sm font-medium transition-all duration-150',
                collapsed ? 'justify-center mx-2 px-0' : '',
                isActive
                    ? 'bg-primary-50 text-primary-700'
                    : 'text-slate-600 hover:bg-surface-100 hover:text-slate-900',
            ].join(' ')}
        >
            <span className={[
                'flex-shrink-0 transition-colors',
                isActive ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-600',
            ].join(' ')}>
                {item.icon}
            </span>
            {!collapsed && <span className="truncate">{item.label}</span>}
        </Link>
    );
}

export default function AuthenticatedLayout({ header, children }) {
    const { auth, site } = usePage().props;
    const user = auth.user;
    const unread = auth.unreadMessagesCount ?? 0;
    const siteName = site?.name || 'Cahier Numérique';
    const siteLogo = site?.logo_url || null;
    const [collapsed, setCollapsed] = useState(() => typeof window !== 'undefined' && localStorage.getItem('sidebarCollapsed') === 'true');
    const [mobileOpen, setMobileOpen] = useState(false);
    const [navigating, setNavigating] = useState(false);

    useEffect(() => {
        if (typeof window !== 'undefined') localStorage.setItem('sidebarCollapsed', collapsed);
    }, [collapsed]);

    useEffect(() => {
        const removeNav = router.on('navigate', () => setMobileOpen(false));
        const removeStart = router.on('start', () => setNavigating(true));
        const removeFinish = router.on('finish', () => setNavigating(false));
        const onKey = (e) => { if (e.key === 'Escape') setMobileOpen(false); };
        window.addEventListener('keydown', onKey);

        return () => {
            removeNav();
            removeStart();
            removeFinish();
            window.removeEventListener('keydown', onKey);
        };
    }, []);

    const navItems = getNavItems(user.role);
    const initials = user.name?.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || '?';

    const Sidebar = ({ isMobile = false }) => (
        <div className="relative flex h-full flex-col bg-white border-r border-surface-200">
            {/* Brand */}
            <div className={`flex h-16 items-center border-b border-surface-200 ${collapsed && !isMobile ? 'justify-center px-2' : 'px-5'}`}>
                {collapsed && !isMobile ? (
                    /* Collapsed: logo icon only */
                    siteLogo ? (
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-surface-200 overflow-hidden p-1">
                            <img src={siteLogo} alt={siteName} className="max-h-full max-w-full object-contain" />
                        </div>
                    ) : (
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-600 text-white font-bold text-sm">
                            {siteName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                        </div>
                    )
                ) : (
                    /* Expanded: logo + site name */
                    <div className="flex items-center gap-3 min-w-0">
                        {siteLogo ? (
                            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-white border border-surface-200 overflow-hidden p-1">
                                <img src={siteLogo} alt={siteName} className="max-h-full max-w-full object-contain" />
                            </div>
                        ) : (
                            <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-primary-600 text-white font-bold text-sm">
                                {siteName.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                            </div>
                        )}
                        <span className="text-base font-bold text-slate-900 truncate">{siteName}</span>
                    </div>
                )}
            </div>

            {/* User */}
            <div className={`flex items-center gap-3 border-b border-surface-200 py-4 ${collapsed && !isMobile ? 'justify-center px-2' : 'px-5'}`}>
                {user.profile_photo_url ? (
                    <img src={user.profile_photo_url} alt={user.name} className="h-10 w-10 flex-shrink-0 rounded-full object-cover ring-2 ring-surface-200" />
                ) : (
                    <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-700 font-semibold text-sm">
                        {initials}
                    </div>
                )}
                {(!collapsed || isMobile) && (
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">{user.name}</p>
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold mt-0.5 ${roleBadgeColors[user.role]}`}>
                            {roleLabels[user.role]}
                        </span>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 overflow-y-auto py-4">
                {navItems.map((item, index) => item.type === 'divider' ? (
                    collapsed && !isMobile ? (
                        <div key={index} className="mx-4 my-3 border-t border-surface-200" />
                    ) : (
                        <div key={index} className="px-5 pb-2 pt-5">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{item.label}</span>
                        </div>
                    )
                ) : (
                    <SidebarLink key={index} item={item} collapsed={collapsed && !isMobile} />
                ))}
            </nav>

            {/* Footer */}
            <div className="border-t border-surface-200 py-2">
                <SidebarLink item={{ label: 'Mon profil', icon: Icons.people, href: route('profile.edit'), active: 'profile.*' }} collapsed={collapsed && !isMobile} />
                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    title={collapsed && !isMobile ? 'Déconnexion' : undefined}
                    className={[
                        'group relative flex h-10 items-center gap-3 rounded-lg mx-3 px-3 text-sm font-medium transition-all duration-150 text-slate-500 hover:bg-danger-50 hover:text-danger-600',
                        collapsed && !isMobile ? 'justify-center mx-2 px-0' : '',
                    ].join(' ')}
                >
                    <span className="flex-shrink-0 transition-colors group-hover:text-danger-600 text-slate-400">{Icons.logout}</span>
                    {(!collapsed || isMobile) && <span className="truncate">Déconnexion</span>}
                </Link>
            </div>
        </div>
    );

    return (
        <ErrorBoundary>
            <div className="min-h-screen bg-surface-50 flex">
                <Toaster position="top-right" toastOptions={{ duration: 3500, className: 'text-sm font-medium' }} />

                <AnimatePresence>
                    {navigating && (
                        <motion.div
                            initial={{ scaleX: 0, opacity: 0.5 }}
                            animate={{ scaleX: 1, opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.4, ease: 'easeOut' }}
                            style={{ transformOrigin: '0% 50%' }}
                            className="fixed left-0 right-0 top-0 z-[100] h-0.5 bg-primary-600"
                        />
                    )}
                </AnimatePresence>

                {/* Desktop sidebar */}
                <aside 
                    className="fixed inset-y-0 left-0 z-30 hidden flex-col lg:flex transition-[width] duration-300 ease-in-out"
                    style={{ width: collapsed ? '72px' : '260px' }}
                >
                    <div className="flex h-full flex-col overflow-hidden w-full">
                        <Sidebar />
                    </div>
                    <button
                        type="button"
                        onClick={() => setCollapsed(!collapsed)}
                        aria-label={collapsed ? 'Étendre le menu' : 'Réduire le menu'}
                        className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border border-surface-300 bg-white text-slate-400 shadow-xs transition hover:text-primary-600 hover:border-primary-300"
                    >
                        <svg className={`h-3.5 w-3.5 transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="m15 19-7-7 7-7" />
                        </svg>
                    </button>
                </aside>

                {/* Mobile sidebar */}
                <AnimatePresence>
                    {mobileOpen && (
                        <>
                            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} />
                            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'tween', duration: 0.25 }} className="fixed inset-y-0 left-0 z-50 w-[280px] lg:hidden">
                                <button type="button" onClick={() => setMobileOpen(false)} aria-label="Fermer le menu" className="absolute right-3 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-surface-100 hover:text-slate-600">
                                    {Icons.close}
                                </button>
                                <Sidebar isMobile />
                            </motion.aside>
                        </>
                    )}
                </AnimatePresence>

                {/* Main content */}
                <div 
                    className="flex min-h-screen flex-col flex-1 transition-[margin] duration-300 ease-in-out"
                    style={{ marginLeft: collapsed ? '72px' : '260px' }}
                >
                    {/* Top bar */}
                    <header className="sticky top-0 z-20 border-b border-surface-200 bg-white/80 backdrop-blur-xl">
                        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                            <div className="flex min-w-0 flex-1 items-center gap-3">
                                <button type="button" onClick={() => setMobileOpen(true)} aria-label="Ouvrir le menu" className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-surface-100 hover:text-slate-700 lg:hidden">
                                    {Icons.menu}
                                </button>
                                {header && <div className="hidden min-w-0 flex-1 sm:block">{header}</div>}
                            </div>

                            <div className="flex items-center gap-1">
                                <Link href={route('messages.index')} className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-surface-100 hover:text-slate-700" aria-label="Messagerie">
                                    {Icons.messages}
                                    {unread > 0 && (
                                        <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-danger-500 px-1 text-[10px] font-bold leading-none text-white">
                                            {unread > 9 ? '9+' : unread}
                                        </span>
                                    )}
                                </Link>
                                <NotificationDropdown />
                            </div>
                        </div>
                        {header && <div className="border-t border-surface-200 px-4 py-3 sm:hidden">{header}</div>}
                    </header>

                    <main id="main-content" className="flex-1 px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8" tabIndex="-1">
                        <div className="mx-auto max-w-[1200px]">{children}</div>
                    </main>
                </div>
            </div>
        </ErrorBoundary>
    );
}
