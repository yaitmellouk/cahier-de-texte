import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({ email: '' });

    const submit = (e) => {
        e.preventDefault();
        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Mot de passe oublié" />

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Mot de passe oublié</h1>
                <p className="mt-2 text-sm text-slate-500">
                    Entrez votre adresse e-mail et nous vous enverrons un lien de réinitialisation.
                </p>
            </div>

            {status && (
                <div className="mb-4 rounded-lg bg-success-50 border border-success-500/20 px-4 py-3 text-sm font-medium text-success-700">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="space-y-5">
                <div>
                    <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">Adresse e-mail</label>
                    <TextInput id="email" type="email" name="email" value={data.email} className="block w-full" isFocused={true} onChange={(e) => setData('email', e.target.value)} />
                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <button type="submit" disabled={processing} className="btn-primary w-full h-11">
                    {processing ? 'Envoi...' : 'Envoyer le lien'}
                </button>
            </form>
        </GuestLayout>
    );
}
