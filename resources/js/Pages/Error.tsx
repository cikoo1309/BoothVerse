import { Head, Link, usePage } from '@inertiajs/react';

type Props = { status?: number };

const MESSAGES: Record<number, { title: string; body: string }> = {
    403: { title: 'Access denied', body: 'You do not have permission to view this page.' },
    404: { title: 'Not found', body: 'The page or design you are looking for does not exist or is no longer public.' },
    419: { title: 'Session expired', body: 'Your session expired. Refresh the page and try again.' },
    429: { title: 'Too many requests', body: 'You are going a little too fast. Wait a moment and try again.' },
    500: { title: 'Something went wrong', body: 'An unexpected error occurred. Please try again in a moment.' },
    503: { title: 'Temporarily unavailable', body: 'The service is under maintenance. Please check back soon.' },
};

export default function Error({ status = 500 }: Props) {
    const page = usePage();
    const user = (page.props as { auth?: { user?: { name?: string } | null } }).auth?.user;
    const info = MESSAGES[status] ?? MESSAGES[500];

    return (
        <>
            <Head title={`${status} · ${info.title}`} />
            <div className="flex min-h-screen items-center justify-center bg-[#F4F2EC] px-6 text-[#252525]">
                <div className="w-full max-w-md rounded-2xl border bg-white p-8 text-center shadow-sm">
                    <div className="text-5xl font-semibold tracking-tight">{status}</div>
                    <h1 className="mt-3 text-xl font-semibold">{info.title}</h1>
                    <p className="mt-2 text-sm text-gray-600">{info.body}</p>
                    <div className="mt-6 flex flex-wrap justify-center gap-2">
                        <Link href={route('designs.index')} className="rounded bg-black px-4 py-2 text-sm font-medium text-white">
                            Explore designs
                        </Link>
                        {user ? (
                            <Link href={route('dashboard')} className="rounded border px-4 py-2 text-sm">
                                Dashboard
                            </Link>
                        ) : (
                            <Link href={route('login')} className="rounded border px-4 py-2 text-sm">
                                Sign in
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
