export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'h-4 w-4 rounded border-surface-300 text-primary-600 shadow-xs transition focus:ring-2 focus:ring-primary-200 focus:ring-offset-0 cursor-pointer ' +
                className
            }
        />
    );
}
