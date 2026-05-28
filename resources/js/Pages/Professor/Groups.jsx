import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import SelectInput from '@/Components/SelectInput';

export default function Groups({ auth, groups = [], fields = [], levels = [], filterField = '', filterLevel = '' }) {
    const [expandedGroup, setExpandedGroup] = React.useState(null);
    const clearFilters = () => { window.location.href = window.location.pathname; };

    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.05 } } };
    const itemVariants = { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h1 className="text-xl font-bold text-slate-900">Mes Groupes Assignés</h1>
                    <p className="text-sm text-slate-500 mt-1">Consultez les groupes correspondant à vos modules</p>
                </div>
            }
        >
            <Head title="Mes Groupes" />

            <div className="space-y-6">
                {/* Filter Bar */}
                <div className="card p-4 sm:p-5 flex flex-col sm:flex-row flex-wrap items-end sm:items-center gap-4">
                    <div className="flex items-center gap-2 flex-grow">
                        <div className="bg-primary-50 text-primary-600 p-2 rounded-lg flex items-center justify-center">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
                        </div>
                        <span className="font-semibold text-slate-700 hidden sm:inline text-sm">Filtres :</span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
                        <div className="w-full sm:w-48">
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 ml-1">Filière</label>
                            <SelectInput
                                options={fields.map(f => ({ value: f.id, label: f.name }))}
                                value={filterField}
                                onChange={(val) => { const p = new URLSearchParams(window.location.search); val ? p.set('field_id', val) : p.delete('field_id'); window.location.search = p.toString(); }}
                                placeholder="Toutes les filières"
                            />
                        </div>
                        <div className="w-full sm:w-48">
                            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 ml-1">Niveau</label>
                            <SelectInput
                                options={levels.map(l => ({ value: l.id, label: l.name }))}
                                value={filterLevel}
                                onChange={(val) => { const p = new URLSearchParams(window.location.search); val ? p.set('level_id', val) : p.delete('level_id'); window.location.search = p.toString(); }}
                                placeholder="Tous les niveaux"
                            />
                        </div>
                        {(filterField || filterLevel) && (
                            <button onClick={clearFilters} className="w-full sm:w-auto mt-5 sm:mt-5 text-sm font-semibold text-danger-600 hover:text-danger-700 bg-danger-50 px-4 py-2 rounded-lg transition-colors">
                                Effacer
                            </button>
                        )}
                    </div>
                </div>

                {/* Groups Grid */}
                <motion.div initial="hidden" animate="visible" variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    <AnimatePresence>
                        {groups.length > 0 ? (
                            groups.map(group => (
                                <motion.div key={group.id} variants={itemVariants} layout exit={{ opacity: 0, scale: 0.9 }} className="card-hover p-5">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-100 text-accent-700 font-bold text-sm">
                                                {group.name.substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-slate-900 text-base truncate">{group.name}</h3>
                                                <p className="text-xs text-slate-400">{group.students_count || 0} etudiant{(group.students_count || 0) !== 1 ? 's' : ''}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-3 bg-surface-50 p-3 rounded-lg">
                                            <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 7h4l3-3h4l3 3h4v12H3V7Z" /></svg>
                                            <div>
                                                <div className="text-xs text-slate-400 font-medium">Filiere</div>
                                                <div className="text-sm font-medium text-slate-700">{group.field?.name ?? "Non specifiee"}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3 bg-surface-50 p-3 rounded-lg">
                                            <svg className="w-4 h-4 text-slate-400 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M3 17h4v-4H3v4Zm7 0h4V9h-4v8Zm7 0h4V5h-4v12Z" /></svg>
                                            <div>
                                                <div className="text-xs text-slate-400 font-medium">Niveau</div>
                                                <div className="text-sm font-medium text-slate-700">{group.level?.name ?? "Non specifie"}</div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Students list toggle */}
                                    {(group.students_count > 0 || (group.students && group.students.length > 0)) && (
                                        <div className="mt-3">
                                            <button
                                                onClick={() => setExpandedGroup(expandedGroup === group.id ? null : group.id)}
                                                className="w-full flex items-center justify-between text-sm font-medium text-primary-600 hover:text-primary-700 py-2 transition"
                                            >
                                                <span className="flex items-center gap-1.5">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="9" cy="9" r="3" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M3 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M21 20a6 6 0 0 0-5-5.92" /></svg>
                                                    Voir les etudiants
                                                </span>
                                                <svg className={`w-4 h-4 transition-transform ${expandedGroup === group.id ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </button>
                                            <AnimatePresence>
                                                {expandedGroup === group.id && group.students && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.2 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="space-y-1 pt-2 max-h-60 overflow-y-auto">
                                                            {group.students.map(s => (
                                                                <div key={s.id} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-surface-50 transition">
                                                                    {s.profile_photo_url ? (
                                                                        <img src={s.profile_photo_url} className="w-7 h-7 rounded-full object-cover" alt="" />
                                                                    ) : (
                                                                        <div className="w-7 h-7 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-xs font-semibold">
                                                                            {s.name?.charAt(0)?.toUpperCase()}
                                                                        </div>
                                                                    )}
                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="text-sm font-medium text-slate-800 truncate">{s.name}</p>
                                                                        <p className="text-xs text-slate-400 truncate">{s.email}</p>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    )}
                                </motion.div>
                            ))
                        ) : (
                            <motion.div variants={itemVariants} className="col-span-1 md:col-span-2 xl:col-span-3 card p-12 text-center">
                                <div className="w-12 h-12 bg-surface-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                                    <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24"><circle cx="9" cy="9" r="3" /><path strokeLinecap="round" strokeLinejoin="round" d="M3 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0 0-6M21 20a6 6 0 0 0-5-5.92" /></svg>
                                </div>
                                <h3 className="text-slate-900 font-semibold mb-1">Aucun groupe trouvé</h3>
                                <p className="text-slate-500 text-sm max-w-sm mx-auto">
                                    {filterField || filterLevel ? "Essayez de modifier vos filtres." : "Vous n'êtes assigné à aucun groupe."}
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </AuthenticatedLayout>
    );
}
