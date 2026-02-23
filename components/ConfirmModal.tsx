import React from 'react';

interface ConfirmModalProps {
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    confirmLabel?: string;
    cancelLabel?: string;
    isDestructive?: boolean;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
    title,
    message,
    onConfirm,
    onCancel,
    confirmLabel = 'Confirm',
    cancelLabel = 'Cancel',
    isDestructive = false
}) => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4 animate-in fade-in duration-200">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={onCancel} />
            <div className="bg-surface w-full max-w-sm rounded-[2.5rem] p-8 relative z-10 border border-white/10 shadow-2xl animate-in zoom-in-95 duration-300">
                <h3 className="text-xl font-black text-white mb-2">{title}</h3>
                <p className="text-gray-400 text-sm mb-8 leading-relaxed">{message}</p>

                <div className="flex flex-col gap-3">
                    <button
                        onClick={onConfirm}
                        className={`w-full py-4 rounded-2xl font-black text-sm transition-all active:scale-95 shadow-lg ${isDestructive
                                ? 'bg-red-500 text-white shadow-red-500/20 hover:bg-red-600'
                                : 'bg-primary text-black shadow-primary/20 hover:bg-primary-light'
                            }`}
                    >
                        {confirmLabel}
                    </button>
                    <button
                        onClick={onCancel}
                        className="w-full py-4 rounded-2xl font-bold text-sm text-gray-400 hover:text-white transition-all bg-white/5 hover:bg-white/10"
                    >
                        {cancelLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
