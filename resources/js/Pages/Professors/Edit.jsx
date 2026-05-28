import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';
import PasswordInput from '@/Components/PasswordInput';
import SelectInput from '@/Components/SelectInput';

export default function Edit({ auth, professor }) {
    const [values, setValues] = useState({
        name: professor.name,
        email: professor.email,
        password: '',
        password_confirmation: '',
        professor_type: professor.professor_type || '',
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        setValues(values => ({ ...values, [e.target.id]: e.target.value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.put(`/professors/${professor.id}`, values, {
            onError: (errors) => setErrors(errors),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link href="/professors" className="text-slate-400 hover:text-slate-600 transition">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="m15 19-7-7 7-7" /></svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Modifier le professeur</h1>
                </div>
            }
        >
            <Head title="Modifier le professeur" />

            <div className="card max-w-2xl mx-auto">
                <div className="p-6 sm:p-8">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <InputLabel htmlFor="name" value="Nom complet" required />
                            <input id="name" name="name" value={values.name} onChange={handleChange} className="field mt-1.5" required />
                            <InputError message={errors.name} className="mt-1.5" />
                        </div>

                        <div>
                            <InputLabel htmlFor="email" value="Adresse e-mail" required />
                            <input id="email" name="email" type="email" value={values.email} onChange={handleChange} className="field mt-1.5" required />
                            <InputError message={errors.email} className="mt-1.5" />
                        </div>

                        <div>
                            <InputLabel value="Type de professeur" />
                            <SelectInput
                                options={[
                                    { value: 'permanent', label: 'Permanent' },
                                    { value: 'vacataire', label: 'Vacataire' },
                                ]}
                                value={values.professor_type}
                                onChange={(val) => setValues(v => ({ ...v, professor_type: val }))}
                                placeholder="Sélectionner un type"
                            />
                            <InputError message={errors.professor_type} className="mt-1.5" />
                        </div>

                        <div className="pt-5 border-t border-surface-200">
                            <h3 className="text-base font-semibold text-slate-900">Changer le mot de passe</h3>
                            <p className="mt-1 text-sm text-slate-500">Laissez vide pour conserver le mot de passe actuel</p>

                            <div className="mt-4 space-y-4">
                                <div>
                                    <InputLabel htmlFor="password" value="Nouveau mot de passe" />
                                    <PasswordInput id="password" name="password" value={values.password} onChange={handleChange} className="field mt-1.5" />
                                    <InputError message={errors.password} className="mt-1.5" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="password_confirmation" value="Confirmer le mot de passe" />
                                    <PasswordInput id="password_confirmation" name="password_confirmation" value={values.password_confirmation} onChange={handleChange} className="field mt-1.5" />
                                    <InputError message={errors.password_confirmation} className="mt-1.5" />
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-200">
                            <Link href="/professors" className="btn-secondary">Annuler</Link>
                            <button type="submit" className="btn-primary">Mettre à jour</button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
