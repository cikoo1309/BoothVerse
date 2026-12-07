import { Link } from '@inertiajs/react';

type PaginationLink = { url: string | null; label: string; active: boolean };
type Paginator = {
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    links: PaginationLink[];
};

export default function Pagination({ paginator }: { paginator?: Paginator | null }) {
    if (!paginator || paginator.last_page <= 1) {
        return null;
    }

    const numberLinks = paginator.links.filter((link) => /^\d+$/.test(link.label));

    return (
        <nav aria-label="Pagination" className="mt-8 flex flex-wrap items-center justify-center gap-2 text-sm">
            {paginator.prev_page_url ? (
                <Link href={paginator.prev_page_url} preserveScroll className="rounded border bg-white px-3 py-1.5 hover:border-gray-400">
                    Previous
                </Link>
            ) : (
                <span aria-disabled="true" className="rounded border bg-gray-100 px-3 py-1.5 text-gray-400">Previous</span>
            )}

            {numberLinks.map((link) => (
                <Link
                    key={link.label}
                    href={link.url as string}
                    preserveScroll
                    aria-current={link.active ? 'page' : undefined}
                    className={`rounded border px-3 py-1.5 ${link.active ? 'border-black bg-black text-white' : 'bg-white hover:border-gray-400'}`}
                >
                    {link.label}
                </Link>
            ))}

            {paginator.next_page_url ? (
                <Link href={paginator.next_page_url} preserveScroll className="rounded border bg-white px-3 py-1.5 hover:border-gray-400">
                    Next
                </Link>
            ) : (
                <span aria-disabled="true" className="rounded border bg-gray-100 px-3 py-1.5 text-gray-400">Next</span>
            )}
        </nav>
    );
}
