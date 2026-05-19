import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import DangerButton from '@/Components/DangerButton';
import SecondaryButton from '@/Components/SecondaryButton';

export default function DataTable({ columns, data, actions = true, onDelete, routeName }) {
    const [itemToDelete, setItemToDelete] = useState(null);
    const [sortConfig, setSortConfig] = useState(null);

    const sortedData = React.useMemo(() => {
        if (!sortConfig) return data;

        return [...data].sort((a, b) => {
            const accessor = columns[sortConfig.index].accessor;
            const aVal = typeof accessor === 'function' ? accessor(a) : a[accessor];
            const bVal = typeof accessor === 'function' ? accessor(b) : b[accessor];
            const aStr = aVal?.props?.children || aVal || '';
            const bStr = bVal?.props?.children || bVal || '';

            if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1;
            if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1;
            return 0;
        });
    }, [data, sortConfig, columns]);

    const requestSort = (index) => {
        setSortConfig((current) => ({
            index,
            direction: current?.index === index && current.direction === 'asc' ? 'desc' : 'asc',
        }));
    };

    const confirmDelete = () => {
        if (itemToDelete && onDelete) onDelete(itemToDelete.id);
        setItemToDelete(null);
    };

    return (
        <>
            <div className="table-container">
                <table className="min-w-full divide-y divide-surface-200">
                    <thead className="bg-surface-50">
                        <tr>
                            {columns.map((column, index) => (
                                <th
                                    key={index}
                                    scope="col"
                                    onClick={() => requestSort(index)}
                                    className={[
                                        'px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 cursor-pointer select-none transition hover:bg-surface-100',
                                        index === 0 ? 'sticky left-0 z-20 bg-surface-50' : '',
                                        column.hiddenOnMobile ? 'hidden sm:table-cell' : '',
                                    ].join(' ')}
                                >
                                    <div className="flex items-center gap-2">
                                        {column.header}
                                        <SortIcon active={sortConfig?.index === index} direction={sortConfig?.direction} />
                                    </div>
                                </th>
                            ))}
                            {actions && (
                                <th scope="col" className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-surface-200 bg-white">
                        {sortedData.length > 0 ? (
                            sortedData.map((item, rowIndex) => (
                                <tr key={rowIndex} className="group transition hover:bg-surface-50">
                                    {columns.map((column, colIndex) => (
                                        <td
                                            key={colIndex}
                                            className={[
                                                'px-5 py-4 whitespace-nowrap text-sm text-slate-700',
                                                colIndex === 0 ? 'sticky left-0 z-10 bg-white font-semibold group-hover:bg-surface-50' : '',
                                                column.hiddenOnMobile ? 'hidden sm:table-cell' : '',
                                            ].join(' ')}
                                        >
                                            {column.accessor(item)}
                                        </td>
                                    ))}
                                    {actions && (
                                        <td className="px-5 py-4 whitespace-nowrap text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <Link href={routeName ? route(`${routeName}.show`, item.id) : `${window.location.pathname}/${item.id}`} className="btn-secondary btn-sm">
                                                    Voir
                                                </Link>
                                                <Link href={routeName ? route(`${routeName}.edit`, item.id) : `${window.location.pathname}/${item.id}/edit`} className="btn-secondary btn-sm">
                                                    Modifier
                                                </Link>
                                                {onDelete && (
                                                    <button type="button" onClick={() => setItemToDelete(item)} className="btn-danger btn-sm">
                                                        Supprimer
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={columns.length + (actions ? 1 : 0)} className="px-6 py-16 text-center">
                                    <div className="mx-auto flex max-w-sm flex-col items-center">
                                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-surface-100 text-slate-400">
                                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.6" d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v11a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 17.5v-11ZM8 9h8M8 13h5" />
                                            </svg>
                                        </div>
                                        <p className="font-semibold text-slate-900">Aucune donnée trouvée</p>
                                        <p className="mt-1 text-sm text-slate-500">Les nouveaux enregistrements apparaîtront ici.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Modal show={!!itemToDelete} onClose={() => setItemToDelete(null)} maxWidth="sm">
                <div className="p-6">
                    <h2 className="text-lg font-semibold text-slate-900">Confirmer la suppression</h2>
                    <p className="mt-3 text-sm text-slate-500">
                        Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible.
                    </p>
                    <div className="mt-6 flex justify-end gap-3">
                        <SecondaryButton onClick={() => setItemToDelete(null)}>Annuler</SecondaryButton>
                        <DangerButton onClick={confirmDelete}>Supprimer</DangerButton>
                    </div>
                </div>
            </Modal>
        </>
    );
}

function SortIcon({ active, direction }) {
    return (
        <span className={active ? 'text-primary-600' : 'text-slate-300'}>
            {direction === 'desc' ? (
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m7 10 5 5 5-5" />
                </svg>
            ) : (
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m7 14 5-5 5 5" />
                </svg>
            )}
        </span>
    );
}
