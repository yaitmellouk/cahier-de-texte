import React from 'react';

export default function SelectField({
    label,
    name,
    value,
    onChange,
    options,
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
            <select
                name={name}
                id={name}
                value={value}
                onChange={onChange}
                required={required}
                className={`field mt-1 block w-full ${error ? 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20' : ''}`}
            >
                <option value="">Sélectionner {label}</option>
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {error && (
                <p className="mt-1 text-sm text-danger-500">
                    {error}
                </p>
            )}
        </div>
    );
}
