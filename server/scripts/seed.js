import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const seedImgDir = path.resolve(here, '../uploads/seed');

const ACCOUNTS = [
  {
    email: 'admin@sportshop.vn',
    password: 'Admin@12345',
    name: 'Quản Trị Viên',
    role: 'admin',
    isActive: 1,
    phone: '0901000001',
    defaultAddress: 'Số 31 Lê Văn Lương, Thanh Xuân, Hà Nội',
  },
  {
    email: 'customer@sportshop.vn',
    password: 'Customer@12345',
    name: 'Nguyễn Minh Anh',
    role: 'customer',
    isActive: 1,
    phone: '0912345678',
    defaultAddress: '25 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
  },
  {
    email: 'customer2@sportshop.vn',
    password: 'Customer@12345',
    name: 'Trần Quốc Bảo',
    role: 'customer',
    isActive: 1,
    phone: '0987654321',
    defaultAddress: '88 Lê Lợi, Quận 1, TP. Hồ Chí Minh',
  },
  {
    email: 'locked@sportshop.vn',
    password: 'Locked@12345',
    name: 'Tài Khoản Bị Khoá',
    role: 'customer',
    isActive: 0,
    phone: '0909999888',
    defaultAddress: '12 Hai Bà Trưng, Đà Nẵng',
  },
];

const CATEGORIES = [
  { name: 'Áo & Quần Thể Thao', slug: 'ao-quan-the-thao', description: 'Áo thun chạy bộ, áo polo, hoodie, quần short và legging co giãn 4 chiều' },
  { name: 'Giày Thể Thao', slug: 'giay-the-thao', description: 'Giày chạy bộ, giày sân cầu lông và giày đá bóng sân cỏ nhân tạo' },
  { name: 'Dụng Cụ Tập Gym', slug: 'dung-cu-tap-gym', description: 'Tạ tay, dây kháng lực, thảm tập yoga và phụ kiện phòng tập' },
  { name: 'Cầu Lông & Pickleball', slug: 'cau-long-tennis', description: 'Vợt cầu lông carbon, vợt pickleball, ống cầu và phụ kiện sân đấu' },
  { name: 'Bóng Đá & Phụ Kiện', slug: 'bong-da-phu-kien', description: 'Bóng thi đấu, túi trống thể thao, găng tay và phụ kiện tập luyện' },
];

const BRANDS = [
  { name: 'Nike', slug: 'nike', country: 'Mỹ', description: 'Thương hiệu thể thao hiệu năng cao hàng đầu thế giới' },
  { name: 'Adidas', slug: 'adidas', country: 'Đức', description: 'Trang phục, bóng đá và giày thể thao công nghệ hiện đại' },
  { name: 'Yonex', slug: 'yonex', country: 'Nhật Bản', description: 'Chuyên gia dụng cụ cầu lông và tennis chuyên nghiệp' },
  { name: 'Lining', slug: 'lining', country: 'Trung Quốc', description: 'Trang thiết bị thể thao bền bỉ, tối ưu chi phí' },
  { name: 'Decathlon', slug: 'decathlon', country: 'Pháp', description: 'Thiết bị tập luyện đa môn cho mọi người' },
];

