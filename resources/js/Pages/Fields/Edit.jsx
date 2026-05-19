import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import InputError from '@/Components/InputError';

export default function Edit({ auth, field }) {
    const [values, setValues] = useState({
        name: field.name,
        description: field.description || '',
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const key = e.target.id;
        const value = e.target.value;
        setValues(values => ({
            ...values,
            [key]: value,
        }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.put(`/fields/${field.id}`, values, {
            onError: (errors) => setErrors(errors),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-3">
                    <Link href="/fields" className="text-slate-400 hover:text-slate-600 transition">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                        </svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Modifier la Filière</h1>
                </div>
            }
        >
            <Head title="Modifier la Filière" />

            <div className="max-w-2xl">
                <div className="card p-6">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <InputLabel htmlFor="name" value="Nom" />
                            <input
                                id="name"
                                type="text"
                                value={values.name}
                                onChange={handleChange}
                                className="field mt-1 w-full"
                                required
                            />
                            <InputError message={errors.name} className="mt-1" />
                        </div>

                        <div>
                            <InputLabel htmlFor="description" value="Description" />
                            <textarea
                                id="description"
                                value={values.description}
                                onChange={handleChange}
                                className="field mt-1 w-full"
                                rows="4"
                            />
                            <InputError message={errors.description} className="mt-1" />
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-200">
                            <Link href="/fields" className="btn-secondary">Annuler</Link>
                            <button type="submit" className="btn-primary">Mettre à jour</button>
                        </div>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
