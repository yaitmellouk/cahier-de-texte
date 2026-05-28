import React, { useState, useRef } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import SelectInput from '@/Components/SelectInput';
import axios from 'axios';

function QuestionEditor({ question, index, onChange, onRemove }) {
    const updateField = (field, value) => {
        onChange({ ...question, [field]: value });
    };

    const updateOption = (optIndex, value) => {
        const opts = [...question.options];
        opts[optIndex] = value;
        onChange({ ...question, options: opts });
    };

    const addOption = () => {
        if (question.options.length >= 6) return;
        onChange({ ...question, options: [...question.options, ''] });
    };

    const removeOption = (optIndex) => {
        if (question.options.length <= 2) return;
        const opts = question.options.filter((_, i) => i !== optIndex);
        let correct = question.correct_option;
        if (optIndex === correct) correct = 0;
        else if (optIndex < correct) correct--;
        onChange({ ...question, options: opts, correct_option: correct });
    };

    return (
        <div className="card p-5 border-l-4 border-l-primary-500">
            <div className="flex items-start justify-between mb-4">
                <span className="text-sm font-bold text-primary-600">Question {index + 1}</span>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                        <input
                            type="number"
                            min="1"
                            max="10"
                            value={question.points}
                            onChange={e => updateField('points', parseInt(e.target.value) || 1)}
                            className="field w-14 text-center text-sm"
                        />
                        <span className="text-xs text-slate-400">pts</span>
                    </div>
                    <button type="button" onClick={onRemove} className="text-slate-400 hover:text-danger-500 transition">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                    </button>
                </div>
            </div>

            <textarea
                value={question.question}
                onChange={e => updateField('question', e.target.value)}
                placeholder="Posez votre question..."
                className="field-textarea w-full mb-4"
                rows={2}
            />

            <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-500 uppercase">Options (cliquez le cercle pour marquer la bonne réponse)</p>
                {question.options.map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => updateField('correct_option', optIdx)}
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                                question.correct_option === optIdx
                                    ? 'border-success-500 bg-success-500'
                                    : 'border-slate-300 hover:border-success-400'
                            }`}
                        >
                            {question.correct_option === optIdx && (
                                <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                </svg>
                            )}
                        </button>
                        <input
                            type="text"
                            value={opt}
                            onChange={e => updateOption(optIdx, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + optIdx)}`}
                            className={`field flex-1 text-sm ${question.correct_option === optIdx ? 'border-success-300 bg-success-50' : ''}`}
                        />
                        {question.options.length > 2 && (
                            <button type="button" onClick={() => removeOption(optIdx)} className="text-slate-400 hover:text-danger-500">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        )}
                    </div>
                ))}
                {question.options.length < 6 && (
                    <button type="button" onClick={addOption} className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1 mt-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                        </svg>
                        Ajouter une option
                    </button>
                )}
            </div>
        </div>
    );
}

const emptyQuestion = () => ({
    question: '',
    options: ['', '', '', ''],
    correct_option: 0,
    points: 1,
});

