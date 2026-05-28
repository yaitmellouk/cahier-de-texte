import { useEffect, useRef } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import GuestLayout from '@/Layouts/GuestLayout';
import PasswordInput from '@/Components/PasswordInput';

export default function Login({ status, canResetPassword }) {
    const emailRef = useRef(null);

    useEffect(() => {
        emailRef.current?.focus();
    }, []);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    };

    return (
        <GuestLayout>
            <Head title="Connexion" />

            <div className="mb-8">
                <h1 className="text-2xl font-bold text-slate-900">
                    Connexion
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                    Accédez à vos devoirs, leçons, annonces et messages.
                </p>
            </div>

            {status && (
                <div className="mb-6 rounded-lg border border-success-500/20 bg-success-50 px-4 py-3 text-sm font-medium text-success-700">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Adresse e-mail
                    </label>
                    <input
                        ref={emailRef}
                        id="email"
                        type="email"
                        name="email"
                        autoComplete="username"
                        required
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className="field"
                        placeholder="nom@ecole.ma"
                    />
                    {errors.email && <p className="mt-1.5 text-xs font-medium text-danger-600">{errors.email}</p>}
                </div>

                <div>
                    <div className="mb-1.5 flex items-baseline justify-between gap-4">
                        <label htmlFor="password" className="text-sm font-medium text-slate-700">
                            Mot de passe
                        </label>
                        {canResetPassword && (
                            <Link href={route('password.request')} className="text-xs font-semibold text-primary-600 hover:text-primary-700">
                                Mot de passe oublié ?
                            </Link>
                        )}
                    </div>
                    <PasswordInput
                        id="password"
                        name="password"
                        autoComplete="current-password"
                        required
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className="field"
                        placeholder="Votre mot de passe"
                    />
                    {errors.password && <p className="mt-1.5 text-xs font-medium text-danger-600">{errors.password}</p>}
                </div>

                <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm text-slate-600">
                    <input
                        type="checkbox"
                        checked={data.remember}
                        onChange={(e) => setData('remember', e.target.checked)}
                        className="h-4 w-4 rounded border-surface-300 text-primary-600 shadow-xs focus:ring-primary-200"
                    />
                    Se souvenir de moi
                </label>

                <button type="submit" disabled={processing} className="btn-primary w-full h-11">
                    {processing ? 'Connexion...' : 'Se connecter'}
                </button>
            </form>

            <p className="mt-8 border-t border-surface-200 pt-5 text-sm text-slate-500">
                Les comptes sont créés par l'administrateur de votre établissement.
            </p>
        </GuestLayout>
    );
}
