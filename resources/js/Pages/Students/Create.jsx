import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import useWarnOnUnsavedChanges from '@/Hooks/useWarnOnUnsavedChanges';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import PasswordInput from '@/Components/PasswordInput';
import InputError from '@/Components/InputError';
import SelectInput from '@/Components/SelectInput';

export default function StudentCreate({ auth, groups }) {
    const { data, setData, post, processing, errors, isDirty } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        group_id: '',
    });
    const { UnsavedModal } = useWarnOnUnsavedChanges(isDirty);

    const submit = (e) => {
        e.preventDefault();
        post(route('students.store'));
    };

    return (
        <AuthenticatedLayout

            header={
                <div className="flex items-center gap-2">
                    <Link href={route('students.index')} className="text-slate-400 hover:text-slate-600">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
                    </Link>
                    <h2 className="text-xl font-bold text-slate-900">Ajouter un Etudiant</h2>
                </div>
            }
        >
            <Head title="Ajouter Etudiant" />

            <div className="max-w-2xl">
                <form onSubmit={submit} className="card p-6 space-y-5">
                    <div>
                        <InputLabel htmlFor="name" value="Nom complet *" />
                        <TextInput id="name" value={data.name} onChange={e => setData('name', e.target.value)} className="mt-1 block w-full" required autoFocus />
                        <InputError message={errors.name} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="email" value="Email *" />
                        <TextInput id="email" type="email" value={data.email} onChange={e => setData('email', e.target.value)} className="mt-1 block w-full" required />
                        <InputError message={errors.email} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="group_id" value="Groupe *" />
                        <SelectInput
                            options={groups.map(g => ({
                                value: g.id,
                                label: `${g.name}${g.field ? ` — ${g.field.name}` : ''}${g.level ? ` (${g.level.name})` : ''}`
                            }))}
                            value={data.group_id}
                            onChange={(val) => setData('group_id', val)}
                            placeholder="Selectionner un groupe"
                        />
                        <InputError message={errors.group_id} className="mt-1" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="password" value="Mot de passe *" />
                            <PasswordInput id="password" value={data.password} onChange={e => setData('password', e.target.value)} className="mt-1" required />
                            <InputError message={errors.password} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="password_confirmation" value="Confirmer *" />
                            <PasswordInput id="password_confirmation" value={data.password_confirmation} onChange={e => setData('password_confirmation', e.target.value)} className="mt-1" required />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        <button type="submit" disabled={processing} className="btn-primary">
                            {processing ? 'Creation...' : 'Creer le compte'}
                        </button>
                        <Link href={route('students.index')} className="btn-secondary">Annuler</Link>
                    </div>
                </form>
            </div>
            <UnsavedModal />
        </AuthenticatedLayout>
    );
}
