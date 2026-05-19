import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const calculateStrength = (pwd) => {
        let score = 0;
        if (!pwd) return score;
        if (pwd.length >= 8) score += 1;
        if (/[A-Z]/.test(pwd)) score += 1;
        if (/[0-9]/.test(pwd)) score += 1;
        if (/[^a-zA-Z0-9]/.test(pwd)) score += 1;
        return score;
    };

    const strength = calculateStrength(data.password);
    const strengthColors = ['bg-surface-200', 'bg-danger-500', 'bg-warning-500', 'bg-amber-400', 'bg-success-500'];

    const submit = (e) => {
        e.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Inscription" />

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Créer un compte</h1>
                <p className="text-sm text-slate-500 mt-2">Rejoignez la plateforme Cahier Numérique</p>
            </div>

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <InputLabel htmlFor="name" value="Nom complet" />
                    <TextInput
                        id="name"
                        name="name"
                        value={data.name}
                        className="mt-1.5 block w-full"
                        autoComplete="name"
                        isFocused={true}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                    />
                    <InputError message={errors.name} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="email" value="Adresse e-mail" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1.5 block w-full"
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />
                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="password" value="Mot de passe" />
                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1.5 block w-full"
                        autoComplete="new-password"
                        onChange={(e) => setData('password', e.target.value)}
                        required
                    />
                    {data.password && (
                        <div className="mt-2 flex gap-1.5 h-1.5 w-full">
                            {[1, 2, 3, 4].map((level) => (
                                <div
                                    key={level}
                                    className={`flex-1 rounded-full transition-colors ${strength >= level ? strengthColors[strength] : 'bg-surface-200'}`}
                                />
                            ))}
                        </div>
                    )}
                    <InputError message={errors.password} className="mt-1.5" />
                </div>

                <div className="relative">
                    <InputLabel htmlFor="password_confirmation" value="Confirmer le mot de passe" />
                    <div className="relative mt-1.5">
                        <TextInput
                            id="password_confirmation"
                            type="password"
                            name="password_confirmation"
                            value={data.password_confirmation}
                            className="block w-full pr-10"
                            autoComplete="new-password"
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            required
                        />
                        {data.password_confirmation && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center">
                                {data.password === data.password_confirmation ? (
                                    <svg className="w-5 h-5 text-success-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                ) : (
                                    <svg className="w-5 h-5 text-danger-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                )}
                            </div>
                        )}
                    </div>
                    <InputError message={errors.password_confirmation} className="mt-1.5" />
                </div>

                <button type="submit" className="btn-primary w-full h-11 mt-2" disabled={processing}>
                    {processing ? 'Création...' : "S'inscrire"}
                </button>

                <div className="text-center text-sm text-slate-500">
                    Déjà inscrit ?{' '}
                    <Link href={route('login')} className="font-semibold text-primary-600 hover:text-primary-700 transition-colors">
                        Se connecter
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
