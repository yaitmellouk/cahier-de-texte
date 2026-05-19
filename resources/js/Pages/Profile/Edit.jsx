import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
    return (
        <AuthenticatedLayout
            header={
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                        👤 Mon Profil
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">Gérez vos informations personnelles et paramètres de sécurité</p>
                </div>
            }
        >
            <Head title="Profil" />

            <div className="space-y-6">
                <div className="bg-white rounded-2xl shadow-card p-6 sm:p-8 border border-gray-100">
                    <UpdateProfileInformationForm
                        mustVerifyEmail={mustVerifyEmail}
                        status={status}
                        className="max-w-xl"
                    />
                </div>

                <div className="bg-white rounded-2xl shadow-card p-6 sm:p-8 border border-gray-100">
                    <UpdatePasswordForm className="max-w-xl" />
                </div>

                <div className="bg-white rounded-2xl shadow-card p-6 sm:p-8 border border-red-100 bg-red-50/20">
                    <DeleteUserForm className="max-w-xl" />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
