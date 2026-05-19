import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import useWarnOnUnsavedChanges from '@/Hooks/useWarnOnUnsavedChanges';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import AttachmentUpload from '@/Components/AttachmentUpload';
import SelectInput from '@/Components/SelectInput';

export default function LeconCreate({ auth, modules, groups }) {
    const { data, setData, post, processing, errors, isDirty } = useForm({
        module_id:   '',
        group_id:    '',
        title:       '',
        content:     '',
        chapter:     '',
        attachments: [],
    });
    useWarnOnUnsavedChanges(isDirty);

    const submit = (e) => {
        e.preventDefault();
        post(route('lecons.store'), { forceFormData: true });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <Link href={route('lecons.index')} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Nouvelle Lecon</h1>
                </div>
            }
        >
            <Head title="Nouvelle Lecon" />

            <div className="max-w-2xl">
                <form onSubmit={submit} className="card p-6 space-y-5">

                    {/* Title */}
                    <div>
                        <InputLabel htmlFor="title" value="Titre *" />
                        <TextInput id="title" value={data.title}
                            onChange={e => setData('title', e.target.value)}
                            className="mt-1 block w-full" required />
                        <InputError message={errors.title} className="mt-1" />
                    </div>

                    {/* Chapter */}
                    <div>
                        <InputLabel htmlFor="chapter" value="Chapitre" />
                        <TextInput id="chapter" value={data.chapter}
                            onChange={e => setData('chapter', e.target.value)}
                            placeholder="ex: Chapitre 3"
                            className="mt-1 block w-full" />
                        <InputError message={errors.chapter} className="mt-1" />
                    </div>

                    {/* Module + Group */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="module_id" value="Module *" />
                            <SelectInput
                                options={modules.map(m => ({ value: m.id, label: m.name }))}
                                value={data.module_id}
                                onChange={(val) => setData('module_id', val)}
                                placeholder="Selectionner un module"
                                className="mt-1"
                                error={errors.module_id}
                            />
                        </div>
                        <div>
                            <InputLabel htmlFor="group_id" value="Groupe *" />
                            <SelectInput
                                options={groups.map(g => ({ value: g.id, label: g.name }))}
                                value={data.group_id}
                                onChange={(val) => setData('group_id', val)}
                                placeholder="Selectionner un groupe"
                                className="mt-1"
                                error={errors.group_id}
                            />
                        </div>
                    </div>

                    {/* Content */}
                    <div>
                        <InputLabel htmlFor="content" value="Contenu *" />
                        <textarea
                            id="content"
                            value={data.content}
                            onChange={e => setData('content', e.target.value)}
                            rows={8}
                            placeholder="Contenu de la lecon..."
                            className="field-textarea mt-1"
                            required
                        />
                        <InputError message={errors.content} className="mt-1" />
                    </div>

                    {/* Attachments */}
                    <div>
                        <InputLabel value="Pieces jointes -- PDF, images, videos (MP4)..." />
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
                            {processing ? 'Publication...' : 'Publier la lecon'}
                        </button>
                        <Link href={route('lecons.index')} className="btn-secondary">
                            Annuler
                        </Link>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
