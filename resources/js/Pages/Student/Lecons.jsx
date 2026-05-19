import { useState } from 'react';
import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { AttachmentList, AttachmentVideoPreview } from '@/Components/AttachmentUpload';
import SelectInput from '@/Components/SelectInput';

const formatDate = (date) => (
    date ? new Date(date).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' }) : ''
);

const chapterColors = [
    { bg: 'bg-violet-50', border: 'border-violet-200', accent: 'bg-violet-500', text: 'text-violet-700' },
    { bg: 'bg-primary-50', border: 'border-primary-200', accent: 'bg-primary-500', text: 'text-primary-700' },
    { bg: 'bg-emerald-50', border: 'border-emerald-200', accent: 'bg-emerald-500', text: 'text-emerald-700' },
    { bg: 'bg-amber-50', border: 'border-amber-200', accent: 'bg-amber-500', text: 'text-amber-700' },
    { bg: 'bg-rose-50', border: 'border-rose-200', accent: 'bg-rose-500', text: 'text-rose-700' },
    { bg: 'bg-cyan-50', border: 'border-cyan-200', accent: 'bg-cyan-500', text: 'text-cyan-700' },
];

export default function StudentLecons({ lecons = [] }) {
    const [search, setSearch] = useState('');
    const [selectedModule, setSelectedModule] = useState('');
    const [expanded, setExpanded] = useState(null);

    const modules = [...new Map(lecons.map((lesson) => [lesson.module?.id, lesson.module])).values()].filter(Boolean);

    const filtered = lecons.filter((lesson) => {
        const query = search.toLowerCase();
        const title = lesson.title?.toLowerCase() ?? '';
        const chapter = lesson.chapter?.toLowerCase() ?? '';
        const moduleName = lesson.module?.name?.toLowerCase() ?? '';
        const matchSearch = title.includes(query) || chapter.includes(query) || moduleName.includes(query);
        const matchModule = !selectedModule || lesson.module_id == selectedModule;

        return matchSearch && matchModule;
    });

    const chapters = Object.entries(filtered.reduce((groups, lesson) => {
        const chapter = lesson.chapter ? `Chapitre ${lesson.chapter}` : 'Sans chapitre';
        groups[chapter] = [...(groups[chapter] ?? []), lesson];
        return groups;
    }, {}));

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-xl font-bold text-slate-900">Mes Lecons</h2>
                    <p className="text-sm text-slate-500 mt-0.5">
                        {lecons.length} lecon{lecons.length > 1 ? 's' : ''} disponible{lecons.length > 1 ? 's' : ''}
                    </p>
                </div>
            }
        >
            <Head title="Lecons" />

            <div className="flex flex-col sm:flex-row gap-3 mb-8">
                <div className="relative flex-1">
                    <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Rechercher une lecon..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        className="field w-full pl-12 pr-4 py-3"
                    />
                </div>
                <SelectInput
                    options={modules.map(m => ({ value: m.id, label: m.name }))}
                    value={selectedModule}
                    onChange={(val) => setSelectedModule(val)}
                    placeholder="Tous les modules"
                    className="min-w-[200px]"
                />
            </div>

            {chapters.length === 0 ? (
                <div className="card p-16 text-center">
                    <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                    </div>
                    <p className="text-slate-500 font-semibold text-lg">Aucune lecon trouvee</p>
                    <p className="text-slate-400 text-sm mt-1">Essayez de modifier vos filtres</p>
                </div>
            ) : (
                <div className="space-y-8">
                    {chapters.map(([chapter, items], chapterIndex) => {
                        const color = chapterColors[chapterIndex % chapterColors.length];

                        return (
                            <section key={chapter}>
                                <div className="flex items-center gap-3 mb-4">
                                    <div className={`w-3 h-3 rounded-full ${color.accent}`} />
                                    <h3 className={`text-sm font-bold uppercase tracking-widest ${color.text}`}>
                                        {chapter}
                                        <span className="ml-2 text-slate-400 font-normal normal-case tracking-normal">
                                            ({items.length} lecon{items.length > 1 ? 's' : ''})
                                        </span>
                                    </h3>
                                </div>

                                <div className="space-y-3">
                                    {items.map((lesson) => {
                                        const isExpanded = expanded === lesson.id;
                                        const attachments = lesson.attachments ?? [];
                                        const nonVideoAttachments = attachments.filter((attachment) => attachment.type !== 'video');
                                        const videoAttachments = attachments.filter((attachment) => attachment.type === 'video');

                                        return (
                                            <article
                                                key={lesson.id}
                                                className={`rounded-xl border overflow-hidden transition-all duration-300 ${
                                                    isExpanded ? `${color.bg} ${color.border} shadow-md` : 'card'
                                                }`}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => setExpanded(isExpanded ? null : lesson.id)}
                                                    className="w-full flex items-center justify-between p-5 text-left hover:bg-surface-50/50 transition"
                                                >
                                                    <div className="flex items-center gap-4 min-w-0 flex-1">
                                                        <div className={`w-12 h-12 rounded-xl ${color.bg} flex items-center justify-center flex-shrink-0 border ${color.border}`}>
                                                            <svg className={`w-5 h-5 ${color.text}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <p className="font-bold text-slate-900 text-base">{lesson.title}</p>
                                                            <div className="flex flex-wrap items-center gap-2 mt-1">
                                                                <span className="text-sm text-slate-500">{lesson.module?.name}</span>
                                                                <span className="text-slate-300">.</span>
                                                                <span className="text-sm text-slate-400">{formatDate(lesson.created_at)}</span>
                                                                {attachments.length > 0 && (
                                                                    <>
                                                                        <span className="text-slate-300">.</span>
                                                                        <span className={`text-xs font-semibold ${color.text} ${color.bg} px-2 py-0.5 rounded-full border ${color.border}`}>
                                                                            <svg className="w-3 h-3 inline mr-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                                                                            {attachments.length} fichier{attachments.length > 1 ? 's' : ''}
                                                                        </span>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <svg
                                                        className={`w-5 h-5 text-slate-400 transition-transform duration-300 flex-shrink-0 ml-3 ${isExpanded ? 'rotate-180' : ''}`}
                                                        fill="none"
                                                        stroke="currentColor"
                                                        viewBox="0 0 24 24"
                                                    >
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m19 9-7 7-7-7" />
                                                    </svg>
                                                </button>

                                                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-[3000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                                    <div className="px-5 pb-6 border-t border-surface-100 space-y-5">
                                                        <div className="pt-5 bg-white rounded-xl p-5 mt-1">
                                                            <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                                                                {lesson.content}
                                                            </p>
                                                            {lesson.professor && (
                                                                <p className="text-sm text-slate-400 mt-4 pt-3 border-t border-surface-100">
                                                                    Par: <span className="font-medium text-slate-600">{lesson.professor.name}</span>
                                                                </p>
                                                            )}
                                                        </div>

                                                        {videoAttachments.length > 0 && (
                                                            <div>
                                                                <p className="text-sm font-bold text-slate-700 mb-3">Videos</p>
                                                                <AttachmentVideoPreview attachments={videoAttachments} />
                                                            </div>
                                                        )}

                                                        {nonVideoAttachments.length > 0 && (
                                                            <div>
                                                                <p className="text-sm font-bold text-slate-700 mb-3">Documents & Ressources</p>
                                                                <AttachmentList attachments={nonVideoAttachments} readOnly />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </article>
                                        );
                                    })}
                                </div>
                            </section>
                        );
                    })}
                </div>
            )}
        </AuthenticatedLayout>
    );
}
