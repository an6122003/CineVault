import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Mail, Shield } from 'lucide-react';

const Footer: React.FC = () => {
   return (
      <footer className="hidden md:block w-full bg-[#0a0a0a] border-t border-white/5 py-12 px-8 mt-auto relative z-10">
         <div className="max-w-7xl mx-auto grid grid-cols-4 gap-8">
            <div className="col-span-1 space-y-4">
               <div className="flex items-center gap-2">
                  <img src="/Assets/logo-no-text.webp" alt="Logo" className="h-8 w-8 object-contain" />
                  <span className="font-black text-primary tracking-tighter text-lg">LỌ PHIM</span>
               </div>
               <p className="text-gray-500 text-sm leading-relaxed">
                  Trải nghiệm xem phim đỉnh cao với giao diện tối giản, hiện đại và kho phim khổng lồ.
               </p>
               <div className="flex gap-4 pt-2">
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><Facebook size={20} /></a>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><Twitter size={20} /></a>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><Instagram size={20} /></a>
               </div>
            </div>

            <div className="col-span-1">
               <h3 className="text-white font-bold mb-4 uppercase text-sm tracking-wider">Khám Phá</h3>
               <ul className="space-y-2 text-sm text-gray-400">
                  <li><Link to="/" className="hover:text-primary transition-colors">Trang chủ</Link></li>
                  <li><Link to="/category/phim-le" className="hover:text-primary transition-colors">Phim Lẻ</Link></li>
                  <li><Link to="/category/phim-bo" className="hover:text-primary transition-colors">Phim Bộ</Link></li>
                  <li><Link to="/category/hoat-hinh" className="hover:text-primary transition-colors">Hoạt Hình</Link></li>
               </ul>
            </div>

            <div className="col-span-1">
               <h3 className="text-white font-bold mb-4 uppercase text-sm tracking-wider">Hỗ Trợ</h3>
               <ul className="space-y-2 text-sm text-gray-400">
                  <li><Link to="/about" className="hover:text-primary transition-colors">Về chúng tôi</Link></li>
                  <li><Link to="/about" className="hover:text-primary transition-colors">Điều khoản sử dụng</Link></li>
                  <li><Link to="/about" className="hover:text-primary transition-colors">Chính sách riêng tư</Link></li>
                  <li><Link to="/about" className="hover:text-primary transition-colors">Khiếu nại bản quyền</Link></li>
               </ul>
            </div>

            <div className="col-span-1">
               <h3 className="text-white font-bold mb-4 uppercase text-sm tracking-wider">Liên Hệ</h3>
               <p className="text-sm text-gray-400 mb-2 flex items-center gap-2">
                  <Mail size={16} /> contact@lophim.com
               </p>
               <p className="text-xs text-gray-600 mt-4 border-t border-white/5 pt-4">
                  Lọ Phim không lưu trữ bất kỳ tệp tin nào trên máy chủ. Tất cả nội dung được cung cấp bởi các bên thứ ba không liên kết.
               </p>
            </div>
         </div>
         <div className="max-w-7xl mx-auto mt-8 px-4 md:px-0">
            <p className="text-[10px] sm:text-xs text-gray-500/40 text-justify leading-relaxed">
               Lọ Phim - Xem phim online vietsub, thuyết minh miễn phí chất lượng cao. Nơi thay thế hoàn hảo cho phimmoi, motphim, xem phim siêu mượt không giật lag. Khám phá kho ro phim, lophim lớn nhất được cập nhật liên tục mỗi ngày với các thể loại phim han, phim trung, phim viet, phim chiếu rạp, phim bộ và phim lẻ đặc sắc nhất. Trải nghiệm xem phim hay vãi lọ trên mọi thiết bị.
            </p>
         </div>
         <div className="max-w-7xl mx-auto mt-6 pt-6 border-t border-white/5 text-center text-[10px] md:text-xs text-gray-600 flex flex-col md:flex-row justify-between items-center">
            <span>&copy; {new Date().getFullYear()} Lọ Phim. All rights reserved.</span>
            <div className="flex items-center gap-1 mt-2 md:mt-0">
               <Shield size={12} />
               <span>Secure Content Indexing</span>
            </div>
         </div>
      </footer >
   );
};

export default Footer;