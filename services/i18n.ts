import { storageService } from './storageService';

const translations = {
  en: {
    nav_home: "Home",
    nav_search: "Search",
    nav_calendar: "Calendar",
    nav_profile: "Profile",

    hero_featured: "Featured",
    hero_play: "Play",

    home_continue_watching: "Continue Watching",
    home_top_trending: "Top Trending",

    cat_chinese: "New Chinese Movies",
    cat_kdrama: "New K-Dramas",
    cat_movies: "New Movies",
    cat_action: "Action & Adventure",
    cat_anime: "Anime Collection",
    cat_horror: "Horror & Thriller",
    cat_romantic: "Romantic Picks",

    detail_episodes: "Episodes",
    detail_more_like_this: "More Like This",
    detail_download: "Download",
    detail_season: "Season 1",
    detail_storyline: "Storyline",
    detail_cast: "Cast",
    detail_details: "Details",
    detail_status: "Status",
    detail_quality: "Quality",
    detail_country: "Country",
    detail_director: "Director",
    detail_saved: "Saved",
    detail_save: "Save",
    detail_share: "Share",
    detail_playlist_add: "Add to Playlist",

    profile_watched: "Watched",
    profile_mylist: "My List",
    profile_resume: "Resume Watching",
    profile_playlists: "Playlists",
    profile_local: "Local",
    profile_create_playlist: "Create New Playlist",
    profile_empty_list: "Your list is empty",
    profile_empty_playlist: "This playlist is empty.",

    settings_title: "Settings",
    settings_language: "Language",
    settings_performance: "Performance",
    settings_playback: "Playback",
    settings_data: "Data & Storage",
    settings_source: "Content Source",
    settings_source_desc: "Select API Provider",
    settings_clear_history: "Clear Watch History",
    settings_autoplay: "Autoplay Next",
    settings_autoplay_desc: "Automatically play next episode",
    settings_skip_interval: "Skip Interval",
    settings_skip_desc: "Seconds to skip forward/backward",
    settings_beauty: "Beauty",
    settings_light: "Light",
    settings_confirm: "Are you sure?",
    settings_cancel: "Cancel",

    search_title: "Discover",
    search_placeholder: "Search for movies, tv shows...",
    search_no_results: "No results found for",

    login_welcome: "Welcome to CineVault",
    login_subtitle: "Your personal streaming sanctuary.",
    login_account: "Account",
    login_password: "Password",
    login_email_placeholder: "Email Address",
    login_password_placeholder: "Password",
    login_btn: "Start Watching",
    login_guest: "Continue as Guest",
    login_powered: "Powered by Supabase Auth",
    login_forgot_password: "Forgot Password?",
    login_reset_title: "Reset Password",
    login_reset_desc: "Enter your email to receive a reset link.",
    login_send_link: "Send Reset Link",
    login_back_login: "Back to Login",
    login_check_email: "Check your email for the link.",
    login_success: "Login Successful",
    login_failed: "Login failed. Check credentials.",

    genre_title: "What do you like?",
    genre_subtitle: "Select at least 3 genres to personalize your feed.",
    genre_start: "Start Watching",
    genre_skip: "Skip for now",

    player_quality: "Quality",
    player_auto: "Auto",

    modal_remove_history: "Remove from History",
    modal_remove_history_desc: "Are you sure you want to remove this movie from your watch history?",
    btn_remove: "Remove",
    btn_cancel: "Cancel"
  },
  vi: {
    nav_home: "Trang chủ",
    nav_search: "Tìm kiếm",
    nav_calendar: "Lịch chiếu",
    nav_profile: "Cá nhân",

    hero_featured: "Nổi bật",
    hero_play: "Xem phim",

    home_continue_watching: "Tiếp tục xem",
    home_top_trending: "Top Thịnh Hành",

    cat_chinese: "Phim Trung Quốc Mới",
    cat_kdrama: "Phim Hàn Quốc Mới",
    cat_movies: "Phim Lẻ Mới",
    cat_action: "Hành Động & Phiêu Lưu",
    cat_anime: "Hoạt Hình Tuyển Chọn",
    cat_horror: "Kinh Dị & Giật Gân",
    cat_romantic: "Phim Tình Cảm Lãng Mạn",

    detail_episodes: "Tập phim",
    detail_more_like_this: "Phim tương tự",
    detail_download: "Tải về",
    detail_season: "Phần 1",
    detail_storyline: "Nội dung",
    detail_cast: "Diễn viên",
    detail_details: "Chi tiết",
    detail_status: "Trạng thái",
    detail_quality: "Chất lượng",
    detail_country: "Quốc gia",
    detail_director: "Đạo diễn",
    detail_saved: "Đã lưu",
    detail_save: "Lưu phim",
    detail_share: "Chia sẻ",
    detail_playlist_add: "Thêm vào DS",

    profile_watched: "Đã xem",
    profile_mylist: "Danh sách",
    profile_resume: "Xem tiếp",
    profile_playlists: "DS Phát",
    profile_local: "Cục bộ",
    profile_create_playlist: "Tạo danh sách mới",
    profile_empty_list: "Danh sách trống",
    profile_empty_playlist: "Danh sách này chưa có phim nào.",

    settings_title: "Cài đặt",
    settings_language: "Ngôn ngữ",
    settings_performance: "Hiệu năng",
    settings_playback: "Phát lại",
    settings_data: "Dữ liệu & Lưu trữ",
    settings_source: "Nguồn Phim",
    settings_source_desc: "Chọn nguồn dữ liệu API",
    settings_clear_history: "Xóa lịch sử xem",
    settings_autoplay: "Tự động chuyển tập",
    settings_autoplay_desc: "Tự động phát tập tiếp theo",
    settings_skip_interval: "Khoảng thời gian tua",
    settings_skip_desc: "Số giây tua đi/lùi",
    settings_beauty: "Đẹp",
    settings_light: "Nhẹ",
    settings_confirm: "Bạn chắc chắn chứ?",
    settings_cancel: "Hủy",

    search_title: "Khám phá",
    search_placeholder: "Tìm tên phim, chương trình...",
    search_no_results: "Không tìm thấy kết quả cho",

    login_welcome: "Chào mừng đến CineVault",
    login_subtitle: "Không gian giải trí của riêng bạn.",
    login_account: "Tài khoản",
    login_password: "Mật khẩu",
    login_email_placeholder: "Địa chỉ Email",
    login_password_placeholder: "Mật khẩu",
    login_btn: "Đăng nhập",
    login_guest: "Tiếp tục với tư cách Khách",
    login_powered: "Được hỗ trợ bởi Supabase Auth",
    login_forgot_password: "Quên mật khẩu?",
    login_reset_title: "Đặt lại mật khẩu",
    login_reset_desc: "Nhập email để nhận liên kết đặt lại.",
    login_send_link: "Gửi liên kết",
    login_back_login: "Quay lại đăng nhập",
    login_check_email: "Kiểm tra email của bạn.",
    login_success: "Đăng nhập thành công",
    login_failed: "Đăng nhập thất bại. Kiểm tra lại thông tin.",

    genre_title: "Sở thích của bạn?",
    genre_subtitle: "Chọn ít nhất 3 thể loại để cá nhân hóa.",
    genre_start: "Bắt đầu xem",
    genre_skip: "Bỏ qua",

    player_quality: "Chất lượng",
    player_auto: "Tự động",

    modal_remove_history: "Xóa khỏi lịch sử",
    modal_remove_history_desc: "Bạn có chắc chắn muốn xóa phim này khỏi lịch sử xem không?",
    btn_remove: "Xóa",
    btn_cancel: "Hủy"
  }
};

export const t = (key: keyof typeof translations['en']): string => {
  const settings = storageService.getSettings();
  const lang = settings.language || 'en';
  return translations[lang][key] || translations['en'][key];
};

export const useTranslation = () => {
  const settings = storageService.getSettings();
  const lang = settings.language;
  return translations[lang] || translations.en;
};