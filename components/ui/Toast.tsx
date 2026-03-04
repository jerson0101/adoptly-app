import React, { useEffect, useState } from 'react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastProps {
    message: string;
    type: ToastType;
    onClose: () => void;
}

const Toast: React.FC<ToastProps> = ({ message, type, onClose }) => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        // Small delay to allow enter animation
        requestAnimationFrame(() => setVisible(true));

        // Auto close after 3s
        const timer = setTimeout(() => {
            setVisible(false);
            setTimeout(onClose, 300); // Wait for exit animation
        }, 3000);

        return () => clearTimeout(timer);
    }, [onClose]);

    const bgColors = {
        success: 'bg-adoptly-dark border-adoptly-neon text-adoptly-neon',
        error: 'bg-red-900/90 border-red-500 text-white',
        info: 'bg-white border-adoptly-dark text-adoptly-dark'
    };

    const icons = {
        success: 'check_circle',
        error: 'error',
        info: 'info'
    };

    return (
        <div className={`fixed top-6 right-6 z-50 transition-all duration-300 transform ${visible ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'}`}>
            <div className={`flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl border-2 ${bgColors[type]} backdrop-blur-md`}>
                <span className="material-symbols-rounded text-2xl">{icons[type]}</span>
                <span className="font-bold text-sm md:text-base pr-2">{message}</span>
                <button onClick={() => { setVisible(false); setTimeout(onClose, 300); }} className="hover:opacity-70">
                    <span className="material-symbols-rounded text-sm">close</span>
                </button>
            </div>
        </div>
    );
};

export default Toast;