export default function QuizCreate({ auth, modules, groups }) {
    const [data, setData] = useState({
        title: '',
        description: '',
        module_id: '',
        group_id: '',
        duration_minutes: 15,
        is_published: false,
        available_from: '',
        available_until: '',
        questions: [emptyQuestion()],
    });
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState({});
    const [pdfParsing, setPdfParsing] = useState(false);
    const [pdfMessage, setPdfMessage] = useState(null);
    const pdfInputRef = useRef(null);

    const handlePdfImport = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setPdfParsing(true);
        setPdfMessage(null);

        const formData = new FormData();
        formData.append('pdf', file);

        try {
            const response = await axios.post(route('quizzes.parse-pdf'), formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const { questions, error } = response.data;

            if (error) {
                setPdfMessage({ type: 'error', text: error });
            } else if (questions.length === 0) {
                setPdfMessage({ type: 'error', text: 'Aucune question trouvée dans le PDF. Vérifiez le format (questions numérotées avec options a/b/c/d).' });
            } else {
                // Ensure each question has exactly 4 options minimum
                const normalizedQuestions = questions.map(q => ({
                    question: q.question,
                    options: q.options.length >= 2 ? q.options : [...q.options, ...Array(2 - q.options.length).fill('')],
                    correct_option: q.correct_option || 0,
                    points: q.points || 1,
                }));

                setData(prev => ({
                    ...prev,
                    questions: normalizedQuestions,
                }));
                setPdfMessage({ type: 'success', text: `${normalizedQuestions.length} questions importées avec succès ! N'oubliez pas de définir les bonnes réponses.` });
            }
        } catch (err) {
            setPdfMessage({ type: 'error', text: 'Erreur lors de l\'importation du PDF.' });
        } finally {
            setPdfParsing(false);
            if (pdfInputRef.current) pdfInputRef.current.value = '';
        }
    };

    const updateQuestion = (index, updated) => {
        const questions = [...data.questions];
        questions[index] = updated;
        setData({ ...data, questions });
    };

    const removeQuestion = (index) => {
        if (data.questions.length <= 1) return;
        setData({ ...data, questions: data.questions.filter((_, i) => i !== index) });
    };

    const addQuestion = () => {
        setData({ ...data, questions: [...data.questions, emptyQuestion()] });
    };

    const totalPoints = data.questions.reduce((s, q) => s + (q.points || 0), 0);

    const submit = (e) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        router.post(route('quizzes.store'), data, {
            onError: (errs) => setErrors(errs),
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center gap-2">
                    <Link href={route('quizzes.index')} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                        </svg>
                    </Link>
                    <h1 className="text-xl font-bold text-slate-900">Nouveau Quiz</h1>
                </div>
            }
        >
            <Head title="Nouveau Quiz" />

            <form onSubmit={submit} className="max-w-3xl space-y-6">
                {/* Quiz settings card */}
                <div className="card p-6 space-y-5">
                    <div>
                        <InputLabel htmlFor="title" value="Titre du quiz *" />
                        <TextInput id="title" value={data.title} onChange={e => setData({ ...data, title: e.target.value })}
                            className="mt-1 block w-full" required />
                        <InputError message={errors.title} className="mt-1" />
                    </div>

                    <div>
                        <InputLabel htmlFor="description" value="Description (optionnel)" />
                        <textarea
                            id="description"
                            value={data.description}
                            onChange={e => setData({ ...data, description: e.target.value })}
                            rows={2}
                            className="field-textarea mt-1"
                            placeholder="Instructions pour les étudiants..."
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel value="Module *" />
                            <SelectInput
                                options={modules.map(m => ({ value: m.id, label: m.name }))}
                                value={data.module_id}
                                onChange={(val) => setData({ ...data, module_id: val, group_id: '' })}
                                placeholder="Sélectionner un module"
                                className="mt-1"
                                error={errors.module_id}
                            />
                        </div>
                        <div>
                            <InputLabel value="Groupe *" />
                            <SelectInput
                                options={(() => {
                                    const selectedModule = modules.find(m => String(m.id) === String(data.module_id));
                                    if (!selectedModule) return groups.map(g => ({ value: g.id, label: g.name }));
                                    return groups
                                        .filter(g => g.field_id === selectedModule.field_id && g.level_id === selectedModule.level_id)
                                        .map(g => ({ value: g.id, label: g.name }));
                                })()}
                                value={data.group_id}
                                onChange={(val) => setData({ ...data, group_id: val })}
                                placeholder={data.module_id ? "Sélectionner un groupe" : "Choisissez d'abord un module"}
                                className="mt-1"
                                error={errors.group_id}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="duration" value="Durée (minutes) *" />
                            <div className="flex items-center gap-2 mt-1">
                                <TextInput
                                    id="duration"
                                    type="number"
                                    min="1"
                                    max="180"
                                    value={data.duration_minutes}
                                    onChange={e => setData({ ...data, duration_minutes: parseInt(e.target.value) || 15 })}
                                    className="w-24"
                                />
                                <span className="text-sm text-slate-500">minutes</span>
                            </div>
                            <InputError message={errors.duration_minutes} className="mt-1" />
                        </div>
                        <div className="flex items-end">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={data.is_published}
                                    onChange={e => setData({ ...data, is_published: e.target.checked })}
                                    className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                                />
                                <span className="text-sm font-medium text-slate-700">Publier immédiatement</span>
                            </label>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <InputLabel htmlFor="available_from" value="Disponible à partir de" />
                            <TextInput
                                id="available_from"
                                type="datetime-local"
                                value={data.available_from}
                                onChange={e => setData({ ...data, available_from: e.target.value })}
                                className="mt-1 block w-full"
                            />
                            <InputError message={errors.available_from} className="mt-1" />
                        </div>
                        <div>
                            <InputLabel htmlFor="available_until" value="Disponible jusqu'à" />
                            <TextInput
                                id="available_until"
                                type="datetime-local"
                                value={data.available_until}
                                onChange={e => setData({ ...data, available_until: e.target.value })}
                                className="mt-1 block w-full"
                            />
                            <InputError message={errors.available_until} className="mt-1" />
                        </div>
                    </div>
                </div>

                {/* PDF Import */}
                <div className="card p-5 border-2 border-dashed border-primary-200 bg-primary-50/30">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center">
                                <svg className="w-5 h-5 text-primary-600" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zm-1 2l5 5h-5V4zM6 20V4h6v6h6v10H6z" />
                                    <text x="7" y="17" fontSize="6" fontWeight="bold">PDF</text>
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-slate-800">Importer depuis un PDF</p>
                                <p className="text-xs text-slate-500">Importez automatiquement les questions QCM depuis un fichier PDF</p>
                            </div>
                        </div>
                        <div>
                            <input
                                ref={pdfInputRef}
                                type="file"
                                accept=".pdf"
                                onChange={handlePdfImport}
                                className="hidden"
                                id="pdf-import"
                            />
                            <label
                                htmlFor="pdf-import"
                                className={`btn-primary text-sm cursor-pointer inline-flex items-center gap-2 ${pdfParsing ? 'opacity-50 pointer-events-none' : ''}`}
                            >
                                {pdfParsing ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Analyse...
                                    </>
                                ) : (
                                    <>
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                                        </svg>
                                        Choisir un PDF
                                    </>
                                )}
                            </label>
                        </div>
                    </div>

                    {pdfMessage && (
                        <div className={`mt-3 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 ${
                            pdfMessage.type === 'success'
                                ? 'bg-success-50 text-success-700 border border-success-200'
                                : 'bg-danger-50 text-danger-700 border border-danger-200'
                        }`}>
                            {pdfMessage.type === 'success' ? (
                                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            ) : (
                                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            )}
                            {pdfMessage.text}
                        </div>
                    )}
                </div>

                {/* Questions */}
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                        Questions ({data.questions.length}) — Total: {totalPoints} pts
                    </h3>
                </div>

                {errors.questions && <p className="text-sm text-danger-600">{errors.questions}</p>}

                <div className="space-y-4">
                    {data.questions.map((q, i) => (
                        <QuestionEditor
                            key={i}
                            question={q}
                            index={i}
                            onChange={(updated) => updateQuestion(i, updated)}
                            onRemove={() => removeQuestion(i)}
                        />
                    ))}
                </div>

                <button
                    type="button"
                    onClick={addQuestion}
                    className="w-full py-3 border-2 border-dashed border-slate-300 rounded-xl text-sm font-medium text-slate-500 hover:border-primary-400 hover:text-primary-600 transition flex items-center justify-center gap-2"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                    Ajouter une question
                </button>

                {/* Submit */}
                <div className="flex items-center gap-3 pt-2">
                    <button type="submit" disabled={processing} className="btn-primary">
                        {processing ? 'Création...' : 'Créer le quiz'}
                    </button>
                    <Link href={route('quizzes.index')} className="btn-secondary">
                        Annuler
                    </Link>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
