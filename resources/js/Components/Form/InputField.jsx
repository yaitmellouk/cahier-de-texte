import React from 'react';

export default function InputField({
    label,
    name,
    type = 'text',
    value,
    onChange,
    error,
    required = false,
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
            <input
                type={type}
                name={name}
                id={name}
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
