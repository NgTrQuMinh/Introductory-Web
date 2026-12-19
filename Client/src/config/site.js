import { APP_NAME } from './env.js';

/**
 * Thông tin cơ sở hiển thị ở header/footer/trang chủ/giới thiệu.
 *
 * [giả định] Toàn bộ giá trị dưới đây lấy từ biên bản khảo sát 0.1,
 * `0.4_Tai_nguyen/03_Noi_dung/thong_tin_co_so.md` và wireframe 1.2
 * (địa chỉ/SĐT/giờ mở cửa mẫu) vì khách chưa cung cấp thông tin thật.
 * Khi API `GET /api/settings` hoàn thiện (Phase 5), thay các hằng này bằng
 * dữ liệu từ settings — không sửa component.
 */
const ADDRESS_TEXT = '123 đường ABC, phường XYZ, Hà Nội';

/** Bảng giờ mở cửa theo `day`: 0 = Chủ nhật … 6 = Thứ bảy (giống Date.getDay()). */
const OPENING_HOURS = [
  { day: 1, label: 'Thứ 2', open: '07:00', close: '22:00', closed: false },
  { day: 2, label: 'Thứ 3', open: '07:00', close: '22:00', closed: false },
  { day: 3, label: 'Thứ 4', open: '07:00', close: '22:00', closed: false },
  { day: 4, label: 'Thứ 5', open: '07:00', close: '22:00', closed: false },
  { day: 5, label: 'Thứ 6', open: '07:00', close: '22:00', closed: false },
  { day: 6, label: 'Thứ 7', open: '07:00', close: '22:30', closed: false },
  { day: 0, label: 'Chủ nhật', open: '07:00', close: '22:30', closed: false },
];

export const SITE = {
  name: APP_NAME,
  tagline: 'Cà phê rang tại quán, bánh nướng mỗi sáng.',
  shortIntro: 'Cà phê rang tại quán, bánh nướng mỗi sáng, chỗ ngồi yên tĩnh.',
  address: {
    text: ADDRESS_TEXT,
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS_TEXT)}`,
    mapEmbedUrl: `https://www.google.com/maps?q=${encodeURIComponent(ADDRESS_TEXT)}&output=embed`,
  },
  phone: {
    display: '0905 123 456',
    href: 'tel:+84905123456',
  },
  zalo: 'https://zalo.me/0905123456',
  email: 'xin-chao@nhago.vn',
  openingHours: OPENING_HOURS,
  // Facebook/Instagram để trống vì khách chưa cung cấp URL; footer tự ẩn khi rỗng.
  social: {
    facebook: '',
    instagram: '',
  },
  amenities: [
    { icon: 'wifi', label: 'Wifi miễn phí' },
    { icon: 'plug', label: 'Ổ cắm tại bàn' },
    { icon: 'snow', label: 'Điều hoà' },
    { icon: 'parking', label: 'Chỗ để xe máy' },
    { icon: 'sun', label: 'Bàn ngoài trời' },
    { icon: 'bag', label: 'Bán mang đi' },
    { icon: 'cake', label: 'Nhận đặt bánh' },
  ],
  /**
   * Nội dung trang Giới thiệu.
   * [giả định] Khách chưa điền `0.4_Tai_nguyen/03_Noi_dung/gioi_thieu.md`;
   * bản nháp này dựa trên mô tả quán ở 0.1 (quán cà phê + bánh nhỏ, khách
   * làm việc, cần chỗ yên tĩnh) và phải được khách duyệt lại (F02).
   */
  about: {
    intro:
      'Một quán nhỏ nằm trên con phố nhiều cây, mở cửa từ sáng sớm cho người cần một chỗ ngồi yên trước khi bắt đầu ngày mới.',
    story: [
      'Nhà Gỗ bắt đầu từ một căn nhà cấp bốn cũ, được sửa lại vừa đủ: nhiều gỗ, nhiều cửa sổ và một quầy pha chế nhìn thẳng ra phố. Chúng tôi giữ quán nhỏ để mỗi bàn đều có khoảng thở riêng — đủ yên cho một cuộc hẹn, một trang sách hay một buổi làm việc.',
      'Cà phê được rang tại quán mỗi tuần, bánh nướng mới mỗi sáng. Thực đơn không dài: vài món cà phê quen, trà trái cây theo mùa và bánh làm trong ngày. Quán không dùng siro công nghiệp cho đồ uống trái cây.',
    ],
    space:
      'Không gian chia làm hai khu: dãy bàn dài ven cửa sổ cho người làm việc, và góc bàn thấp phía trong cho nhóm bạn trò chuyện. Buổi sáng nắng vào tới quầy, buổi chiều đèn vàng ấm hơn.',
    values: [
      {
        title: 'Rang tại quán',
        text: 'Cà phê nhân xanh được rang mẻ nhỏ hằng tuần, xay ngay trước khi pha.',
      },
      {
        title: 'Bánh trong ngày',
        text: 'Bánh nướng mỗi sáng, bán hết thì thôi — không để qua ngày.',
      },
      {
        title: 'Chỗ ngồi yên',
        text: 'Wifi, ổ cắm tại bàn và đủ khoảng cách giữa các bàn để tập trung.',
      },
    ],
  },
};