const PRODUCTS = [
  {
    slug: 'ao-thun-chay-bo-dri-fit-pro',
    name: 'Áo Thun Chạy Bộ Dri-FIT Pro',
    categorySlug: 'ao-quan-the-thao',
    brandSlug: 'nike',
    productType: 'apparel',
    gender: 'unisex',
    shortDescription: 'Chất liệu siêu nhẹ thấm hút mồ hôi nhanh, thoáng khí khi vận động mạnh.',
    description: 'Thiết kế công thái học với sợi polyester tái chế cao cấp, đường may phẳng giảm ma sát khi chạy đường dài hoặc tập cường độ cao.',
    basePrice: 490000,
    isFeatured: 1,
    variants: [
      { sku: 'NK-DRI-S-BLK', size: 'S', color: 'Đen', price: 490000, stock: 18 },
      { sku: 'NK-DRI-M-BLK', size: 'M', color: 'Đen', price: 490000, stock: 25 },
      { sku: 'NK-DRI-L-NVY', size: 'L', color: 'Xanh Navy', price: 490000, stock: 14 },
      { sku: 'NK-DRI-XL-WHT', size: 'XL', color: 'Trắng', price: 510000, stock: 0 },
    ],
  },
  {
    slug: 'quan-short-tap-gym-2-lop',
    name: 'Quần Short Tập Gym & Chạy Bộ Flex',
    categorySlug: 'ao-quan-the-thao',
    brandSlug: 'adidas',
    productType: 'apparel',
    gender: 'men',
    shortDescription: 'Co giãn thoáng khí, cạp chun chắc chắn cùng túi khoá kéo đựng điện thoại an toàn.',
    description: 'Phù hợp cho tập tạ, HIIT, bóng đá và chạy bộ. Vải dệt nhanh khô giúp vận động thoải mái suốt cả buổi tập.',
    basePrice: 450000,
    isFeatured: 1,
    variants: [
      { sku: 'AD-SH-M-BLK', size: 'M', color: 'Trắng/Cam', price: 450000, stock: 20 },
      { sku: 'AD-SH-L-GRY', size: 'L', color: 'Đen', price: 450000, stock: 16 },
      { sku: 'AD-SH-XL-BLK', size: 'XL', color: 'Đen', price: 450000, stock: 4 },
    ],
  },
  {
    slug: 'ao-khoac-gio-chong-nuoc-windrunner',
    name: 'Áo Khoác Gió Thể Thao Windrunner',
    categorySlug: 'ao-quan-the-thao',
    brandSlug: 'nike',
    productType: 'apparel',
    gender: 'women',
    shortDescription: 'Cản gió nhẹ, trượt nước mưa phùn, có mũ trùm gọn nhẹ khi chạy ngoài trời.',
    description: 'Form dáng trẻ trung với lớp lót lưới thoáng khí hỗ trợ chạy bộ buổi sáng hoặc buổi tối an toàn.',
    basePrice: 980000,
    isFeatured: 0,
    variants: [
      { sku: 'NK-WR-S-MNT', size: 'S', color: 'Đen/Trắng', price: 980000, stock: 10 },
      { sku: 'NK-WR-M-BLK', size: 'M', color: 'Đen', price: 980000, stock: 12 },
    ],
  },
  {
    slug: 'ao-polo-the-thao-active',
    name: 'Áo Polo Thể Thao Thoáng Khí Active',
    categorySlug: 'ao-quan-the-thao',
    brandSlug: 'lining',
    productType: 'apparel',
    gender: 'men',
    shortDescription: 'Form thể thao thanh lịch cho Tennis, Pickleball, Golf và vận động hàng ngày.',
    description: 'Chất liệu vải pique công nghệ AT-Dry giúp thoát ẩm nhanh, giữ form áo phẳng phiu không nhăn.',
    basePrice: 590000,
    isFeatured: 1,
    variants: [
      { sku: 'LN-PL-M-NVY', size: 'M', color: 'Xanh Navy', price: 590000, stock: 15 },
      { sku: 'LN-PL-L-NVY', size: 'L', color: 'Xanh Navy', price: 590000, stock: 12 },
      { sku: 'LN-PL-XL-WHT', size: 'XL', color: 'Trắng', price: 590000, stock: 8 },
    ],
  },
  {
    slug: 'quan-legging-tap-yoga-nu',
    name: 'Quần Legging Cạp Cao Tập Yoga & Pilates Nữ',
    categorySlug: 'ao-quan-the-thao',
    brandSlug: 'adidas',
    productType: 'apparel',
    gender: 'women',
    shortDescription: 'Cạp cao ôm bụng tôn dáng, chất vải mịn co giãn 4 chiều không hằn.',
    description: 'Thiết kế không đường may mặt trước chống lộ, phù hợp Yoga, Pilates, Gym và chạy bộ.',
    basePrice: 650000,
    isFeatured: 1,
    variants: [
      { sku: 'AD-LG-S-GRY', size: 'S', color: 'Xám Than', price: 650000, stock: 14 },
      { sku: 'AD-LG-M-GRY', size: 'M', color: 'Xám Than', price: 650000, stock: 18 },
      { sku: 'AD-LG-L-BLK', size: 'L', color: 'Đen', price: 650000, stock: 9 },
    ],
  },
  {
    slug: 'ao-ni-hoodie-training',
    name: 'Áo Khoác Nỉ Hoodie Training Essential',
    categorySlug: 'ao-quan-the-thao',
    brandSlug: 'nike',
    productType: 'apparel',
    gender: 'unisex',
    shortDescription: 'Nỉ bông nhẹ giữ ấm tốt trước và sau buổi tập, khoá kéo toàn thân tiện lợi.',
    description: 'Chất liệu cotton pha polyester mềm mại, túi hai bên có khoá kéo an toàn.',
    basePrice: 1190000,
    isFeatured: 0,
    variants: [
      { sku: 'NK-HD-M-GRY', size: 'M', color: 'Xám Melange', price: 1190000, stock: 11 },
      { sku: 'NK-HD-L-GRY', size: 'L', color: 'Xám Melange', price: 1190000, stock: 9 },
      { sku: 'NK-HD-XL-BLK', size: 'XL', color: 'Đen', price: 1190000, stock: 5 },
    ],
  },
  {
    slug: 'giay-chay-bo-pegasus-velocity',
    name: 'Giày Chạy Bộ Pegasus Velocity',
    categorySlug: 'giay-the-thao',
    brandSlug: 'nike',
    productType: 'footwear',
    gender: 'unisex',
    shortDescription: 'Đệm khí phản hồi lực êm ái, đế cao su bám đường tốt trên nhiều địa hình.',
    description: 'Thân giày lưới kỹ thuật thoáng khí giúp đôi chân luôn khô ráo trong các buổi chạy 5km–21km.',
    basePrice: 2450000,
    isFeatured: 1,
    variants: [
      { sku: 'NK-PEG-40-WHT', size: '40', color: 'Trắng/Cam', price: 2450000, stock: 9 },
      { sku: 'NK-PEG-41-BLK', size: '41', color: 'Trắng/Cam', price: 2450000, stock: 15 },
      { sku: 'NK-PEG-42-BLK', size: '42', color: 'Đen/Xanh', price: 2450000, stock: 7 },
      { sku: 'NK-PEG-43-WHT', size: '43', color: 'Trắng/Cam', price: 2490000, stock: 3 },
    ],
  },
  {
    slug: 'giay-cau-long-court-blade',
    name: 'Giày Cầu Lông Sân Trong Nhà Court Blade',
    categorySlug: 'giay-the-thao',
    brandSlug: 'yonex',
    productType: 'footwear',
    gender: 'unisex',
    shortDescription: 'Đế chống trượt sân thảm, đệm gót giảm chấn khi bật nhảy đập cầu.',
    description: 'Ôm gọn cổ chân hạn chế lật cổ chân khi di chuyển ngang tốc độ cao.',
    basePrice: 1650000,
    isFeatured: 1,
    variants: [
      { sku: 'YN-CB-39-RED', size: '39', color: 'Trắng/Đen', price: 1650000, stock: 11 },
      { sku: 'YN-CB-41-BLU', size: '41', color: 'Trắng/Xanh', price: 1650000, stock: 14 },
      { sku: 'YN-CB-42-BLU', size: '42', color: 'Trắng/Xanh', price: 1650000, stock: 6 },
    ],
  },
  {
    slug: 'giay-da-bong-san-co-nhan-tao',
    name: 'Giày Đá Bóng Đinh TF Sân Cỏ Nhân Tạo Predator',
    categorySlug: 'giay-the-thao',
    brandSlug: 'adidas',
    productType: 'footwear',
    gender: 'men',
    shortDescription: 'Đinh dăm TF bám sân cỏ nhân tạo kể cả trời mưa, mũi giày da tổng hợp êm chân.',
    description: 'Hỗ trợ kiểm soát bóng tốt và tăng tốc bứt phá trên mặt sân 5–7 người.',
    basePrice: 1490000,
    isFeatured: 1,
    variants: [
      { sku: 'AD-TF-40-ORG', size: '40', color: 'Cam Neon/Đen', price: 1490000, stock: 12 },
      { sku: 'AD-TF-41-ORG', size: '41', color: 'Cam Neon/Đen', price: 1490000, stock: 16 },
      { sku: 'AD-TF-42-ORG', size: '42', color: 'Cam Neon/Đen', price: 1490000, stock: 8 },
    ],
  },
  {
    slug: 'bo-ta-tay-boc-cao-su-hex',
    name: 'Bộ Tạ Tay Lục Giác Bọc Cao Su (1 Cặp)',
    categorySlug: 'dung-cu-tap-gym',
    brandSlug: 'decathlon',
    productType: 'equipment',
    gender: 'unisex',
    shortDescription: 'Lõi gang đặc bọc cao su chống trầy sàn, tay cầm mạ chrome nhám chống trượt.',
    description: 'Thiết kế đầu lục giác giúp tạ không bị lăn khi đặt xuống sàn, lý tưởng tập tại nhà.',
    basePrice: 380000,
    isFeatured: 1,
    variants: [
      { sku: 'DC-HEX-5KG-BLK', size: '5kg x 2', color: 'Đen', price: 380000, stock: 22 },
      { sku: 'DC-HEX-10KG-BLK', size: '10kg x 2', color: 'Đen', price: 690000, stock: 12 },
      { sku: 'DC-HEX-15KG-BLK', size: '15kg x 2', color: 'Đen', price: 990000, stock: 2 },
    ],
  },
  {
    slug: 'tham-tap-yoga-tpe-2-lop',
    name: 'Thảm Tập Yoga & Gym TPE 8mm Cao Cấp',
    categorySlug: 'dung-cu-tap-gym',
    brandSlug: 'decathlon',
    productType: 'equipment',
    gender: 'unisex',
    shortDescription: 'Độ đàn hồi cao bảo vệ khớp gối, bề mặt vân sóng chống trơn trượt.',
    description: 'Chất liệu TPE thân thiện môi trường, không mùi nhựa, tặng kèm dây đeo tiện mang theo.',
    basePrice: 320000,
    isFeatured: 0,
    variants: [
      { sku: 'DC-MAT-8MM-NVY', size: '183x61cm (8mm)', color: 'Xanh Navy', price: 320000, stock: 30 },
      { sku: 'DC-MAT-8MM-PRP', size: '183x61cm (8mm)', color: 'Tím Pastel', price: 320000, stock: 15 },
    ],
  },
  {
    slug: 'bo-day-khang-luc-5-muc',
    name: 'Bộ 5 Dây Kháng Lực Tập Toàn Thân',
    categorySlug: 'dung-cu-tap-gym',
    brandSlug: 'lining',
    productType: 'equipment',
    gender: 'unisex',
    shortDescription: 'Gồm 5 mức lực từ 5kg đến 25kg kèm tay cầm, neo cửa và túi đựng.',
    description: 'Tập luyện mọi nhóm cơ tại nhà hoặc khi đi công tác với chất liệu cao su tự nhiên bền dai.',
    basePrice: 290000,
    isFeatured: 0,
    variants: [
      { sku: 'LN-BND-SET5-MLT', size: 'Bộ 5 dây', color: 'Nhiều màu', price: 290000, stock: 28 },
    ],
  },
  {
    slug: 'vot-cau-long-astrox-strike',
    name: 'Vợt Cầu Lông Carbon Astrox Strike 4U',
    categorySlug: 'cau-long-tennis',
    brandSlug: 'yonex',
    productType: 'equipment',
    gender: 'unisex',
    shortDescription: 'Khung vợt sợi carbon toàn phần, nặng đầu nhẹ hỗ trợ đập cầu uy lực.',
    description: 'Đã căng sẵn lưới tiêu chuẩn 10.5kg và tặng kèm quấn cán chống mồ hôi.',
    basePrice: 1890000,
    isFeatured: 1,
    variants: [
      { sku: 'YN-AS-4U-RED', size: '4U (83g)', color: 'Đen/Đỏ', price: 1890000, stock: 10 },
      { sku: 'YN-AS-3U-BLU', size: '3U (88g)', color: 'Đen/Xanh', price: 1950000, stock: 5 },
    ],
  },
  {
    slug: 'vot-pickleball-carbon-pro',
    name: 'Vợt Pickleball Carbon T700 Pro Kèm 2 Bóng',
    categorySlug: 'cau-long-tennis',
    brandSlug: 'lining',
    productType: 'equipment',
    gender: 'unisex',
    shortDescription: 'Mặt vợt sợi carbon nhám T700 tạo xoáy cực tốt, lõi tổ ong 16mm kiểm soát bóng ổn định.',
    description: 'Bộ sản phẩm kèm 2 bóng thi đấu ngoài trời và bao đựng chống sốc.',
    basePrice: 1590000,
    isFeatured: 1,
    variants: [
      { sku: 'LN-PKB-16MM-ORG', size: '16mm (225g)', color: 'Đen/Cam', price: 1590000, stock: 14 },
      { sku: 'LN-PKB-14MM-BLK', size: '14mm (215g)', color: 'Đen/Vàng', price: 1490000, stock: 9 },
    ],
  },
  {
    slug: 'qua-bong-da-pro-match-size-5',
    name: 'Quả Bóng Đá Da PU Pro Match Size 5',
    categorySlug: 'bong-da-phu-kien',
    brandSlug: 'adidas',
    productType: 'equipment',
    gender: 'unisex',
    shortDescription: 'Độ nảy ổn định, bề mặt ghép nhiệt hạn chế thấm nước khi chơi sân cỏ nhân tạo.',
    description: 'Đạt kích thước và trọng lượng chuẩn thi đấu phong trào, đi kèm kim bơm và lưới đựng.',
    basePrice: 540000,
    isFeatured: 1,
    variants: [
      { sku: 'AD-FB-S5-WHT', size: 'Size 5', color: 'Trắng/Xanh', price: 540000, stock: 19 },
      { sku: 'AD-FB-S4-ORG', size: 'Size 4', color: 'Cam/Đen', price: 490000, stock: 8 },
    ],
  },
  {
    slug: 'tui-trong-the-thao-training',
    name: 'Túi Trống Thể Thao Chống Thấm 35L',
    categorySlug: 'bong-da-phu-kien',
    brandSlug: 'nike',
    productType: 'equipment',
    gender: 'unisex',
    shortDescription: 'Có ngăn đựng giày riêng biệt thoáng khí, chất liệu chống thấm nước nhẹ.',
    description: 'Dung tích 35L rộng rãi đựng đủ giày, quần áo, bình nước và khăn tập cho cả ngày.',
    basePrice: 680000,
    isFeatured: 0,
    variants: [
      { sku: 'NK-BAG-35L-BLK', size: '35 Lít', color: 'Đen/Xám', price: 680000, stock: 17 },
      { sku: 'NK-BAG-45L-NVY', size: '45 Lít', color: 'Xanh Navy', price: 780000, stock: 7 },
    ],
  },
  {
    slug: 'quan-jogger-the-thao-nhe',
    name: 'Quần Jogger Thể Thao Co Giãn Tech Fleece',
    categorySlug: 'ao-quan-the-thao',
    brandSlug: 'nike',
    productType: 'apparel',
    gender: 'men',
    shortDescription: 'Ống bo gọn năng động, túi khoá ép nhiệt đựng điện thoại chắc chắn khi tập luyện.',
    description: 'Chất vải nỉ công nghệ nhẹ giữ ấm vừa phải nhưng vẫn thoáng khí, phù hợp cả tập gym lẫn dạo phố thể thao.',
    basePrice: 790000,
    isFeatured: 1,
    variants: [
      { sku: 'NK-JG-M-CHR', size: 'M', color: 'Xám Than', price: 790000, stock: 14 },
      { sku: 'NK-JG-L-CHR', size: 'L', color: 'Xám Than', price: 790000, stock: 18 },
      { sku: 'NK-JG-XL-BLK', size: 'XL', color: 'Đen', price: 790000, stock: 6 },
    ],
  },
  {
    slug: 'ao-bra-the-thao-ho-tro-cao',
    name: 'Áo Bra Tập Gym & Chạy Bộ High Support',
    categorySlug: 'ao-quan-the-thao',
    brandSlug: 'adidas',
    productType: 'apparel',
    gender: 'women',
    shortDescription: 'Nâng đỡ chắc chắn cho bài tập cường độ cao, đệm mút thoáng khí tháo rời được.',
    description: 'Thiết kế lưng chéo giảm áp lực vai, chất liệu thấm hút mồ hôi nhanh giúp bạn tự tin vận động suốt buổi tập.',
    basePrice: 520000,
    isFeatured: 1,
    variants: [
      { sku: 'AD-BR-S-CRL', size: 'S', color: 'Đen/Cam San Hô', price: 520000, stock: 16 },
      { sku: 'AD-BR-M-CRL', size: 'M', color: 'Đen/Cam San Hô', price: 520000, stock: 20 },
      { sku: 'AD-BR-L-BLK', size: 'L', color: 'Đen', price: 520000, stock: 10 },
    ],
  },
  {
    slug: 'bo-quan-ao-bong-da-clb',
    name: 'Bộ Quần Áo Bóng Đá Thoáng Khí Pro Match',
    categorySlug: 'bong-da-phu-kien',
    brandSlug: 'adidas',
    productType: 'apparel',
    gender: 'men',
    shortDescription: 'Vải dệt mè mát nhẹ thoát mồ hôi nhanh, trọn bộ áo đấu và quần short đồng màu.',
    description: 'Đường may gia cố bền bỉ cho các pha tranh chấp trên sân cỏ nhân tạo 5–7 người.',
    basePrice: 420000,
    isFeatured: 1,
    variants: [
      { sku: 'AD-KIT-M-BLU', size: 'M', color: 'Xanh Dương/Trắng', price: 420000, stock: 22 },
      { sku: 'AD-KIT-L-BLU', size: 'L', color: 'Xanh Dương/Trắng', price: 420000, stock: 18 },
      { sku: 'AD-KIT-XL-BLU', size: 'XL', color: 'Xanh Dương/Trắng', price: 420000, stock: 11 },
    ],
  },
  {
    slug: 'giay-tap-gym-training-crossfit',
    name: 'Giày Tập Gym & Cross-Training Metcon',
    categorySlug: 'giay-the-thao',
    brandSlug: 'nike',
    productType: 'footwear',
    gender: 'unisex',
    shortDescription: 'Đế phẳng rộng ổn định cổ chân khi squat/deadlift, mũi giày dẻo dai hỗ trợ bật nhảy.',
    description: 'Lớp lưới thoáng khí gia cố hai bên hông giúp chịu mài mòn tốt khi tập tạ và bài tập HIIT.',
    basePrice: 2190000,
    isFeatured: 1,
    variants: [
      { sku: 'NK-MC-40-LMN', size: '40', color: 'Đen/Xanh Neon', price: 2190000, stock: 10 },
      { sku: 'NK-MC-41-LMN', size: '41', color: 'Đen/Xanh Neon', price: 2190000, stock: 13 },
      { sku: 'NK-MC-42-LMN', size: '42', color: 'Đen/Xanh Neon', price: 2190000, stock: 8 },
    ],
  },
  {
    slug: 'giay-chay-trail-dia-hinh',
    name: 'Giày Chạy Bộ Địa Hình Trail Grip X',
    categorySlug: 'giay-the-thao',
    brandSlug: 'decathlon',
    productType: 'footwear',
    gender: 'unisex',
    shortDescription: 'Đế gai sâu bám đất đá trơn trượt, mũi giày bọc cao su bảo vệ ngón chân.',
    description: 'Lý tưởng cho trekking, chạy trail đường mòn và các cung đường dốc gồ ghề cuối tuần.',
    basePrice: 1790000,
    isFeatured: 0,
    variants: [
      { sku: 'DC-TR-40-OLV', size: '40', color: 'Xanh Rêu/Cam', price: 1790000, stock: 9 },
      { sku: 'DC-TR-41-OLV', size: '41', color: 'Xanh Rêu/Cam', price: 1790000, stock: 12 },
      { sku: 'DC-TR-42-OLV', size: '42', color: 'Xanh Rêu/Cam', price: 1790000, stock: 7 },
    ],
  },
  {
    slug: 'dep-phuc-hoi-the-thao-slide',
    name: 'Dép Thể Thao Phục Hồi Sau Tập Comfort Slide',
    categorySlug: 'giay-the-thao',
    brandSlug: 'adidas',
    productType: 'footwear',
    gender: 'unisex',
    shortDescription: 'Đế EVA nguyên khối siêu êm nâng đỡ gan bàn chân sau khi chạy bộ hoặc tập nặng.',
    description: 'Chống thấm nước, dễ vệ sinh, thiết kế quai ngang tối giản dễ mang hàng ngày.',
    basePrice: 490000,
    isFeatured: 0,
    variants: [
      { sku: 'AD-SL-39-BLK', size: '39', color: 'Đen/Trắng', price: 490000, stock: 24 },
      { sku: 'AD-SL-41-BLK', size: '41', color: 'Đen/Trắng', price: 490000, stock: 20 },
      { sku: 'AD-SL-42-BLK', size: '42', color: 'Đen/Trắng', price: 490000, stock: 15 },
    ],
  },
  {
    slug: 'con-lan-tap-co-bung-ab-roller',
    name: 'Con Lăn Tập Cơ Bụng Kèm Thảm Lót Gối',
    categorySlug: 'dung-cu-tap-gym',
    brandSlug: 'lining',
    productType: 'equipment',
    gender: 'unisex',
    shortDescription: 'Bánh xe rộng bám sàn êm ái chịu tải cao, tay cầm mút chống trượt tặng kèm thảm gối.',
    description: 'Dụng cụ nhỏ gọn hiệu quả cao giúp siết cơ bụng, cơ lõi và cơ vai ngay tại nhà.',
    basePrice: 250000,
    isFeatured: 0,
    variants: [
      { sku: 'LN-AB-STD-ORG', size: 'Tiêu chuẩn', color: 'Đen/Cam', price: 250000, stock: 35 },
      { sku: 'LN-AB-PRO-BLK', size: 'Bản rộng Pro', color: 'Đen', price: 290000, stock: 18 },
    ],
  },
  {
    slug: 'ong-cau-long-long-ngong-thi-dau',
    name: 'Ống Cầu Lông Lông Ngỗng Thi Đấu (12 Quả)',
    categorySlug: 'cau-long-tennis',
    brandSlug: 'yonex',
    productType: 'equipment',
    gender: 'unisex',
    shortDescription: 'Lông ngỗng tự nhiên bay đầm, ổn định quỹ đạo và độ bền cánh tốt khi đập mạnh.',
    description: 'Đóng gói ống 12 quả bảo quản độ ẩm tiêu chuẩn, phù hợp cả tập luyện lẫn thi đấu phong trào.',
    basePrice: 340000,
    isFeatured: 1,
    variants: [
      { sku: 'YN-SH-77-WHT', size: 'Tốc độ 77 (12 quả)', color: 'Trắng', price: 340000, stock: 40 },
      { sku: 'YN-SH-76-WHT', size: 'Tốc độ 76 (12 quả)', color: 'Trắng', price: 340000, stock: 26 },
    ],
  },
  {
    slug: 'bao-vot-cau-long-2-ngan',
    name: 'Bao Vợt Cầu Lông & Tennis Chống Sốc 2 Ngăn',
    categorySlug: 'cau-long-tennis',
    brandSlug: 'yonex',
    productType: 'equipment',
    gender: 'unisex',
    shortDescription: '2 ngăn chính chứa tối đa 6 cây vợt, ngăn phụ đựng giày và phụ kiện tách biệt.',
    description: 'Lớp đệm mút dày chống va đập khung vợt, dây đeo balo êm vai tiện lợi khi di chuyển ra sân.',
    basePrice: 890000,
    isFeatured: 0,
    variants: [
      { sku: 'YN-BG-2C-NVY', size: '2 Ngăn (6 vợt)', color: 'Xanh Navy/Đen', price: 890000, stock: 14 },
      { sku: 'YN-BG-3C-BLK', size: '3 Ngăn (9 vợt)', color: 'Đen', price: 1090000, stock: 8 },
    ],
  },
];

