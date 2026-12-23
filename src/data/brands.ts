import { BrandProfile } from '../types';

export const DEFAULT_BRANDS: BrandProfile[] = [
  {
    id: 'brand-solara',
    name: 'Solara Citrus',
    tagline: 'Brighten Every Sip',
    description:
      'Nước giải khát có ga vị cam đỏ và yuzu ép lạnh tự nhiên, không đường tinh luyện. Hướng tới người đi làm trẻ thành thị và Gen Z yêu thích lối sống năng động, lành mạnh.',
    logoText: 'SOLARA',
    logoPrimaryColor: '#FF6B1A',
    logoAccentColor: '#FFD166',
    primaryColors: ['#FF6B1A', '#FFD166', '#102A43'],
    secondaryColors: ['#FFF4E6', '#2EC4B6'],
    fonts: ['Montserrat Bold', 'Inter SemiBold'],
    slogan: 'Brighten Every Sip.',
    productName: 'Lon nhôm mảnh Solara Citrus 330ml (Vị Cam Đỏ Yuzu)',
    productDescription:
      'Lon nhôm mảnh 330ml màu cam hoàng hôn nhám, in chữ SOLARA trắng đậm, biểu tượng lát cam mặt trời vàng, giọt nước lạnh đọng sương và huy hiệu "ZERO SUGAR".',
    targetAudience: 'Nhân viên văn phòng trẻ & Gen Z (18–34 tuổi) tìm kiếm thức uống có ga ít calo thay thế nước ngọt truyền thống.',
    campaignObjective: 'Tăng tỷ lệ dùng thử và đặt mua combo trực tuyến qua video ngắn 15 giây trên TikTok / Instagram Reels.',
    mandatoryMessages: ['Brighten Every Sip.', 'Zero Added Sugar'],
    forbiddenElements: [
      'Tuyên bố chữa bệnh hoặc giảm cân y khoa sai sự thật',
      'Hình ảnh lon nước ngọt đối thủ hoặc chất lỏng màu cola tối',
      'Bối cảnh pha chế đồ uống có cồn',
      'Logo SOLARA bị méo, biến dạng hoặc sai chính tả',
    ],
    defaultPlatform: 'tiktok_reels',
    isDemoSample: true,
  },
  {
    id: 'brand-kova',
    name: 'Kova Cold Brew',
    tagline: 'Smooth Focus, Zero Crash',
    description:
      'Cà phê ủ lạnh Nitro nguyên bản đóng lon tối giản màu than chì và đồng ánh kim, thiết kế riêng cho lập trình viên, nhà sáng tạo và dân làm việc từ xa.',
    logoText: 'KOVA',
    logoPrimaryColor: '#C87D55',
    logoAccentColor: '#1E242B',
    primaryColors: ['#1E242B', '#C87D55', '#F4EFEA'],
    secondaryColors: ['#6B4423', '#D9B382'],
    fonts: ['Space Grotesk', 'Inter'],
    slogan: 'Smooth Focus, Zero Crash.',
    productName: 'Lon Kova Nitro Cold Brew 250ml màu than chì nhám',
    productDescription:
      'Lon nhôm màu than chì nhám với biểu tượng hình học KOVA ánh đồng và thang đo mức rang tinh tế.',
    targetAudience: 'Nhân sự tri thức, nhà thiết kế và sinh viên (22–40 tuổi) cần sự tỉnh táo bền bỉ buổi chiều.',
    campaignObjective: 'Tăng chuyển đổi bộ dùng thử trực tiếp trên YouTube & Instagram.',
    mandatoryMessages: ['Smooth Focus, Zero Crash.', '100% Arabica'],
    forbiddenElements: [
      'Hình ảnh gây cảm giác bồn chồn như nước tăng lực',
      'Bảng màu xanh neon hoặc màu nhân tạo chói mắt',
      'Tuyên bố tăng cường trí não chưa được kiểm chứng',
    ],
    defaultPlatform: 'youtube_landscape',
    isDemoSample: true,
  },
];
