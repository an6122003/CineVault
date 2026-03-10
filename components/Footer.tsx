import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Twitter, Instagram, Mail, Shield } from 'lucide-react';

const Footer: React.FC = () => {
   return (
      <footer className="hidden md:block w-full bg-background border-t border-white/5 py-12 px-8 mt-auto relative z-10">
         <div className="max-w-7xl mx-auto grid grid-cols-4 gap-8">
            <div className="col-span-1 space-y-4">
               <div className="flex items-center gap-2">
                  <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent-blue tracking-tighter text-2xl md:text-3xl">CineVault</span>
               </div>
               <p className="text-gray-500 text-sm leading-relaxed">
                  A modern Front-End UI/UX portfolio demonstration project showcasing advanced React architecture.
               </p>
               <div className="flex gap-4 pt-2">
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><Facebook size={20} /></a>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><Twitter size={20} /></a>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors"><Instagram size={20} /></a>
               </div>
            </div>

            <div className="col-span-1">
               <h3 className="text-white font-bold mb-4 uppercase text-sm tracking-wider">Features</h3>
               <ul className="space-y-2 text-sm text-gray-400">
                  <li><Link to="/" className="hover:text-primary transition-colors">Home Page</Link></li>
                  <li><Link to="/category/phim-le" className="hover:text-primary transition-colors">Movies Grid</Link></li>
                  <li><Link to="/category/phim-bo" className="hover:text-primary transition-colors">TV Series Layout</Link></li>
                  <li><Link to="/category/hoat-hinh" className="hover:text-primary transition-colors">Animation UI</Link></li>
               </ul>
            </div>

            <div className="col-span-1">
               <h3 className="text-white font-bold mb-4 uppercase text-sm tracking-wider">Project</h3>
               <ul className="space-y-2 text-sm text-gray-400">
                  <li><Link to="/about" className="hover:text-primary transition-colors">About App</Link></li>
                  <li><Link to="/about" className="hover:text-primary transition-colors">Legal Disclaimer</Link></li>
                  <li><Link to="/about" className="hover:text-primary transition-colors">Non-Commercial Notice</Link></li>
                  <li><Link to="/about" className="hover:text-primary transition-colors">DMCA</Link></li>
               </ul>
            </div>

            <div className="col-span-1">
               <h3 className="text-white font-bold mb-4 uppercase text-sm tracking-wider">Contact</h3>
               <p className="text-sm text-gray-400 mb-2 flex items-center gap-2">
                  <Mail size={16} /> contact@cinevault.com
               </p>
               <p className="text-xs text-gray-600 mt-4 border-t border-white/5 pt-4">
                  This is a demonstration project only. No video files are hosted or stored on our servers.
               </p>
            </div>
         </div>
         <div className="max-w-7xl mx-auto mt-8 px-4 md:px-0">
            <p className="text-[10px] sm:text-xs text-gray-500/40 text-justify leading-relaxed">
               CineVault is a non-commercial web application created exclusively for portfolio and educational purposes. It utilizes mock data and third-party APIs to demonstrate modern Front-End web development, responsive design, state management, and customized component architecture. We strictly prohibit the hosting, uploading, or distribution of copyrighted material. All interactive interfaces, such as authentication and playback, are strictly simulated to provide a complete user experience walkthrough.
            </p>
         </div>
         <div className="max-w-7xl mx-auto mt-6 pt-6 border-t border-white/5 text-center text-[10px] md:text-xs text-gray-600 flex flex-col md:flex-row justify-between items-center">
            <span>&copy; {new Date().getFullYear()} CineVault. All rights reserved.</span>
            <div className="flex items-center gap-1 mt-2 md:mt-0">
               <Shield size={12} />
               <span>Secure Content Indexing</span>
            </div>
         </div>
      </footer >
   );
};

export default Footer;