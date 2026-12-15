import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({
    mustVerifyEmail,
    status,
    section = 'profile',
}: PageProps<{ mustVerifyEmail: boolean; status?: string; section?: 'account' | 'profile' | 'security' }>) {
    const title = section === 'security' ? 'Security Settings' : section === 'account' ? 'Account Settings' : 'Profile Settings';
    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold leading-tight text-gray-800">{title}</h2>}
        >
            <Head title={title} />
            <div className="py-12">
                <div className="mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                        <div className="flex flex-wrap gap-2 text-sm">
                            <Link href={route('settings.profile')} className={`px-3 py-1.5 rounded border ${section==='profile' ? 'bg-black text-white' : ''}`}>Profile</Link>
                            <Link href={route('settings.account')} className={`px-3 py-1.5 rounded border ${section==='account' ? 'bg-black text-white' : ''}`}>Account</Link>
                            <Link href={route('settings.security')} className={`px-3 py-1.5 rounded border ${section==='security' ? 'bg-black text-white' : ''}`}>Security</Link>
                        </div>
                    </div>

                    {(section === 'profile' || section === 'account') && (
                        <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                            <UpdateProfileInformationForm mustVerifyEmail={mustVerifyEmail} status={status} className="max-w-xl" />
                        </div>
                    )}

                    {(section === 'account' || section === 'security') && (
                        <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                            <UpdatePasswordForm className="max-w-xl" />
                        </div>
                    )}

                    {section === 'account' && (
                        <div className="bg-white p-4 shadow sm:rounded-lg sm:p-8">
                            <DeleteUserForm className="max-w-xl" />
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
