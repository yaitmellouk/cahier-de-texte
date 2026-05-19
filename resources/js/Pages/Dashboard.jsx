import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function Dashboard({ auth, stats }) {
    const firstName = auth.user.name.split(' ')[0];

    const overviewData = [
        { name: 'Modules', value: stats.totalModules },
        { name: 'Profs', value: stats.totalProfessors },
        { name: 'Étudiants', value: stats.totalStudents },
        { name: 'Groupes', value: stats.totalGroups },
        { name: 'Devoirs', value: stats.totalDevoirs },
    ];

    const metrics = [
        { label: 'Étudiants', value: stats.totalStudents, href: route('students.index'), color: 'bg-primary-50 text-primary-600' },
        { label: 'Professeurs', value: stats.totalProfessors, href: route('professors.index'), color: 'bg-accent-50 text-accent-600' },
        { label: 'Groupes', value: stats.totalGroups, href: route('groups.index'), color: 'bg-violet-50 text-violet-600' },
        { label: 'Modules', value: stats.totalModules, href: route('modules.index'), color: 'bg-amber-50 text-amber-600' },
    ];

    const metricIcons = [
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 14 2.5 9 12 4l9.5 5L12 14Zm0 0v6m-5.5-4v3a1 1 0 0 0 .55.9l5 2.5a2 2 0 0 0 1.9 0l5-2.5a1 1 0 0 0 .55-.9v-3" /></svg>,
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5" /><path strokeLinecap="round" strokeLinejoin="round" d="M5 20a7 7 0 0 1 14 0" /></svg>,
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="9" cy="9" r="3" /><path strokeLinecap="round" strokeLinejoin="round" d="M3 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M21 20a6 6 0 0 0-5-5.92" /></svg>,
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4 7l8-4 8 4-8 4-8-4Z" /><path strokeLinecap="round" strokeLinejoin="round" d="M4 12l8 4 8-4M4 17l8 4 8-4" /></svg>,
    ];

    const quickActions = [
        { label: 'Inscrire un étudiant', href: route('students.create'), icon: '01' },
        { label: 'Ajouter un professeur', href: route('professors.create'), icon: '02' },
        { label: 'Créer un module', href: route('modules.create'), icon: '03' },
        { label: 'Publier un devoir', href: route('devoirs.create'), icon: '04' },
        { label: 'Publier une leçon', href: route('lecons.create'), icon: '05' },
        { label: 'Envoyer une annonce', href: route('annonces.create'), icon: '06' },
    ];

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-xl font-bold text-slate-900">Bonjour, {firstName}</h1>
                        <p className="text-sm text-slate-500">Tableau de bord</p>
                    </div>
                    <p className="hidden text-sm text-slate-500 sm:block">
                        {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                </div>
            }
        >
            <Head title="Tableau de bord" />

            {/* Stat cards */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {metrics.map((m, i) => (
                    <Link
                        key={m.label}
                        href={m.href}
                        className="card-hover p-5 group"
                    >
                        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${m.color} mb-4`}>
                            {metricIcons[i]}
                        </div>
                        <p className="tabular-nums text-3xl font-bold text-slate-900 group-hover:text-primary-600 transition-colors">
                            {m.value.toLocaleString('fr-FR')}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">{m.label}</p>
                    </Link>
                ))}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
                {/* Chart */}
                <div className="card p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-lg font-semibold text-slate-900">Répartition globale</h2>
                            <p className="text-sm text-slate-500">Vue d'ensemble des données</p>
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={overviewData} barSize={40} margin={{ top: 8, right: 0, bottom: 8, left: -16 }}>
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={8} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} width={34} />
                            <Tooltip
                                cursor={{ fill: 'rgba(37,99,235,0.04)' }}
                                contentStyle={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, boxShadow: '0 4px 6px -1px rgba(0,0,0,0.07)' }}
                            />
                            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                                {overviewData.map((_, index) => (
                                    <Cell key={index} fill={index === overviewData.length - 1 ? '#84cc16' : '#2563eb'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Quick actions */}
                <div className="card p-6">
                    <div className="mb-4">
                        <h2 className="text-lg font-semibold text-slate-900">Actions rapides</h2>
                        <p className="text-sm text-slate-500">Créer et gérer</p>
                    </div>
                    <div className="space-y-1">
                        {quickActions.map((action) => (
                            <Link
                                key={action.label}
                                href={action.href}
                                className="group flex items-center justify-between rounded-lg px-3 py-3 transition-colors hover:bg-surface-50"
                            >
                                <span className="flex items-center gap-3">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-100 text-xs font-bold text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
                                        {action.icon}
                                    </span>
                                    <span className="text-sm font-medium text-slate-700 group-hover:text-slate-900 transition-colors">
                                        {action.label}
                                    </span>
                                </span>
                                <svg className="h-4 w-4 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:text-primary-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m9 5 7 7-7 7" />
                                </svg>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
