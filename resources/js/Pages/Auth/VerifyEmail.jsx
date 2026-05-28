import PrimaryButton from '@/Components/PrimaryButton';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();
        post(route('verification.send'));
    };

    return (
        <GuestLayout>
            <Head title="Vérification e-mail" />

            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-900">Vérifiez votre e-mail</h1>
                <p className="mt-2 text-sm text-slate-500">
                    Merci de votre inscription ! Veuillez vérifier votre adresse e-mail en cliquant sur le lien que nous venons de vous envoyer.
                </p>
            </div>

            {status === 'verification-link-sent' && (
                <div className="mb-4 rounded-lg bg-success-50 border border-success-500/20 px-4 py-3 text-sm font-medium text-success-700">
                    Un nouveau lien de vérification a été envoyé à votre adresse e-mail.
                </div>
            )}

            <form onSubmit={submit}>
                <div className="flex items-center justify-between gap-4">
                    <PrimaryButton disabled={processing}>
                        {processing ? 'Envoi...' : 'Renvoyer le lien'}
                    </PrimaryButton>

                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors"
                    >
                        Se déconnecter
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
