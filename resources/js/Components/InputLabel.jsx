export default function InputLabel({
    value,
    className = '',
    required = false,
    children,
    ...props
}) {
    return (
        <label
            {...props}
            htmlFor={props.htmlFor}
            className={
                `block text-sm font-medium text-slate-700 mb-1.5 ` +
                className
            }
        >
            {value ? value : children}
            {required && <span className="text-danger-500 ml-1" aria-hidden="true">*</span>}
        </label>
    );
}
