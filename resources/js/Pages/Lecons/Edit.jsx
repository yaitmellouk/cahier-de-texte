import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import useWarnOnUnsavedChanges from '@/Hooks/useWarnOnUnsavedChanges';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import SelectInput from '@/Components/SelectInput';

export default function LeconEdit({ auth, lecon, modules, groups }) {
    const { data, setData, put, processing, errors, isDirty } = useForm({
        module_id: lecon.module_id,
        group_id: lecon.group_id,
        title: lecon.title,
        content: lecon.content,
        chapter: lecon.chapter || '',
    });
    const { UnsavedModal } = useWarnOnUnsavedChanges(isDirty);

    const submit = (e) => {
        e.preventDefault();
        put(route('lecons.update', lecon.id));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <Link href={route('lecons.index')} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Modifier la Lecon</h1>
                </div>
            }
        >
            <Head title="Modifier Lecon" />

            <div className="max-w-2xl">
                <form onSubmit={submit} className="card p-6 space-y-5">
                    <div>
                        <InputLabel htmlFor="title" value="Titre *" />
                        <TextInput id="title" value={data.title} onChange={e => setData('title', e.target.value)} className="mt-1 block w-full" required />
                        <InputError message={errors.title} className="mt-1" />
                    </div>
                    <div>
                        <InputLabel htmlFor="chapter" value="Chapitre" />
                        <TextInput id="chapter" value={data.chapter} onChange={e => setData('chapter', e.target.value)} className="mt-1 block w-full" />
                        <InputError message={errors.chapter} className="mt-1" />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="module_id" value="Module *" />
                            <SelectInput
                                options={modules.map(m => ({ value: m.id, label: m.name }))}
                                value={data.module_id}
                                onChange={(val) => {
                                    setData(d => ({ ...d, module_id: val, group_id: '' }));
                                }}
                                placeholder="Selectionner un module"
                                className="mt-1"
                                error={errors.module_id}
                            />
                        </div>
                        <div>
                            <InputLabel htmlFor="group_id" value="Groupe *" />
                            <SelectInput
                                options={(() => {
                                    const selectedModule = modules.find(m => String(m.id) === String(data.module_id));
                                    if (!selectedModule) return groups.map(g => ({ value: g.id, label: g.name }));
                                    return groups
                                        .filter(g => g.field_id === selectedModule.field_id && g.level_id === selectedModule.level_id)
                                        .map(g => ({ value: g.id, label: g.name }));
                                })()}
                                value={data.group_id}
                                onChange={(val) => setData('group_id', val)}
                                placeholder={data.module_id ? "Selectionner un groupe" : "Choisissez d'abord un module"}
                                className="mt-1"
                                error={errors.group_id}
                            />
                        </div>
                    </div>
                    <div>
                        <InputLabel htmlFor="content" value="Contenu *" />
                        <textarea id="content" value={data.content} onChange={e => setData('content', e.target.value)} rows={8} className="field-textarea mt-1" required />
                        <InputError message={errors.content} className="mt-1" />
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                        <button type="submit" disabled={processing} className="btn-primary">
                            {processing ? 'Enregistrement...' : 'Enregistrer'}
                        </button>
                        <Link href={route('lecons.index')} className="btn-secondary">
                            Annuler
                        </Link>
                    </div>
                </form>
            </div>
            <UnsavedModal />
        </AuthenticatedLayout>
    );
}
