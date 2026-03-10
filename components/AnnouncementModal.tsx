import React from 'react';
import { X, ChevronRight, Smartphone, Monitor } from 'lucide-react';
import { Link } from 'react-router-dom';
import MarkdownRenderer from './MarkdownRenderer';

interface Props {
    announcement: any;
    onClose: () => void;
}

const AnnouncementModal: React.FC<Props> = ({ announcement, onClose }) => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
            {/* Scene Background (Overlay) */}
            <div
                className="absolute inset-0 bg-[#0a0a0f] transition-opacity"
                onClick={onClose}
            >
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_120%_80%_at_30%_20%,rgba(90,50,140,0.35),transparent_60%),radial-gradient(ellipse_100%_70%_at_75%_80%,rgba(20,60,120,0.3),transparent_55%),radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(200,160,60,0.08),transparent_50%),linear-gradient(180deg,#0d0d14_0%,#111118_50%,#0a0a10_100%)] opacity-80 mix-blend-screen" />
                <div className="absolute inset-0 bg-black/40 backdrop-blur-xl" />
            </div>

            {/* Modal Container */}
            <div
                className="relative w-full max-w-[640px] max-h-[90vh] overflow-y-auto no-scrollbar bg-[#16161c]/95 border border-white/10 rounded-[20px] shadow-2xl z-10 animate-in zoom-in-95 slide-in-from-bottom-5 duration-500"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 w-9 h-9 rounded-full border border-white/10 bg-white/5 text-gray-400 flex items-center justify-center hover:bg-white/10 hover:text-white hover:rotate-90 transition-all z-20 backdrop-blur-sm"
                >
                    <X size={18} />
                </button>

                {/* Header */}
                <div className="pt-10 px-6 sm:px-9 text-center">
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/5 text-[11px] font-semibold tracking-widest uppercase text-gray-400 mb-5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4EDCD4] animate-pulse" />
                        Lọ Phim
                    </div>
                    <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#F0F0F5] mb-1.5 leading-[1.3]">
                        <span className="inline-block animate-bounce">🚀</span> Cập nhật tính năng & Sửa lỗi
                    </h1>
                    <p className="text-sm font-medium text-[#F0F0F5]/60 mb-1.5">Trải nghiệm mới, mượt mà hơn</p>

                    <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-gradient-to-br from-[#F0C850]/10 to-[#F0C850]/5 border border-[#F0C850]/20 mt-4">
                        <span className="text-[10px] font-bold tracking-[1.2px] uppercase text-[#C9A83A]">Phiên bản</span>
                        <span className="text-[18px] font-black text-transparent bg-clip-text bg-gradient-to-br from-[#F0C850] to-[#FFE08A]">v1.2.1</span>
                    </div>
                </div>

                {/* Body */}
                <div className="px-6 sm:px-9 py-7 sm:py-8">
                    <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-5" />

                    <p className="text-sm leading-[1.7] text-[#F0F0F5]/65 mb-5">
                        Lọ Phim vừa tung ra bản cập nhật nhỏ giúp tối ưu quá trình trải nghiệm và cập nhật tin tức của bạn mượt mà hơn:
                    </p>

                    {/* Preview Image */}
                    <div className="relative flex justify-center rounded-[14px] border border-white/10 bg-black/50 overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.3)] mb-5 group">
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-semibold tracking-[0.8px] uppercase text-white/60 z-10 transition-opacity group-hover:opacity-0">
                            Preview
                        </span>
                        <img
                            src={announcement?.image_url || "https://i.ibb.co/prQmtz5w/announcement-preview-v2-1772319575288.png"}
                            alt="Lọ Phim Preview"
                            className="max-w-full max-h-[300px] object-contain block transition-transform duration-500 group-hover:scale-[1.02]"
                        />
                    </div>

                    {/* Features */}
                    <div className="flex flex-col gap-3 mb-5">
                        <div className="flex gap-3.5 p-4 rounded-[14px] bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] hover:border-white/20 transition-all hover:translate-x-1">
                            <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg bg-gradient-to-br from-blue-500/15 to-blue-500/5 border border-blue-500/15">
                                🖼️
                            </div>
                            <div>
                                <h4 className="text-[13.5px] font-bold text-[#F0F0F5] mb-1">Sửa lỗi hình ảnh</h4>
                                <p className="text-[13px] leading-[1.6] text-[#F0F0F5]/65">
                                    Các hình ảnh trong thông báo giờ đây sẽ hiển thị trọn vẹn — không còn tình trạng bị cắt xén mất nội dung trên cả trang chủ lẫn trang Thông báo cá nhân.
                                </p>
                            </div>
                        </div>

                        <div className="flex gap-3.5 p-4 rounded-[14px] bg-white/[0.04] border border-white/10 hover:bg-white/[0.07] hover:border-white/20 transition-all hover:translate-x-1">
                            <div className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg bg-gradient-to-br from-[#4EDCD4]/15 to-[#4EDCD4]/5 border border-[#4EDCD4]/15">
                                ⚡
                            </div>
                            <div>
                                <h4 className="text-[13.5px] font-bold text-[#F0F0F5] mb-1">Đóng nhanh thông báo</h4>
                                <p className="text-[13px] leading-[1.6] text-[#F0F0F5]/65">
                                    Giờ đây bạn có thể tắt popup thông báo trang chủ nhanh chóng chỉ bằng cách click / chạm ra phía bên ngoài khung viền.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Dynamic DB message handling for non-update announcements */}
                    {announcement?.message && announcement.message.trim().length > 0 && !announcement.message.includes("Sửa lỗi hình ảnh") && (
                        <div className="mt-6 mb-6 p-4 rounded-xl bg-white/5 border border-white/10 text-sm">
                            <MarkdownRenderer content={announcement.message} />
                        </div>
                    )}

                    {/* Changelog Link */}
                    <Link
                        to="/changelog"
                        onClick={onClose}
                        className="inline-flex items-center gap-2 mb-6 px-4 py-2.5 rounded-lg bg-gradient-to-br from-blue-500/10 to-teal-400/5 border border-blue-500/10 text-blue-400 text-[13px] font-semibold transition-all hover:bg-gradient-to-br hover:from-blue-500/15 hover:to-teal-400/10 hover:border-blue-500/20 hover:-translate-y-px"
                    >
                        Xem chi tiết toàn bộ Lịch sử cập nhật
                        <ChevronRight size={14} />
                    </Link>

                    {/* Reload Instructions */}
                    <div className="p-5 rounded-[14px] bg-gradient-to-br from-[#F0C850]/5 to-[#F0C850]/[0.01] border border-[#F0C850]/10">
                        <div className="text-[13px] font-bold text-[#F0C850] mb-3.5 flex items-center gap-2">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="23 4 23 10 17 10" />
                                <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
                            </svg>
                            Cập nhật bằng cách reload trang
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-black/20 border border-white/5">
                                <div className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center bg-white/5 border border-white/5 text-gray-400">
                                    <Smartphone size={18} />
                                </div>
                                <div>
                                    <div className="text-[11px] font-bold tracking-[0.8px] uppercase text-gray-400 mb-1">📱 Điện thoại</div>
                                    <div className="text-[12.5px] leading-[1.55] text-gray-400">
                                        Kéo màn hình từ trên xuống ở phần trang chủ
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-black/20 border border-white/5">
                                <div className="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center bg-white/5 border border-white/5 text-gray-400">
                                    <Monitor size={18} />
                                </div>
                                <div>
                                    <div className="text-[11px] font-bold tracking-[0.8px] uppercase text-gray-400 mb-1">💻 Máy tính</div>
                                    <div className="text-[12.5px] leading-[1.55] text-gray-400">
                                        Nhấn giữ <span className="inline-block px-1.5 py-px rounded bg-white/10 border border-white/10 text-[11px] font-semibold text-white font-mono">Shift</span> và bấm <span className="inline-block px-1.5 py-px rounded bg-white/10 border border-white/10 text-[11px] font-semibold text-white font-mono">⟳</span> Reload
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="px-6 sm:px-9 pb-8 text-center pt-2">
                    <p className="text-[13.5px] text-gray-400">
                        Cảm ơn bạn đã đồng hành cùng <strong className="text-[#F0C850]">Lọ Phim</strong> 🙏
                    </p>
                    <button
                        onClick={onClose}
                        className="mt-6 w-full bg-[#F0C850] text-[#111] font-bold py-3.5 rounded-xl hover:bg-[#FFE08A] transition-colors shadow-lg shadow-[#F0C850]/20"
                    >
                        Tiếp tục xem phim
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AnnouncementModal;
