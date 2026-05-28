import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import useWarnOnUnsavedChanges from '@/Hooks/useWarnOnUnsavedChanges';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import SelectInput from '@/Components/SelectInput';

export default function Edit({ auth, diaryEntry, modules, groups }) {
    const { data, setData, put, processing, errors, isDirty } = useForm({
        module_id: diaryEntry.module_id,
        group_id: diaryEntry.group_id,
        session_date: diaryEntry.session_date || '',
        start_time: diaryEntry.start_time ? new Date(diaryEntry.start_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: false }) : '',
        end_time: diaryEntry.end_time ? new Date(diaryEntry.end_time).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', hour12: false }) : '',
        content: diaryEntry.content || '',
    });
    const { UnsavedModal } = useWarnOnUnsavedChanges(isDirty);

    const submit = (e) => {
        e.preventDefault();
        put(route('diary-entries.update', diaryEntry.id));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <Link href={route('diary-entries.index')} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Modifier la Séance</h1>
                </div>
            }
        >
            <Head title="Modifier la Séance" />

            <div className="max-w-2xl">
                <form onSubmit={submit} className="card p-6 space-y-5">
                    {/* Module + Group */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="module_id" value="Module *" />
                            <SelectInput
                                options={modules.map(m => ({ value: m.id, label: m.name }))}
                                value={data.module_id}
                                onChange={(val) => {
                                    setData(d => ({ ...d, module_id: val, group_id: '' }));
                                }}
                                placeholder="Sélectionner un module"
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
                                placeholder={data.module_id ? "Sélectionner un groupe" : "Choisissez d'abord un module"}
                                className="mt-1"
                                error={errors.group_id}
                            />
                        </div>
                    </div>

                    {/* Date + Time */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                            <InputLabel htmlFor="session_date" value="Date de la séance *" />
                            <TextInput
                                id="session_date"
                                type="date"
                                value={data.session_date}
                                onChange={e => setData('session_date', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={errors.session_date} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="start_time" value="Heure de début *" />
                            <TextInput
                                id="start_time"
                                type="time"
                                value={data.start_time}
                                onChange={e => setData('start_time', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={errors.start_time} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="end_time" value="Heure de fin *" />
                            <TextInput
                                id="end_time"
                                type="time"
                                value={data.end_time}
                                onChange={e => setData('end_time', e.target.value)}
                                className="mt-1 block w-full"
                                required
                            />
                            <InputError message={errors.end_time} className="mt-1" />
                        </div>
                    </div>

                    {/* Content */}
                    <div>
                        <InputLabel htmlFor="content" value="Contenu de la séance *" />
                        <textarea
                            id="content"
                            value={data.content}
                            onChange={e => setData('content', e.target.value)}
                            rows={8}
                            placeholder="Décrivez le contenu abordé durant cette séance..."
                            className="field-textarea mt-1"
                            required
                        />
                        <InputError message={errors.content} className="mt-1" />
                    </div>

                    {/* Submit */}
                    <div className="flex items-center gap-3 pt-2">
                        <button type="submit" disabled={processing} className="btn-primary">
                            {processing ? 'Enregistrement...' : 'Enregistrer les modifications'}
                        </button>
                        <Link href={route('diary-entries.index')} className="btn-secondary">
                            Annuler
                        </Link>
                    </div>
                </form>
            </div>
            <UnsavedModal />
        </AuthenticatedLayout>
    );
}
