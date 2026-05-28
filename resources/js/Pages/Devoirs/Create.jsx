import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import useWarnOnUnsavedChanges from '@/Hooks/useWarnOnUnsavedChanges';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import AttachmentUpload from '@/Components/AttachmentUpload';
import SelectInput from '@/Components/SelectInput';

export default function DevoirCreate({ auth, modules, groups }) {
    const { data, setData, post, processing, errors, isDirty } = useForm({
        module_id:   '',
        group_id:    '',
        title:       '',
        description: '',
        note:        '',
        deadline:    '',
        max_grade:   '20',
        attachments: [],
    });
    const { UnsavedModal } = useWarnOnUnsavedChanges(isDirty);

    // Deadline approaching warning (within 48 h of now)
    const deadlineWarning = () => {
        if (!data.deadline) return null;
        const hrs = (new Date(data.deadline) - new Date()) / 36e5;
        if (hrs < 0)  return { color: 'red',    msg: 'La date limite est deja depassee.' };
        if (hrs <= 48) return { color: 'orange', msg: `Deadline dans moins de ${Math.round(hrs)}h -- les etudiants verront une alerte.` };
        return null;
    };
    const warn = deadlineWarning();

    const submit = (e) => {
        e.preventDefault();
        post(route('devoirs.store'), { forceFormData: true });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <Link href={route('devoirs.index')} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Nouveau Devoir</h1>
                </div>
            }
        >
            <Head title="Nouveau Devoir" />

            <div className="max-w-2xl">
                <form onSubmit={submit} className="card p-6 space-y-5">

                    {/* Title */}
                    <div>
                        <InputLabel htmlFor="title" value="Titre *" />
                        <TextInput id="title" value={data.title} onChange={e => setData('title', e.target.value)}
                            className="mt-1 block w-full" required />
                        <InputError message={errors.title} className="mt-1" />
                    </div>

                    {/* Description */}
                    <div>
                        <InputLabel htmlFor="description" value="Description" />
                        <textarea
                            id="description"
                            value={data.description}
                            onChange={e => setData('description', e.target.value)}
                            rows={4}
                            placeholder="Instructions, consignes..."
                            className="field-textarea mt-1"
                        />
                        <InputError message={errors.description} className="mt-1" />
                    </div>

                    {/* Note */}
                    <div>
                        <InputLabel htmlFor="note" value="Note / Remarque (optionnel)" />
                        <textarea
                            id="note"
                            value={data.note}
                            onChange={e => setData('note', e.target.value)}
                            rows={2}
                            placeholder="Ex: Attention, l'exercice 3 contient une erreur dans l'enonce..."
                            className="field-textarea mt-1"
                            maxLength={2000}
                        />
                        <p className="mt-1 text-xs text-slate-400">Ajoutez une remarque visible par les etudiants (erratum, precision, conseil...).</p>
                        <InputError message={errors.note} className="mt-1" />
                    </div>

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

                    {/* Deadline */}
                    <div>
                        <InputLabel htmlFor="deadline" value="Date limite *" />
                        <TextInput id="deadline" type="datetime-local" value={data.deadline}
                            onChange={e => setData('deadline', e.target.value)}
                            className="mt-1 block w-full" required />
                        <InputError message={errors.deadline} className="mt-1" />

                        {warn && (
                            <div className={`mt-2 flex items-center gap-2 text-sm px-3 py-2 rounded-lg font-medium
                                ${warn.color === 'red' ? 'bg-danger-50 text-danger-600' : 'bg-warning-50 text-warning-600'}`}>
                                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {warn.msg}
                            </div>
                        )}
                    </div>

                    {/* Max Grade */}
                    <div>
                        <InputLabel htmlFor="max_grade" value="Barème (note maximale)" />
                        <div className="mt-1 flex items-center gap-2">
                            <TextInput
                                id="max_grade"
                                type="number"
                                min="1"
                                max="999"
                                step="0.5"
                                value={data.max_grade}
                                onChange={e => setData('max_grade', e.target.value)}
                                className="w-28"
                                placeholder="20"
                            />
                            <span className="text-sm text-slate-500">points</span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">Laissez 20 pour le barème classique, ou définissez un barème personnalisé.</p>
                        <InputError message={errors.max_grade} className="mt-1" />
                    </div>

                    {/* Attachments */}
                    <div>
                        <InputLabel value="Pieces jointes (fichiers, images, videos)" />
                        <div className="mt-1">
                            <AttachmentUpload
                                onChange={(files) => setData('attachments', files)}
                            />
                        </div>
                        <InputError message={errors['attachments.0']} className="mt-1" />
                    </div>

                    {/* Submit */}
                    <div className="flex items-center gap-3 pt-2">
                        <button type="submit" disabled={processing} className="btn-primary">
                            {processing ? 'Publication...' : 'Publier le devoir'}
                        </button>
                        <Link href={route('devoirs.index')} className="btn-secondary">
                            Annuler
                        </Link>
                    </div>
                </form>
            </div>
            <UnsavedModal />
        </AuthenticatedLayout>
    );
}
