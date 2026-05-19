import { Link } from '@inertiajs/react';

export default function Pagination({ links, meta }) {
    if (!links || links.length <= 3) return null;

    const pageLinks = links.slice(1, -1);
    const activePage = pageLinks.find(l => l.active);
    const currentPage = activePage ? activePage.label : '1';
    const totalPages = pageLinks.length;

    return (
        <div className="flex items-center justify-between border-t border-surface-200 bg-white px-4 py-3 sm:px-6 rounded-b-xl">
            <div className="flex flex-1 justify-between sm:hidden">
                <Link
                    href={links[0].url || '#'}
                    className={`relative inline-flex items-center rounded-lg border border-surface-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-surface-50 ${!links[0].url ? 'opacity-50 pointer-events-none' : ''}`}
                >
                    Précédent
                </Link>
                <Link
                    href={links[links.length - 1].url || '#'}
                    className={`relative ml-3 inline-flex items-center rounded-lg border border-surface-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-surface-50 ${!links[links.length - 1].url ? 'opacity-50 pointer-events-none' : ''}`}
                >
                    Suivant
                </Link>
            </div>
            <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
                <div>
                    <p className="text-sm text-slate-500">
                        {meta?.from && meta?.to && meta?.total ? (
                            <>Affichage de <span className="font-medium text-slate-700">{meta.from}</span> à <span className="font-medium text-slate-700">{meta.to}</span> sur <span className="font-medium text-slate-700">{meta.total}</span> résultats</>
                        ) : (
                            <>Page <span className="font-medium text-slate-700">{currentPage}</span> sur <span className="font-medium text-slate-700">{totalPages}</span></>
                        )}
                    </p>
                </div>
                <div>
                    <nav className="isolate inline-flex -space-x-px rounded-lg shadow-xs" aria-label="Pagination">
                        {links.map((link, key) => (
                            <Link
                                key={key}
                                href={link.url || '#'}
                                className={`
                                    relative inline-flex items-center px-3.5 py-2 text-sm font-semibold
                                    ${link.active ? 'z-10 bg-primary-600 text-white' : 'text-slate-700 ring-1 ring-inset ring-surface-300 hover:bg-surface-50'}
                                    ${!link.url ? 'opacity-50 pointer-events-none' : ''}
                                    ${key === 0 ? 'rounded-l-lg' : ''}
                                    ${key === links.length - 1 ? 'rounded-r-lg' : ''}
                                `}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ))}
                    </nav>
                </div>
            </div>
        </div>
    );
}
