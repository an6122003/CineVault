import React, { useState, useRef } from 'react';
import { ShieldCheck, ChevronDown } from 'lucide-react';

interface TermsModalProps {
  onAccept: () => void;
}

const TermsModal: React.FC<TermsModalProps> = ({ onAccept }) => {
  const [hasScrolled, setHasScrolled] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    // Show accept button when user is near bottom
    if (scrollHeight - scrollTop - clientHeight < 100) {
      setHasScrolled(true);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-[#1E1E1E] w-full max-w-2xl rounded-3xl border border-white/10 shadow-2xl flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 text-center shrink-0">
            <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShieldCheck size={32} className="text-primary" />
            </div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight">Welcome to Lọ Phim</h2>
            <p className="text-gray-400 text-sm mt-2">Please read and accept our full terms and policies to continue.</p>
        </div>

        {/* Scrollable Content - Full Text */}
        <div 
            ref={contentRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto p-6 space-y-10 text-gray-300 text-sm leading-relaxed scroll-smooth"
        >
            {/* Section 1 */}
            <section>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                    <span className="bg-primary text-black w-6 h-6 flex items-center justify-center rounded text-xs font-black">1</span>
                    VỀ LỌ PHIM (ABOUT US)
                </h3>
                <div className="space-y-3 bg-surface/50 p-4 rounded-xl border border-white/5">
                    <p>Lọ Phim là một nền tảng giải trí trực tuyến, cung cấp giao diện để người dùng tìm kiếm thông tin và xem các nội dung phim ảnh một cách thuận tiện nhất.</p>
                    <p>Tuy nhiên, điều quan trọng cần lưu ý về cơ chế hoạt động của chúng tôi:</p>
                    <ul className="list-disc pl-5 space-y-1">
                        <li><strong className="text-white">Cơ chế Nhúng (Embedding):</strong> Lọ Phim hoạt động như một công cụ lập chỉ mục (indexer) và trình chiếu trung gian. Chúng tôi giúp bạn tìm kiếm và xem nội dung video thông qua các mã nhúng (embed codes) hoặc liên kết trực tiếp.</li>
                        <li><strong className="text-white">Không Lưu Trữ (Non-Hosting):</strong> Lọ Phim tuyệt đối không lưu trữ (No-hosting), không tải lên (No-upload) và không quản lý bất kỳ tệp tin video, phim hay dữ liệu media nào trên hệ thống máy chủ của mình.</li>
                        <li><strong className="text-white">Nguồn Bên Thứ Ba:</strong> Mọi nội dung phim mà bạn xem tại đây đều được truyền tải (stream) trực tiếp từ các nền tảng lưu trữ và chia sẻ video công cộng của bên thứ ba (như Google Drive, Dailymotion, Fembed, Openload, v.v...). Lọ Phim không có quyền kiểm soát và không chịu trách nhiệm đối với các nội dung do các bên thứ ba này cung cấp.</li>
                    </ul>
                </div>
            </section>

            {/* Section 2 */}
            <section>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                    <span className="bg-white/10 text-white w-6 h-6 flex items-center justify-center rounded text-xs font-black">2</span>
                    ĐIỀU KHOẢN SỬ DỤNG (TERMS)
                </h3>
                <div className="space-y-3">
                    <p>Khi truy cập và sử dụng Lọ Phim, bạn đồng ý tuân thủ các điều khoản sau:</p>
                    <div className="grid gap-3">
                        <div className="bg-surface p-3 rounded-lg border border-white/5">
                            <h4 className="font-bold text-white text-xs mb-1">2.1. Mục đích sử dụng</h4>
                            <p className="text-xs text-gray-400">Dịch vụ của chúng tôi chỉ dành cho mục đích cá nhân, phi thương mại. Bạn không được phép sử dụng tài nguyên của website để kinh doanh, buôn bán lại hoặc trục lợi dưới bất kỳ hình thức nào.</p>
                        </div>
                        <div className="bg-surface p-3 rounded-lg border border-white/5">
                            <h4 className="font-bold text-white text-xs mb-1">2.2. Hành vi bị cấm</h4>
                            <p className="text-xs text-gray-400">Nghiêm cấm các hành vi tấn công vào hệ thống máy chủ, sử dụng bot/crawler làm quá tải hệ thống, hoặc lợi dụng website để phát tán mã độc, virus, nội dung đồi trụy, phản động hoặc vi phạm pháp luật.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Section 3 */}
            <section>
                 <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2 text-red-400">
                    <span className="bg-red-500/20 text-red-400 w-6 h-6 flex items-center justify-center rounded text-xs font-black">3</span>
                    TUYÊN BỐ MIỄN TRỪ TRÁCH NHIỆM (DISCLAIMER)
                </h3>
                <div className="space-y-3 bg-red-500/5 p-4 rounded-xl border border-red-500/10 text-gray-300">
                    <p>Đây là phần quan trọng nhất quy định giới hạn trách nhiệm pháp lý của Lọ Phim:</p>
                    <ul className="list-disc pl-5 space-y-2">
                        <li><strong className="text-white">3.1. Non-Hosting Policy:</strong> Lọ Phim khẳng định chúng tôi KHÔNG lưu trữ, không tải lên và không quản lý bất kỳ tệp tin video nào trên máy chủ của mình.</li>
                        <li><strong className="text-white">3.2. Cơ chế hoạt động:</strong> Tất cả nội dung video đều được nhúng (embed) từ bên thứ ba. Lọ Phim hoạt động giống như công cụ tìm kiếm Google, chỉ lập chỉ mục nội dung có sẵn trên Internet.</li>
                        <li><strong className="text-white">3.3. Trách nhiệm nội dung:</strong> Chúng tôi không chịu trách nhiệm đối với tính hợp pháp, nội dung, bản quyền của các tệp tin trên máy chủ bên thứ ba.</li>
                    </ul>
                </div>
            </section>

             {/* Section 4 */}
            <section>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                    <span className="bg-white/10 text-white w-6 h-6 flex items-center justify-center rounded text-xs font-black">4</span>
                    BẢN QUYỀN (DMCA)
                </h3>
                <div className="space-y-3 bg-surface p-4 rounded-xl border border-white/5">
                    <p>Nếu bạn là chủ sở hữu bản quyền và tin rằng nội dung hiển thị trên website vi phạm quyền sở hữu của bạn, vui lòng gửi thông báo yêu cầu gỡ bỏ đến email của chúng tôi.</p>
                    <p className="text-xs text-gray-500 italic">Lưu ý: Vì Lọ Phim không lưu trữ tệp gốc, việc gỡ bỏ liên kết trên website của chúng tôi không đồng nghĩa với việc tệp tin bị xóa khỏi máy chủ gốc. Bạn cần liên hệ với dịch vụ lưu trữ gốc để xóa bỏ tận gốc tệp tin.</p>
                </div>
            </section>
            
            {/* Section 5 */}
            <section>
                <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
                    <span className="bg-white/10 text-white w-6 h-6 flex items-center justify-center rounded text-xs font-black">5</span>
                    CHÍNH SÁCH RIÊNG TƯ (PRIVACY)
                </h3>
                <div className="space-y-2">
                    <p>Chúng tôi không thu thập thông tin định danh cá nhân nhạy cảm. Cookies được sử dụng để lưu trữ lịch sử xem và danh sách yêu thích của bạn trên thiết bị.</p>
                    <p>Website có thể chứa các liên kết quảng cáo hoặc mã theo dõi ẩn danh từ bên thứ ba (như Google Analytics). Chúng tôi không kiểm soát chính sách bảo mật của các bên này.</p>
                </div>
            </section>

            <div className="h-4" /> 
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-white/10 bg-[#1E1E1E] shrink-0">
            {!hasScrolled && (
                 <div className="text-center text-[10px] text-gray-500 mb-3 animate-pulse flex justify-center items-center gap-1">
                    Scroll down to accept <ChevronDown size={12}/>
                 </div>
            )}
            <button 
                onClick={onAccept}
                className="w-full bg-primary text-black font-black py-4 rounded-xl hover:bg-yellow-400 active:scale-95 transition-all uppercase tracking-widest disabled:opacity-50 disabled:grayscale"
                // Optional: Enable this to force scrolling
                // disabled={!hasScrolled} 
            >
                I Have Read & Agree
            </button>
        </div>
      </div>
    </div>
  );
};

export default TermsModal;