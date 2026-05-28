import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import PasswordInput from '@/Components/PasswordInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token: token,
        email: email,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.store'), { onFinish: () => reset('password', 'password_confirmation') });
    };

    return (
        <GuestLayout>
            <Head title="Réinitialiser le mot de passe" />

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Nouveau mot de passe</h1>
                <p className="mt-2 text-sm text-slate-500">Choisissez un nouveau mot de passe pour votre compte.</p>
            </div>

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <InputLabel htmlFor="email" value="E-mail" />
                    <TextInput id="email" type="email" name="email" value={data.email} className="mt-1.5 block w-full" autoComplete="username" onChange={(e) => setData('email', e.target.value)} />
                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="password" value="Nouveau mot de passe" />
                    <PasswordInput id="password" name="password" value={data.password} className="mt-1.5" autoComplete="new-password" isFocused={true} onChange={(e) => setData('password', e.target.value)} />
                    <InputError message={errors.password} className="mt-1.5" />
                </div>

                <div>
                    <InputLabel htmlFor="password_confirmation" value="Confirmer le mot de passe" />
                    <PasswordInput id="password_confirmation" name="password_confirmation" value={data.password_confirmation} className="mt-1.5" autoComplete="new-password" onChange={(e) => setData('password_confirmation', e.target.value)} />
                    <InputError message={errors.password_confirmation} className="mt-1.5" />
                </div>

                <button type="submit" disabled={processing} className="btn-primary w-full h-11">
                    {processing ? 'Réinitialisation...' : 'Réinitialiser le mot de passe'}
                </button>
            </form>
        </GuestLayout>
    );
}
