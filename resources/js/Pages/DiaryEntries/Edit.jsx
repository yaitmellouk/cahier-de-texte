import React, { useState, useEffect } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import SelectField from '@/Components/Form/SelectField';
import TextArea from '@/Components/Form/TextArea';
import InputField from '@/Components/Form/InputField';

export default function Edit({ auth, diaryEntry, modules, groups: initialGroups }) {
    const [values, setValues] = useState({
        module_id: diaryEntry?.module_id || '',
        group_id: diaryEntry?.group_id || '',
        session_date: diaryEntry?.session_date || '',
        start_time: diaryEntry?.start_time || '',
        end_time: diaryEntry?.end_time || '',
        content: diaryEntry?.content || '',
    });

    const [groups, setGroups] = useState(initialGroups || []);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (values.module_id) {
            const selectedModule = modules.find(m => m.id === parseInt(values.module_id));
            if (selectedModule) {
                const moduleGroups = initialGroups.filter(g =>
                    g.field_id === selectedModule.field_id &&
                    g.level_id === selectedModule.level_id
                );
                setGroups(moduleGroups);
            }
        } else {
            setGroups([]);
        }
    }, [values.module_id]);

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
        router.put(`/diary-entries/${diaryEntry.id}`, values, {
            onError: (errors) => setErrors(errors),
        });
    };

    const moduleOptions = modules.map(module => ({
        value: module.id,
        label: `${module.name} - ${module.field.name} (${module.level.name})`
    }));

    const groupOptions = groups.map(group => ({
        value: group.id,
        label: group.name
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
                    <h1 className="text-xl font-bold text-slate-900">Edit Diary Entry</h1>
                </div>
            }
        >
            <Head title="Edit Diary Entry" />

            <div className="max-w-2xl">
                <form onSubmit={handleSubmit} className="card p-6 space-y-5">
                    <SelectField
                        label="Module"
                        name="module_id"
                        value={values.module_id}
                        onChange={handleChange}
                        options={moduleOptions}
                        error={errors.module_id}
                        required
                    />

                    <SelectField
                        label="Group"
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
                            name="session_date"
                            type="date"
                            value={values.session_date}
                            onChange={handleChange}
                            error={errors.session_date}
                            required
                        />

                        <InputField
                            label="Start Time"
                            name="start_time"
                            type="time"
                            value={values.start_time}
                            onChange={handleChange}
                            error={errors.start_time}
                            required
                        />

                        <InputField
                            label="End Time"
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
                        name="content"
                        value={values.content}
                        onChange={handleChange}
                        error={errors.content}
                        required
                        rows={8}
                    />

                    <div className="flex items-center gap-3 pt-2">
                        <button type="submit" className="btn-primary">
                            Update Entry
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
