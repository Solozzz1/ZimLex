'use client';

import Image from 'next/image';

interface EmptyStateProps {
    icon?: React.ReactNode;
    title: string;
    description?: string;
    action?: {
        label: string;
        onClick: () => void;
    };
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
    const defaultIcon = (
        <svg className="mx-auto h-12 w-12 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7h18M3 12h12M3 17h8" />
        </svg>
    );

    return (
        <div className="text-center py-12">
            <div className="relative w-64 h-40 mx-auto mb-6 rounded-xl overflow-hidden border border-slate-200">
                <Image
                    src="/image03.jpg"
                    alt="No results found"
                    fill
                    className="object-cover opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-white/80 to-transparent" />
                <div className="absolute inset-0 flex items-center justify-center">
                    {icon || defaultIcon}
                </div>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
                {title}
            </h3>
            {description && (
                <p className="text-gray-600 mb-4 max-w-md mx-auto">
                    {description}
                </p>
            )}
            {action && (
                <button
                    onClick={action.onClick}
                    className="inline-block px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-sm hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
                >
                    {action.label}
                </button>
            )}
        </div>
    );
}
