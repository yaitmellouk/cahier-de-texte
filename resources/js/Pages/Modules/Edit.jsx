import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputField from '@/Components/Form/InputField';
import TextArea from '@/Components/Form/TextArea';
import SelectInput from '@/Components/SelectInput';
import MultiSelect from '@/Components/MultiSelect';

export default function Edit({ auth, module, fields, levels, professors }) {
    const [values, setValues] = useState({
        name: module.name || '',
        description: module.description || '',
        field_id: module.field_id || '',
        level_id: module.level_id || '',
        professor_ids: module.professors?.map(p => p.id) || [],
    });

    const [errors, setErrors] = useState({});

    const handleChange = (e) => {
        const key = e.target.id;
        const value = e.target.value;

        if (key === 'professor_ids') {
            const selectedOptions = Array.from(e.target.selectedOptions, option => option.value);
            setValues(values => ({
                ...values,
                [key]: selectedOptions,
            }));
        } else {
            setValues(values => ({
                ...values,
                [key]: value,
            }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        router.put(route('modules.update', module.id), values, {
            onError: (errors) => setErrors(errors),
            preserveScroll: true,
        });
    };

    const fieldOptions = fields.map(field => ({
        value: field.id,
        label: field.name
    }));

    const levelOptions = levels.map(level => ({
        value: level.id,
        label: level.name
    }));

    const professorOptions = professors.map(professor => ({
        value: professor.id,
        label: professor.name
    }));

    return (
        <AuthenticatedLayout

            header={
                <h2 className="text-xl font-bold text-slate-900">
                    Edit Module: {module.name}
                </h2>
            }
        >
            <Head title={`Edit Module: ${module.name}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="card">
                        <div className="p-6">
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <InputField
                                    label="Name"
                                    id="name"
                                    name="name"
                                    value={values.name}
                                    onChange={handleChange}
                                    error={errors.name}
                                    required
                                />

                                <TextArea
                                    label="Description"
                                    id="description"
                                    name="description"
                                    value={values.description}
                                    onChange={handleChange}
                                    error={errors.description}
                                />

                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Filiere *</label>
                                    <SelectInput
                                        options={fieldOptions}
                                        value={values.field_id}
                                        onChange={(val) => setValues(v => ({ ...v, field_id: val }))}
                                        placeholder="Selectionner une filiere"
                                        className="mt-1"
                                        error={errors.field_id}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Niveau *</label>
                                    <SelectInput
                                        options={levelOptions}
                                        value={values.level_id}
                                        onChange={(val) => setValues(v => ({ ...v, level_id: val }))}
                                        placeholder="Selectionner un niveau"
                                        className="mt-1"
                                        error={errors.level_id}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700">Professeurs *</label>
                                    <MultiSelect
                                        options={professorOptions}
                                        value={values.professor_ids}
                                        onChange={(val) => setValues(v => ({ ...v, professor_ids: val }))}
                                        placeholder="Selectionner les professeurs"
                                        className="mt-1"
                                        error={errors.professor_ids}
                                    />
                                </div>

                                <div className="flex items-center justify-end">
                                    <button type="submit" className="btn-primary">
                                        Update Module
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
