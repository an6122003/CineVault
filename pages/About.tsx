import React from 'react';
import { useNavigate } from 'react-router-dom';
import BackButton from '../components/BackButton';
import SEO from '../components/SEO';

const About: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="bg-background min-h-screen pb-safe animate-fade-in">
            <SEO title="Về Lọ Phim & Điều Khoản Sử Dụng" description="Tìm hiểu về Lọ Phim, điều khoản sử dụng, tuyên bố miễn trừ trách nhiệm và các chính sách bảo mật của chúng tôi." />
            <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm px-4 pb-4 border-b border-white/5 flex items-center gap-4 md:pt-8 md:px-8 pt-[calc(env(safe-area-inset-top)+0.5rem)]">
                <BackButton className="mt-2" />
                <h1 className="text-xl md:text-2xl font-bold text-white mt-2">About & Legal</h1>
            </div>

            <div className="p-6 md:p-12 max-w-4xl mx-auto space-y-12 text-gray-300 leading-relaxed">
                {/* Section 1 */}
                <section>
                    <h2 className="text-xl md:text-2xl font-bold text-white mb-4 flex items-center gap-3">
                        <span className="bg-primary text-black w-8 h-8 flex items-center justify-center rounded-lg text-sm font-black">1</span>
                        VỀ LỌ PHIM (ABOUT US)
                    </h2>
                    <div className="space-y-4 bg-surface/50 p-6 rounded-2xl border border-white/5">
                        <p>Lọ Phim là một nền tảng giải trí trực tuyến, cung cấp giao diện để người dùng tìm kiếm thông tin và xem các nội dung phim ảnh một cách thuận tiện nhất.</p>
                        <p>Tuy nhiên, điều quan trọng cần lưu ý về cơ chế hoạt động của chúng tôi:</p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li><strong className="text-white">Cơ chế Nhúng (Embedding):</strong> Lọ Phim hoạt động như một công cụ lập chỉ mục (indexer) và trình chiếu trung gian. Chúng tôi giúp bạn tìm kiếm và xem nội dung video thông qua các mã nhúng (embed codes) hoặc liên kết trực tiếp.</li>
                            <li><strong className="text-white">Không Lưu Trữ (Non-Hosting):</strong> Lọ Phim tuyệt đối không lưu trữ (No-hosting), không tải lên (No-upload) và không quản lý bất kỳ tệp tin video, phim hay dữ liệu media nào trên hệ thống máy chủ của mình.</li>
                            <li><strong className="text-white">Nguồn Bên Thứ Ba:</strong> Mọi nội dung phim mà bạn xem tại đây đều được truyền tải (stream) trực tiếp từ các nền tảng lưu trữ và chia sẻ video công cộng của bên thứ ba (như Google Drive, Dailymotion, Fembed, Openload, v.v...). Lọ Phim không có quyền kiểm soát và không chịu trách nhiệm đối với các nội dung do các bên thứ ba này cung cấp.</li>
                        </ul>
                        <p className="bg-primary/10 p-4 rounded-xl border border-primary/20 text-primary">Tóm lại, Lọ Phim chỉ đóng vai trò là một "cầu nối" hoặc "giao diện hiển thị" giúp trải nghiệm xem phim của bạn trở nên dễ dàng và tập trung hơn, thay vì phải tìm kiếm thủ công trên các nguồn lưu trữ rời rạc.</p>
                    </div>
                </section>

                {/* Section 2 */}
                <section>
                    <h2 className="text-xl md:text-2xl font-bold text-white mb-4 flex items-center gap-3">
                        <span className="bg-white/10 text-white w-8 h-8 flex items-center justify-center rounded-lg text-sm font-black">2</span>
                        ĐIỀU KHOẢN SỬ DỤNG (TERMS OF SERVICE)
                    </h2>
                    <div className="space-y-4">
                        <p>Khi truy cập và sử dụng Lọ Phim, bạn đồng ý tuân thủ các điều khoản sau:</p>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="bg-surface p-4 rounded-xl border border-white/5">
                                <h3 className="font-bold text-white mb-2">2.1. Mục đích sử dụng</h3>
                                <p className="text-sm">Dịch vụ của chúng tôi chỉ dành cho mục đích cá nhân, phi thương mại. Bạn không được phép sử dụng tài nguyên của website để kinh doanh, buôn bán lại hoặc trục lợi dưới bất kỳ hình thức nào.</p>
                            </div>
                            <div className="bg-surface p-4 rounded-xl border border-white/5">
                                <h3 className="font-bold text-white mb-2">2.2. Hành vi bị cấm</h3>
                                <p className="text-sm">Nghiêm cấm các hành vi tấn công vào hệ thống máy chủ, sử dụng bot/crawler làm quá tải hệ thống, hoặc lợi dụng website để phát tán mã độc, virus, nội dung đồi trụy, phản động hoặc vi phạm pháp luật nước Cộng hòa Xã hội Chủ nghĩa Việt Nam.</p>
                            </div>
                        </div>
                        <div className="bg-surface p-4 rounded-xl border border-white/5">
                            <h3 className="font-bold text-white mb-2">2.3. Quyền thay đổi nội dung</h3>
                            <p className="text-sm">Chúng tôi có quyền thay đổi, chỉnh sửa hoặc ngừng cung cấp dịch vụ bất cứ lúc nào mà không cần báo trước để phục vụ việc bảo trì hoặc nâng cấp hệ thống.</p>
                        </div>
                    </div>
                </section>

                {/* Section 3 */}
                <section>
                    <h2 className="text-xl md:text-2xl font-bold text-white mb-4 flex items-center gap-3 text-red-400">
                        <span className="bg-red-500/20 text-red-400 w-8 h-8 flex items-center justify-center rounded-lg text-sm font-black">3</span>
                        TUYÊN BỐ MIỄN TRỪ TRÁCH NHIỆM (DISCLAIMER)
                    </h2>
                    <div className="space-y-4 bg-red-500/5 p-6 rounded-2xl border border-red-500/10">
                        <p>Đây là phần quan trọng nhất quy định giới hạn trách nhiệm pháp lý của Lọ Phim:</p>
                        <ul className="list-disc pl-5 space-y-2">
                            <li><strong className="text-white">3.1. Không lưu trữ nội dung (Non-Hosting Policy):</strong> Lọ Phim khẳng định chúng tôi KHÔNG lưu trữ (host), không tải lên (upload) và không quản lý bất kỳ tệp tin video, phim hoặc nội dung media nào trên máy chủ của mình.</li>
                            <li><strong className="text-white">3.2. Cơ chế hoạt động:</strong> Tất cả nội dung video hiển thị trên website đều được nhúng (embed) thông qua mã iframe hoặc liên kết trực tiếp từ các dịch vụ lưu trữ và chia sẻ video của bên thứ ba (bao gồm nhưng không giới hạn: Google Drive, Fembed, Dailymotion, YouTube, Openload, v.v...). Lọ Phim hoạt động hoàn toàn giống như công cụ tìm kiếm Google, chỉ lập chỉ mục (index) các nội dung đã có sẵn trên Internet.</li>
                            <li><strong className="text-white">3.3. Trách nhiệm nội dung:</strong> Chúng tôi không có quyền kiểm soát và không chịu trách nhiệm đối với tính hợp pháp, nội dung, bản quyền, hoặc tính sẵn sàng của các tệp tin nằm trên máy chủ của bên thứ ba. Mọi vấn đề liên quan đến nội dung video phải được giải quyết trực tiếp với nhà cung cấp dịch vụ lưu trữ video đó.</li>
                            <li><strong className="text-white">3.4. Tính chính xác của thông tin:</strong> Thông tin mô tả phim, hình ảnh và điểm đánh giá được thu thập tự động từ các nguồn dữ liệu mở (như TMDB, IMDb). Chúng tôi không đảm bảo tính chính xác tuyệt đối 100% của các thông tin này.</li>
                        </ul>
                    </div>
                </section>

                {/* Section 4 */}
                <section>
                    <h2 className="text-xl md:text-2xl font-bold text-white mb-4 flex items-center gap-3">
                        <span className="bg-white/10 text-white w-8 h-8 flex items-center justify-center rounded-lg text-sm font-black">4</span>
                        BẢN QUYỀN & SỞ HỮU TRÍ TUỆ (DMCA)
                    </h2>
                    <div className="space-y-4">
                        <p>Lọ Phim tôn trọng quyền sở hữu trí tuệ của các bên liên quan và cam kết tuân thủ các quy định về bản quyền.</p>
                        <div className="bg-surface p-6 rounded-2xl border border-white/5">
                            <h3 className="font-bold text-white mb-2">4.1. Quy trình báo cáo vi phạm</h3>
                            <p className="mb-2">Nếu bạn là chủ sở hữu bản quyền hoặc đại diện được ủy quyền và tin rằng nội dung hiển thị trên website của chúng tôi vi phạm quyền sở hữu của bạn, vui lòng gửi thông báo yêu cầu gỡ bỏ đến email: <span className="text-primary font-bold">contact@lophim.com</span>.</p>
                            <p className="text-sm text-gray-400 mb-4">Nội dung email cần bao gồm: Tên và thông tin liên hệ, Bằng chứng sở hữu hợp pháp, Đường dẫn (URL) cụ thể.</p>

                            <h3 className="font-bold text-white mb-2">4.2. Hành động xử lý</h3>
                            <p className="text-sm">Sau khi nhận được thông báo hợp lệ, chúng tôi sẽ tiến hành xác minh và gỡ bỏ (remove) các liên kết (link) hoặc mã nhúng (embed code) dẫn đến nội dung vi phạm ra khỏi hệ thống của Lọ Phim trong vòng 24 - 48 giờ làm việc.</p>
                        </div>
                        <p className="text-xs text-gray-500 italic">Lưu ý: Vì Lọ Phim không lưu trữ tệp gốc, việc gỡ bỏ liên kết trên website của chúng tôi không đồng nghĩa với việc tệp tin bị xóa khỏi máy chủ gốc (ví dụ: Google Drive). Bạn cần liên hệ với dịch vụ lưu trữ gốc để xóa bỏ tận gốc tệp tin.</p>
                    </div>
                </section>

                {/* Section 5 */}
                <section>
                    <h2 className="text-xl md:text-2xl font-bold text-white mb-4 flex items-center gap-3">
                        <span className="bg-white/10 text-white w-8 h-8 flex items-center justify-center rounded-lg text-sm font-black">5</span>
                        CHÍNH SÁCH RIÊNG TƯ (PRIVACY POLICY)
                    </h2>
                    <div className="space-y-2 bg-surface p-6 rounded-2xl border border-white/5">
                        <p><strong className="text-white">5.1. Dữ liệu thu thập:</strong> Chúng tôi không yêu cầu người dùng cung cấp thông tin định danh cá nhân (như CMND/CCCD) để sử dụng website. Nếu bạn đăng ký thành viên, chúng tôi chỉ lưu trữ Tên hiển thị và Địa chỉ Email (được mã hóa) để phục vụ tính năng đăng nhập và khôi phục tài khoản.</p>
                        <p><strong className="text-white">5.2. Cookies & Log:</strong> Website có thể sử dụng Cookies để lưu trữ tùy chọn của người dùng (như lịch sử xem, danh sách yêu thích). Chúng tôi cũng ghi nhận các thông tin kỹ thuật (như địa chỉ IP, loại trình duyệt) trong nhật ký hệ thống (log) để phục vụ mục đích bảo mật và tối ưu hóa hiệu suất, không dùng để theo dõi cá nhân.</p>
                        <p><strong className="text-white">5.3. Bên thứ ba:</strong> Website có thể chứa các liên kết quảng cáo hoặc mã theo dõi ẩn danh từ bên thứ ba (như Google Analytics). Chúng tôi không kiểm soát và không chịu trách nhiệm về chính sách bảo mật của các bên thứ ba này.</p>
                    </div>
                </section>

            </div>
        </div>
    );
};

export default About;