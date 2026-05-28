import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({ password: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.confirm'), { onFinish: () => reset('password') });
    };

    return (
        <GuestLayout>
            <Head title="Confirmer le mot de passe" />

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Confirmation requise</h1>
                <p className="mt-2 text-sm text-slate-500">
                    Veuillez confirmer votre mot de passe avant de continuer.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <InputLabel htmlFor="password" value="Mot de passe" />
                    <PasswordInput id="password" name="password" value={data.password} className="mt-1.5" isFocused={true} onChange={(e) => setData('password', e.target.value)} />
                    <InputError message={errors.password} className="mt-1.5" />
                </div>

                <button type="submit" disabled={processing} className="btn-primary w-full h-11">
                    {processing ? 'Vérification...' : 'Confirmer'}
                </button>
            </form>
        </GuestLayout>
    );
}
