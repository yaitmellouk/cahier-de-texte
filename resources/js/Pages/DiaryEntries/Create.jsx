import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import SelectField from '@/Components/Form/SelectField';
import TextArea from '@/Components/Form/TextArea';
import InputField from '@/Components/Form/InputField';

export default function Create({ auth, modules, groups }) {
    const [values, setValues] = useState({
        module_id: '',
        group_id: '',
        session_date: new Date().toISOString().split('T')[0],
        start_time: '',
        end_time: '',
        content: '',
    });

    const [errors, setErrors] = useState({});
    const [filteredGroups, setFilteredGroups] = useState([]);

    useEffect(() => {
        if (values.module_id) {
            const selectedModule = modules.find(m => m.id === parseInt(values.module_id));
            const moduleGroups = groups.filter(g =>
                g.field_id === selectedModule.field_id &&
                g.level_id === selectedModule.level_id
            );
            setFilteredGroups(moduleGroups);
            setValues(v => ({ ...v, group_id: '' }));
        } else {
            setFilteredGroups([]);
        }
    }, [values.module_id, modules, groups]);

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
        router.post(route('diary-entries.store'), values, {
            onError: (errors) => setErrors(errors),
            preserveScroll: true,
        });
    };

    const moduleOptions = modules.map(module => ({
        value: module.id,
        label: `${module.name} - ${module.field.name} (${module.level.name})`
    }));

    const groupOptions = filteredGroups.map(group => ({
        value: group.id,
        label: `${group.name} - ${group.field.name} (${group.level.name})`
    }));

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <Link href={route('diary-entries.index')} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Create Diary Entry</h1>
                </div>
            }
        >
            <Head title="Create Diary Entry" />

            <div className="max-w-2xl">
                <form onSubmit={handleSubmit} className="card p-6 space-y-5">
                    <SelectField
                        label="Module"
                        id="module_id"
                        name="module_id"
                        value={values.module_id}
                        onChange={handleChange}
                        options={moduleOptions}
                        error={errors.module_id}
                        required
                    />

                    <SelectField
                        label="Group"
                        id="group_id"
                        name="group_id"
                        value={values.group_id}
                        onChange={handleChange}
                        options={groupOptions}
                        error={errors.group_id}
                        required
                        disabled={!values.module_id}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <InputField
                            label="Session Date"
                            id="session_date"
                            name="session_date"
                            type="date"
                            value={values.session_date}
                            onChange={handleChange}
                            error={errors.session_date}
                            required
                        />

                        <InputField
                            label="Start Time"
                            id="start_time"
                            name="start_time"
                            type="time"
                            value={values.start_time}
                            onChange={handleChange}
                            error={errors.start_time}
                            required
                        />

                        <InputField
                            label="End Time"
                            id="end_time"
                            name="end_time"
                            type="time"
                            value={values.end_time}
                            onChange={handleChange}
                            error={errors.end_time}
                            required
                        />
                    </div>

                    <TextArea
                        label="Content"
                        id="content"
                        name="content"
                        value={values.content}
                        onChange={handleChange}
                        error={errors.content}
                        required
                        rows={8}
                    />

                    <div className="flex items-center gap-3 pt-2">
                        <button type="submit" className="btn-primary">
                            Create Entry
                        </button>
                        <Link href={route('diary-entries.index')} className="btn-secondary">
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </AuthenticatedLayout>
    );
}
