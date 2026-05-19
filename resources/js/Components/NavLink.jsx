import { Link } from '@inertiajs/react';

export default function NavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            className={
                'flex items-center rounded-lg px-4 py-2 text-sm transition duration-150 focus:outline-none ' +
                (active
                    ? 'bg-primary-50 font-semibold text-primary-700'
                    : 'font-medium text-slate-600 hover:bg-surface-100 hover:text-slate-900') +
                ' ' +
                className
            }
        >
            {children}
        </Link>
    );
}