let pool;
try {
  ({ pool } = await import('../src/config/db.js'));
  await fs.mkdir(seedImgDir, { recursive: true });

  // 1. Seed users (idempotent)
  const userIds = {};
  for (const acc of ACCOUNTS) {
    const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [acc.email]);
    if (existing.length > 0) {
      userIds[acc.email] = existing[0].id;
    } else {
      const hash = await bcrypt.hash(acc.password, 10);
      const [res] = await pool.query(
        'INSERT INTO users (email, password_hash, name, role, is_active, phone, default_address) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [acc.email, hash, acc.name, acc.role, acc.isActive, acc.phone, acc.defaultAddress],
      );
      userIds[acc.email] = res.insertId;
    }
  }

  // 2. Seed categories
  const categoryIds = {};
  for (const cat of CATEGORIES) {
    const [existing] = await pool.query('SELECT id FROM categories WHERE slug = ?', [cat.slug]);
    if (existing.length > 0) {
      categoryIds[cat.slug] = existing[0].id;
      await pool.query('UPDATE categories SET name = ?, description = ? WHERE id = ?', [
        cat.name,
        cat.description,
        existing[0].id,
      ]);
    } else {
      const [res] = await pool.query('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)', [
        cat.name,
        cat.slug,
        cat.description,
      ]);
      categoryIds[cat.slug] = res.insertId;
    }
  }

  // 3. Seed brands
  const brandIds = {};
  for (const br of BRANDS) {
    const [existing] = await pool.query('SELECT id FROM brands WHERE slug = ?', [br.slug]);
    if (existing.length > 0) {
      brandIds[br.slug] = existing[0].id;
    } else {
      const [res] = await pool.query('INSERT INTO brands (name, slug, country, description) VALUES (?, ?, ?, ?)', [
        br.name,
        br.slug,
        br.country,
        br.description,
      ]);
      brandIds[br.slug] = res.insertId;
    }
  }

  // 4. Seed products & variants (dùng ảnh thật .jpg trong server/uploads/seed)
  const variantIdsBySku = {};
  for (const prod of PRODUCTS) {
    const thumbnailUrl = `/uploads/seed/${prod.slug}.jpg`;

    let productId;
    const [existingProd] = await pool.query('SELECT id FROM products WHERE slug = ?', [prod.slug]);
    if (existingProd.length > 0) {
      productId = existingProd[0].id;
      await pool.query('UPDATE products SET thumbnail_url = ? WHERE id = ?', [thumbnailUrl, productId]);
    } else {
      const [res] = await pool.query(
        `INSERT INTO products
          (category_id, brand_id, name, slug, product_type, gender, short_description, description, thumbnail_url, base_price, is_featured)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          categoryIds[prod.categorySlug],
          brandIds[prod.brandSlug],
          prod.name,
          prod.slug,
          prod.productType,
          prod.gender,
          prod.shortDescription,
          prod.description,
          thumbnailUrl,
          prod.basePrice,
          prod.isFeatured,
        ],
      );
      productId = res.insertId;
    }

    for (const v of prod.variants) {
      const [existingVar] = await pool.query('SELECT id FROM product_variants WHERE sku = ?', [v.sku]);
      if (existingVar.length > 0) {
        variantIdsBySku[v.sku] = existingVar[0].id;
      } else {
        const [res] = await pool.query(
          'INSERT INTO product_variants (product_id, sku, size, color, price, stock) VALUES (?, ?, ?, ?, ?, ?)',
          [productId, v.sku, v.size, v.color, v.price, v.stock],
        );
        variantIdsBySku[v.sku] = res.insertId;
      }
    }
  }

  // 5. Seed sample orders (only if orders table is empty)
  const [orderCountRows] = await pool.query('SELECT COUNT(*) AS total FROM orders');
  if (Number(orderCountRows[0]?.total || 0) === 0) {
    const adminId = userIds['admin@sportshop.vn'];
    const cus1Id = userIds['customer@sportshop.vn'];
    const cus2Id = userIds['customer2@sportshop.vn'];

    const sampleOrders = [
      {
        code: 'SP-20261218-0001',
        userId: cus1Id,
        receiverName: 'Nguyễn Minh Anh',
        receiverPhone: '0912345678',
        shippingAddress: '25 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
        paymentMethod: 'bank_transfer',
        status: 'completed',
        daysAgo: 5,
        items: [
          { sku: 'NK-PEG-41-BLK', name: 'Giày Chạy Bộ Pegasus Velocity', label: '41 - Trắng/Cam', price: 2450000, qty: 1 },
          { sku: 'NK-DRI-M-BLK', name: 'Áo Thun Chạy Bộ Dri-FIT Pro', label: 'M - Đen', price: 490000, qty: 2 },
        ],
      },
      {
        code: 'SP-20261221-0002',
        userId: cus2Id,
        receiverName: 'Trần Quốc Bảo',
        receiverPhone: '0987654321',
        shippingAddress: '88 Lê Lợi, Quận 1, TP. Hồ Chí Minh',
        paymentMethod: 'cod',
        status: 'shipping',
        daysAgo: 2,
        items: [
          { sku: 'YN-AS-4U-RED', name: 'Vợt Cầu Lông Carbon Astrox Strike 4U', label: '4U (83g) - Đen/Đỏ', price: 1890000, qty: 1 },
          { sku: 'YN-CB-41-BLU', name: 'Giày Cầu Lông Sân Trong Nhà Court Blade', label: '41 - Trắng/Xanh', price: 1650000, qty: 1 },
        ],
      },
      {
        code: 'SP-20261223-0003',
        userId: cus1Id,
        receiverName: 'Nguyễn Minh Anh',
        receiverPhone: '0912345678',
        shippingAddress: '25 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
        paymentMethod: 'cod',
        status: 'pending',
        daysAgo: 0,
        items: [
          { sku: 'DC-HEX-5KG-BLK', name: 'Bộ Tạ Tay Lục Giác Bọc Cao Su (1 Cặp)', label: '5kg x 2 - Đen', price: 380000, qty: 1 },
          { sku: 'DC-MAT-8MM-NVY', name: 'Thảm Tập Yoga & Gym TPE 8mm Cao Cấp', label: '183x61cm (8mm) - Xanh Navy', price: 320000, qty: 1 },
        ],
      },
    ];

    for (const o of sampleOrders) {
      const totalAmount = o.items.reduce((s, it) => s + it.price * it.qty, 0);
      const createdExpr = `DATE_SUB(UTC_TIMESTAMP(), INTERVAL ${o.daysAgo} DAY)`;
      const [res] = await pool.query(
        `INSERT INTO orders
          (order_code, user_id, receiver_name, receiver_phone, shipping_address, payment_method, status, total_amount, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ${createdExpr}, ${createdExpr})`,
        [o.code, o.userId, o.receiverName, o.receiverPhone, o.shippingAddress, o.paymentMethod, o.status, totalAmount],
      );
      const orderId = res.insertId;
      for (const it of o.items) {
        await pool.query(
          `INSERT INTO order_items
            (order_id, variant_id, product_name_snapshot, variant_label_snapshot, unit_price, quantity, line_total)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [orderId, variantIdsBySku[it.sku], it.name, it.label, it.price, it.qty, it.price * it.qty],
        );
      }
      await pool.query(
        'INSERT INTO order_status_logs (order_id, changed_by, from_status, to_status, note) VALUES (?, ?, ?, ?, ?)',
        [orderId, o.userId, null, 'pending', 'Khách hàng đặt đơn'],
      );
      if (o.status !== 'pending') {
        await pool.query(
          'INSERT INTO order_status_logs (order_id, changed_by, from_status, to_status, note) VALUES (?, ?, ?, ?, ?)',
          [orderId, adminId, 'pending', o.status, 'Dữ liệu mẫu trạng thái xử lý'],
        );
      }
    }

    await pool.query(
      'INSERT IGNORE INTO cart_items (user_id, variant_id, quantity) VALUES (?, ?, ?)',
      [cus1Id, variantIdsBySku['AD-SH-M-BLK'], 1],
    );
  }

  console.log(`seed: hoàn tất ${PRODUCTS.length} sản phẩm với ảnh thật và tài khoản demo`);
} catch (err) {
  console.error(`[seed] thất bại: ${err.message || err.code || String(err)}`);
  process.exitCode = 1;
} finally {
  await pool?.end();
}
