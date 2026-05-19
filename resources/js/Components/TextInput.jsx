import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

export default forwardRef(function TextInput(
    { type = 'text', className = '', isFocused = false, required = false, ...props },
    ref,
) {
    const localRef = useRef(null);
    const [touched, setTouched] = useState(false);
    const [localError, setLocalError] = useState('');

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    const handleBlur = (e) => {
        setTouched(true);
        if (required && !e.target.value.trim()) {
            setLocalError('Ce champ est obligatoire.');
        } else {
            setLocalError('');
        }
        if (props.onBlur) props.onBlur(e);
    };

    const handleChange = (e) => {
        if (touched && required && e.target.value.trim()) {
            setLocalError('');
        }
        if (props.onChange) props.onChange(e);
    };

    return (
        <>
            <input
                {...props}
                type={type}
                required={required}
                onBlur={handleBlur}
                onChange={handleChange}
                className={
                    'rounded-lg border border-surface-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs transition-colors placeholder:text-slate-400 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 focus:outline-none ' +
                    className
                }
                ref={localRef}
            />
            {localError && <p className="text-xs text-danger-600 mt-1 font-medium select-none">{localError}</p>}
        </>
    );
});
