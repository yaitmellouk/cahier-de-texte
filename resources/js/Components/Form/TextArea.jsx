import React from 'react';

export default function TextArea({
    label,
    name,
    value,
    onChange,
    error,
    required = false,
    rows = 4,
    className = '',
}) {
    return (
        <div className={`mb-4 ${className}`}>
            <label
                htmlFor={name}
                className="block text-sm font-medium text-slate-700 mb-1"
            >
                {label}
                {required && <span className="text-danger-500">*</span>}
            </label>
            <textarea
                name={name}
                id={name}
                rows={rows}
                value={value}
                onChange={onChange}
                required={required}
                className={`field mt-1 block w-full ${error ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20' : ''}`}
            />
            {error && (
                <p className="mt-1 text-sm text-danger-500">
                    {error}
                </p>
            )}
        </div>
    );
}
