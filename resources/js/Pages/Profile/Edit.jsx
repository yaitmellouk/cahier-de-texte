import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';
import UpdateProfilePhotoForm from './Partials/UpdateProfilePhotoForm';

export default function Edit({ mustVerifyEmail, status }) {
    const { auth } = usePage().props;
    const showPhotoSection = auth.user.role === 'professor' || auth.user.role === 'student';

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h1 className="text-xl font-bold text-slate-900">Mon Profil</h1>
                    <p className="text-sm text-slate-500 mt-0.5">Gérez vos informations personnelles et paramètres de sécurité</p>
                </div>
            }
        >
            <Head title="Profil" />

            <div className="space-y-6">
                {showPhotoSection && (
                    <div className="card p-6 sm:p-8">
                        <UpdateProfilePhotoForm className="max-w-xl" />
                    </div>
                )}

                <div className="card p-6 sm:p-8">
                    <UpdateProfileInformationForm
                        mustVerifyEmail={mustVerifyEmail}
                        status={status}
                        className="max-w-xl"
                    />
                </div>

                <div className="card p-6 sm:p-8">
                    <UpdatePasswordForm className="max-w-xl" />
                </div>

                <div className="card p-6 sm:p-8 border-danger-100">
                    <DeleteUserForm className="max-w-xl" />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
