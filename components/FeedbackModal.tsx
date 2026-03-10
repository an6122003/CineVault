import React, { useState } from 'react';
import { X, Send, MessageSquare, AlertCircle, CheckCircle2 } from 'lucide-react';
import { t } from '../services/i18n';

interface FeedbackModalProps {
    onClose: () => void;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({ onClose }) => {
    const [type, setType] = useState<'feedback' | 'bug'>('feedback');
    const [message, setMessage] = useState('');
    const [email, setEmail] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!message.trim()) return;

        setIsSubmitting(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsSubmitting(false);
        setIsSuccess(true);
        setTimeout(onClose, 2000);
    };

    return (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-surface/70 backdrop-blur-3xl w-full max-w-md rounded-3xl border border-white/10 overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <MessageSquare className="text-primary" size={20} />
                        {type === 'feedback' ? 'Góp ý ứng dụng' : 'Báo lỗi hệ thống'}
                    </h3>
                    <button onClick={onClose} className="p-2 text-gray-400 hover:text-white transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {isSuccess ? (
                    <div className="p-12 flex flex-col items-center text-center animate-in zoom-in-95 duration-500">
                        <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mb-6">
                            <CheckCircle2 className="text-green-500" size={40} />
                        </div>
                        <h4 className="text-2xl font-bold text-white mb-2">Cảm ơn bạn!</h4>
                        <p className="text-gray-400">Ý kiến của bạn giúp CineVault hoàn thiện hơn mỗi ngày.</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="p-6 space-y-5">
                        <div className="flex gap-2 p-1 bg-black/40 rounded-xl border border-white/5">
                            <button
                                type="button"
                                onClick={() => setType('feedback')}
                                className={`flex-1 py-2 rounded-2xl text-sm font-bold transition-all ${type === 'feedback' ? 'bg-primary text-black' : 'text-gray-400 hover:text-white'}`}
                            >
                                Góp ý
                            </button>
                            <button
                                type="button"
                                onClick={() => setType('bug')}
                                className={`flex-1 py-2 rounded-2xl text-sm font-bold transition-all ${type === 'bug' ? 'bg-red-500 text-white' : 'text-gray-400 hover:text-white'}`}
                            >
                                Báo lỗi
                            </button>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Nội dung</label>
                            <textarea
                                required
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder={type === 'feedback' ? "Bạn muốn chúng tôi cải thiện điều gì?" : "Mô tả lỗi bạn gặp phải..."}
                                className="w-full bg-black/20 text-white p-4 rounded-2xl border border-white/5 focus:border-primary/50 outline-none min-h-[120px] transition-all placeholder:text-gray-600 font-medium"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Email liên hệ (không bắt buộc)</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="name@example.com"
                                className="w-full bg-black/20 text-white px-4 py-3.5 rounded-2xl border border-white/5 focus:border-primary/50 outline-none transition-all placeholder:text-gray-600 font-medium"
                            />
                        </div>

                        {type === 'bug' && (
                            <div className="flex items-start gap-2 bg-red-500/5 p-3 rounded-xl border border-red-500/10">
                                <AlertCircle size={16} className="text-red-400 shrink-0 mt-0.5" />
                                <p className="text-[11px] text-red-400/80 leading-relaxed">
                                    Nếu video không xem được, hãy thử đổi nguồn phim trong phần Cài đặt trước khi báo lỗi.
                                </p>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting || !message.trim()}
                            className="w-full bg-primary hover:bg-yellow-400 text-black font-black py-4 rounded-2xl transition-all shadow-xl shadow-primary/10 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50 disabled:grayscale"
                        >
                            {isSubmitting ? (
                                <div className="w-5 h-5 border-3 border-black border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <>
                                    <span>Gửi ngay</span>
                                    <Send size={18} />
                                </>
                            )}
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};

export default FeedbackModal;
