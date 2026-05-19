import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import SelectInput from '@/Components/SelectInput';

export default function Groups({ auth, groups = [], fields = [], levels = [], filterField = '', filterLevel = '' }) {
    const handleFilterChange = (e) => {
        const params = new URLSearchParams(window.location.search);
        params.set(e.target.name, e.target.value);
        if (!e.target.value) params.delete(e.target.name);
        window.location.search = params.toString();
    };

    const clearFilters = () => {
        window.location.href = window.location.pathname;
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <AuthenticatedLayout

            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">
                            Mes Groupes Assignés
                        </h2>
                        <p className="text-sm text-gray-500 mt-1">Consultez les groupes correspondant à vos modules</p>
                    </div>
                </div>
            }
        >
            <Head title="Mes Groupes" />
            
            <div className="py-8 max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                
                {/* ── Filter Bar ── */}
                <div className="bg-white rounded-[24px] shadow-card border border-gray-100 p-4 sm:p-6 flex flex-col sm:flex-row flex-wrap items-end sm:items-center gap-4">
                    <div className="flex items-center gap-2 flex-grow">
                        <div className="bg-blue-100 text-brand-primary p-2 rounded-xl flex items-center justify-center">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>
                        </div>
                        <span className="font-bold text-gray-800 hidden sm:inline">Filtres :</span>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                        <div className="w-full sm:w-48">
                            <label className="block text-[11px] font-bold text-mute-400 uppercase tracking-widest mb-1 ml-1">Filière</label>
                            <SelectInput
                                options={fields.map(f => ({ value: f.id, label: f.name }))}
                                value={filterField}
                                onChange={(val) => { const p = new URLSearchParams(window.location.search); val ? p.set('field_id', val) : p.delete('field_id'); window.location.search = p.toString(); }}
                                placeholder="Toutes les filières"
                            />
                        </div>

                        <div className="w-full sm:w-48">
                            <label className="block text-[11px] font-bold text-mute-400 uppercase tracking-widest mb-1 ml-1">Niveau</label>
                            <SelectInput
                                options={levels.map(l => ({ value: l.id, label: l.name }))}
                                value={filterLevel}
                                onChange={(val) => { const p = new URLSearchParams(window.location.search); val ? p.set('level_id', val) : p.delete('level_id'); window.location.search = p.toString(); }}
                                placeholder="Tous les niveaux"
                            />
                        </div>

                        {(filterField || filterLevel) && (
                            <button
                                onClick={clearFilters}
                                className="w-full sm:w-auto mt-5 sm:mt-5 text-sm font-bold text-rose-500 hover:text-rose-700 bg-rose-50 px-4 py-2 rounded-xl transition-colors whitespace-nowrap"
                            >
                                x Effacer
                            </button>
                        )}
                    </div>
                </div>

                {/* ── Groups Grid ── */}
                <motion.div initial="hidden" animate="visible" variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {groups.length > 0 ? (
                            groups.map(group => (
                                <motion.div 
                                    key={group.id} 
                                    variants={itemVariants}
                                    layout
                                    exit={{ opacity: 0, scale: 0.9 }}
                                    className="bg-white rounded-[24px] shadow-card border border-gray-100 overflow-hidden hover:shadow-card-hover transition-all duration-300 relative group"
                                >
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-bl-full opacity-50 transition-transform duration-500 group-hover:scale-110 pointer-events-none" />
                                    
                                    <div className="p-6">
                                        <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center text-white text-xl font-black mb-5 shadow-md relative z-10 group-hover:shadow-lg transition-transform duration-300 group-hover:-translate-y-1">
                                            {group.name.substring(0, 2).toUpperCase()}
                                        </div>
                                        
                                        <h3 className="font-extrabold text-gray-900 text-xl mb-3 truncate relative z-10" title={group.name}>
                                            {group.name}
                                        </h3>
                                        
                                        <div className="space-y-3 relative z-10 mb-2">
                                            <div className="flex items-start gap-3 bg-gray-50/80 p-3 rounded-xl">
                                                <svg className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                                                <div>
                                                    <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Filière</div>
                                                    <div className="text-sm font-semibold text-gray-700">{group.field?.name ?? "Non spécifiée"}</div>
                                                </div>
                                            </div>
                                            
                                            <div className="flex items-start gap-3 bg-gray-50/80 p-3 rounded-xl border border-transparent group-hover:border-emerald-100 transition-colors">
                                                <svg className="w-5 h-5 text-teal-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" /></svg>
                                                <div>
                                                    <div className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Niveau</div>
                                                    <div className="text-sm font-semibold text-gray-700">{group.level?.name ?? "Non spécifié"}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="h-2 w-full bg-emerald-50 group-hover:bg-emerald-400 transition-colors duration-300" />
                                </motion.div>
                            ))
                        ) : (
                            <motion.div variants={itemVariants} className="col-span-1 md:col-span-2 xl:col-span-3 bg-white rounded-[24px] shadow-sm border border-gray-100 p-12 text-center flex flex-col items-center">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-3xl">📭</div>
                                <h3 className="text-gray-900 font-bold text-lg mb-2">Aucun groupe trouvé</h3>
                                <p className="text-gray-500 text-sm max-w-sm">
                                    {filterField || filterLevel 
                                        ? "Aucun groupe ne correspond à vos filtres actuels. Essayez de les effacer." 
                                        : "Vous n'êtes assigné à aucun groupe pour le moment."}
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>
            </div>
        </AuthenticatedLayout>
    );
} 