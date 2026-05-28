import React from 'react';

export default function Skeleton({ className = '', variant = 'rectangular', ...props }) {
    const baseClass = "animate-pulse bg-surface-200 rounded-lg";

    let variantClass = '';
    if (variant === 'circular') variantClass = 'rounded-full';
    if (variant === 'text') variantClass = 'h-4 w-3/4 rounded';

    return (
        <div
            className={`${baseClass} ${variantClass} ${className}`}
            {...props}
        />
    );
}

export function SkeletonCard({ className = '' }) {
    return (
        <div className={`p-6 bg-white rounded-2xl border border-surface-100 shadow-card ${className}`}>
            <div className="flex items-center justify-between mb-4">
                <Skeleton variant="circular" className="h-10 w-10" />
                <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="h-8 w-24 mb-2" />
            <Skeleton className="h-3 w-1/3" />
        </div>
    );
}

export function SkeletonRow() {
    return (
        <div className="flex items-center py-4 px-6 border-b border-surface-100">
            <Skeleton className="h-4 w-1/4 mr-4" />
            <Skeleton className="h-4 w-1/3 mr-auto" />
            <Skeleton className="h-8 w-16 rounded-md mr-2" />
            <Skeleton className="h-8 w-16 rounded-md" />
        </div>
    );
}
