import React, { useEffect } from 'react';
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from 'react-icons/fa';

export interface Toast {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    message: string;
    duration?: number;
}

interface ToastProps {
    toast: Toast;
    onClose: (id: string) => void;
}

export const ToastNotification: React.FC<ToastProps> = ({ toast, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(() => {
            onClose(toast.id);
        }, toast.duration || 5000);

        return () => clearTimeout(timer);
    }, [toast, onClose]);

    const getToastStyles = () => {
        switch (toast.type) {
            case 'success':
                return {
                    bg: 'bg-green-50 border-green-400',
                    icon: <FaCheckCircle className="h-5 w-5 text-green-400" />,
                    text: 'text-green-800'
                };
            case 'error':
                return {
                    bg: 'bg-red-50 border-red-400',
                    icon: <FaExclamationCircle className="h-5 w-5 text-red-400" />,
                    text: 'text-red-800'
                };
            case 'warning':
                return {
                    bg: 'bg-yellow-50 border-yellow-400',
                    icon: <FaExclamationCircle className="h-5 w-5 text-yellow-400" />,
                    text: 'text-yellow-800'
                };
            case 'info':
                return {
                    bg: 'bg-blue-50 border-blue-400',
                    icon: <FaInfoCircle className="h-5 w-5 text-blue-400" />,
                    text: 'text-blue-800'
                };
        }
    };

    const styles = getToastStyles();

    return (
        <div className={`rounded-md border p-4 ${styles.bg} shadow-lg`}>
            <div className="flex">
                <div className="flex-shrink-0">{styles.icon}</div>
                <div className="ml-3 flex-1">
                    <p className={`text-sm font-medium ${styles.text}`}>
                        {toast.message}
                    </p>
                </div>
                <div className="ml-auto pl-3">
                    <div className="-mx-1.5 -my-1.5">
                        <button
                            onClick={() => onClose(toast.id)}
                            className={`inline-flex rounded-md p-1.5 ${styles.text} hover:bg-opacity-20 focus:outline-none`}
                        >
                            <span className="sr-only">Dismiss</span>
                            <FaTimes className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

interface ToastContainerProps {
    toasts: Toast[];
    onClose: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onClose }) => {
    return (
        <div className="fixed top-4 right-4 z-50 space-y-4 max-w-md w-full">
            {toasts.map((toast) => (
                <ToastNotification key={toast.id} toast={toast} onClose={onClose} />
            ))}
        </div>
    );
};

