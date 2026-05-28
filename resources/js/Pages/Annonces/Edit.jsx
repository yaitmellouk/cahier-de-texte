import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import useWarnOnUnsavedChanges from '@/Hooks/useWarnOnUnsavedChanges';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import SelectInput from '@/Components/SelectInput';

export default function AnnonceEdit({ auth, annonce, groups }) {
    const { data, setData, put, processing, errors, isDirty } = useForm({
        title: annonce.title,
        content: annonce.content,
        group_id: annonce.group_id || '',
    });
    const { UnsavedModal } = useWarnOnUnsavedChanges(isDirty);

    const submit = (e) => {
        e.preventDefault();
        put(route('annonces.update', annonce.id));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <Link href={route('annonces.index')} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Modifier l'Annonce</h1>
                </div>
            }
        >
            <Head title="Modifier Annonce" />

            <div className="max-w-2xl">
                <form onSubmit={submit} className="card p-6 space-y-5">
                    <div>
                        <InputLabel htmlFor="title" value="Titre *" />
                        <TextInput id="title" value={data.title} onChange={e => setData('title', e.target.value)} className="mt-1 block w-full" required />
                        <InputError message={errors.title} className="mt-1" />
                    </div>
                    <div>
                        <InputLabel htmlFor="group_id" value="Groupe cible" />
                        <SelectInput
                            options={[{ value: '', label: 'Tous les groupes' }, ...groups.map(g => ({ value: g.id, label: g.name }))]}
                            value={data.group_id}
                            onChange={(val) => setData('group_id', val)}
                            placeholder="Tous les groupes"
                            className="mt-1"
                            error={errors.group_id}
                        />
                    </div>
                    <div>
                        <InputLabel htmlFor="content" value="Contenu *" />
                        <textarea id="content" value={data.content} onChange={e => setData('content', e.target.value)} rows={6} className="field-textarea mt-1" required />
                        <InputError message={errors.content} className="mt-1" />
                    </div>
                    <div className="flex items-center gap-3 pt-2">
                        <button type="submit" disabled={processing} className="btn-primary">
                            {processing ? 'Enregistrement...' : 'Enregistrer'}
                        </button>
                        <Link href={route('annonces.index')} className="btn-secondary">
                            Annuler
                        </Link>
                    </div>
                </form>
            </div>
            <UnsavedModal />
        </AuthenticatedLayout>
    );
}
