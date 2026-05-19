import { Link } from '@inertiajs/react';

export default function ResponsiveNavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            className={`flex w-full items-start border-l-4 py-3 pe-4 ps-3 ${active
                    ? 'border-primary-600 bg-primary-50 text-primary-700 focus:border-primary-700 focus:bg-primary-100'
                    : 'border-transparent text-slate-600 hover:border-surface-300 hover:bg-surface-50 hover:text-slate-900 focus:border-surface-300 focus:bg-surface-50'
                } text-sm font-semibold transition duration-150 ease-in-out focus:outline-none ${className}`}
        >
            {children}
        </Link>
    );
}
