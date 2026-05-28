import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import useWarnOnUnsavedChanges from '@/Hooks/useWarnOnUnsavedChanges';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import SelectInput from '@/Components/SelectInput';
import MultiSelect from '@/Components/MultiSelect';

export default function Create({ auth, fields, levels, professors }) {
    const { data, setData, post, processing, errors, isDirty } = useForm({
        name: '',
        description: '',
        field_id: '',
        level_id: '',
        professor_ids: []
    });
    const { UnsavedModal } = useWarnOnUnsavedChanges(isDirty);

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('modules.store'));
    };

    return (
        <AuthenticatedLayout

            header={<h2 className="text-xl font-bold text-slate-900">Create Module</h2>}
        >
            <Head title="Create Module" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="card">
                        <div className="p-6 text-slate-900">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <InputLabel htmlFor="name" value="Name" />
                                    <TextInput
                                        id="name"
                                        type="text"
                                        name="name"
                                        value={data.name}
                                        className="mt-1 block w-full"
                                        onChange={(e) => setData('name', e.target.value)}
                                        required
                                    />
                                    <InputError message={errors.name} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="description" value="Description" />
                                    <textarea
                                        id="description"
                                        name="description"
                                        value={data.description}
                                        className="field mt-1 block w-full"
                                        onChange={(e) => setData('description', e.target.value)}
                                        rows="4"
                                    />
                                    <InputError message={errors.description} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="field_id" value="Filiere" />
                                    <SelectInput
                                        options={fields.map(f => ({ value: f.id, label: f.name }))}
                                        value={data.field_id}
                                        onChange={(val) => setData('field_id', val)}
                                        placeholder="Selectionner une filiere"
                                        className="mt-1"
                                        error={errors.field_id}
                                    />
                                </div>

                                <div>
                                    <InputLabel htmlFor="level_id" value="Niveau" />
                                    <SelectInput
                                        options={levels.map(l => ({ value: l.id, label: l.name }))}
                                        value={data.level_id}
                                        onChange={(val) => setData('level_id', val)}
                                        placeholder="Selectionner un niveau"
                                        className="mt-1"
                                        error={errors.level_id}
                                    />
                                </div>

                                <div>
                                    <InputLabel htmlFor="professor_ids" value="Professeurs" />
                                    <MultiSelect
                                        options={professors.map(p => ({ value: p.id, label: p.name }))}
                                        value={data.professor_ids}
                                        onChange={(val) => setData('professor_ids', val)}
                                        placeholder="Selectionner les professeurs"
                                        className="mt-1"
                                        error={errors.professor_ids}
                                    />
                                </div>

                                <div className="flex items-center justify-end">
                                    <button type="submit" disabled={processing} className="btn-primary">
                                        Create Module
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
            <UnsavedModal />
        </AuthenticatedLayout>
    );
}
