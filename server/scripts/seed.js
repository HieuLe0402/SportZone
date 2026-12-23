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
    defaultAddress: 'Số 10 Nguyễn Trãi, Thanh Xuân, Hà Nội',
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
  { name: 'Áo & Quần Thể Thao', slug: 'ao-quan-the-thao', description: 'Áo tập gym, chạy bộ, quần short thoáng khí co giãn 4 chiều' },
  { name: 'Giày Thể Thao', slug: 'giay-the-thao', description: 'Giày chạy bộ, giày training và giày sân đa năng' },
  { name: 'Dụng Cụ Tập Gym', slug: 'dung-cu-tap-gym', description: 'Tạ tay, dây kháng lực, thảm tập yoga và phụ kiện phòng tập' },
  { name: 'Cầu Lông & Tennis', slug: 'cau-long-tennis', description: 'Vợt cầu lông carbon, ống cầu, bao vợt và quấn cán' },
  { name: 'Bóng Đá & Phụ Kiện', slug: 'bong-da-phu-kien', description: 'Bóng thi đấu, găng tay thủ môn, tất thể thao chống trượt' },
];

const BRANDS = [
  { name: 'Nike', slug: 'nike', country: 'Mỹ', description: 'Thương hiệu thể thao hiệu năng cao hàng đầu thế giới' },
  { name: 'Adidas', slug: 'adidas', country: 'Đức', description: 'Trang phục và giày thể thao công nghệ hiện đại' },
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
    svg: { bg: '#0F172A', accent: '#38BDF8', tag: 'APPAREL', icon: 'shirt' },
    variants: [
      { sku: 'NK-DRI-S-BLK', size: 'S', color: 'Đen', price: 490000, stock: 18 },
      { sku: 'NK-DRI-M-BLK', size: 'M', color: 'Đen', price: 490000, stock: 25 },
      { sku: 'NK-DRI-L-NVY', size: 'L', color: 'Xanh Navy', price: 490000, stock: 14 },
      { sku: 'NK-DRI-XL-WHT', size: 'XL', color: 'Trắng', price: 510000, stock: 0 },
    ],
  },
  {
    slug: 'quan-short-tap-gym-2-lop',
    name: 'Quần Short Tập Gym 2 Lớp Flex',
    categorySlug: 'ao-quan-the-thao',
    brandSlug: 'adidas',
    productType: 'apparel',
    gender: 'men',
    shortDescription: 'Lớp lót bó cơ bên trong chống lộ, túi khoá kéo đựng điện thoại an toàn.',
    description: 'Phù hợp cho tập tạ, HIIT và chạy bộ. Cạp chun co giãn chắc chắn cùng lỗ thoáng khí laser hai bên hông.',
    basePrice: 450000,
    isFeatured: 1,
    svg: { bg: '#1E293B', accent: '#F97316', tag: 'GYM WEAR', icon: 'shorts' },
    variants: [
      { sku: 'AD-SH-M-BLK', size: 'M', color: 'Đen', price: 450000, stock: 20 },
      { sku: 'AD-SH-L-GRY', size: 'L', color: 'Xám Than', price: 450000, stock: 16 },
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
    description: 'Form dáng trẻ trung với dải phản quang ở tay áo hỗ trợ chạy bộ buổi tối an toàn.',
    basePrice: 980000,
    isFeatured: 0,
    svg: { bg: '#0F766E', accent: '#99F6E4', tag: 'OUTERWEAR', icon: 'jacket' },
    variants: [
      { sku: 'NK-WR-S-MNT', size: 'S', color: 'Xanh Bạc Hà', price: 980000, stock: 10 },
      { sku: 'NK-WR-M-BLK', size: 'M', color: 'Đen', price: 980000, stock: 12 },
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
    svg: { bg: '#1D4ED8', accent: '#FBBF24', tag: 'RUNNING', icon: 'shoe' },
    variants: [
      { sku: 'NK-PEG-40-WHT', size: '40', color: 'Trắng/Cam', price: 2450000, stock: 9 },
      { sku: 'NK-PEG-41-BLK', size: '41', color: 'Đen/Xanh', price: 2450000, stock: 15 },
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
    shortDescription: 'Đế non-marking chống trượt sân thảm, đệm gót giảm chấn khi bật nhảy.',
    description: 'Ôm gọn cổ chân hạn chế lật cổ chân khi di chuyển ngang tốc độ cao.',
    basePrice: 1650000,
    isFeatured: 1,
    svg: { bg: '#7C2D12', accent: '#FB923C', tag: 'COURT', icon: 'shoe' },
    variants: [
      { sku: 'YN-CB-39-RED', size: '39', color: 'Đỏ/Trắng', price: 1650000, stock: 11 },
      { sku: 'YN-CB-41-BLU', size: '41', color: 'Xanh Dương', price: 1650000, stock: 14 },
      { sku: 'YN-CB-42-BLU', size: '42', color: 'Xanh Dương', price: 1650000, stock: 6 },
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
    svg: { bg: '#334155', accent: '#34D399', tag: 'STRENGTH', icon: 'dumbbell' },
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
    svg: { bg: '#4C1D95', accent: '#C4B5FD', tag: 'YOGA', icon: 'mat' },
    variants: [
      { sku: 'DC-MAT-8MM-NVY', size: '183x61cm (8mm)', color: 'Xanh Navy', price: 320000, stock: 30 },
      { sku: 'DC-MAT-8MM-PRP', size: '183x61cm (8mm)', color: 'Tím Pastel', price: 320000, stock: 15 },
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
    svg: { bg: '#111827', accent: '#EF4444', tag: 'BADMINTON', icon: 'racket' },
    variants: [
      { sku: 'YN-AS-4U-RED', size: '4U (83g)', color: 'Đen/Đỏ', price: 1890000, stock: 10 },
      { sku: 'YN-AS-3U-BLU', size: '3U (88g)', color: 'Đen/Xanh', price: 1950000, stock: 5 },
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
    svg: { bg: '#065F46', accent: '#FCD34D', tag: 'RESISTANCE', icon: 'band' },
    variants: [
      { sku: 'LN-BND-SET5-MLT', size: 'Bộ 5 dây', color: 'Nhiều màu', price: 290000, stock: 28 },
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
    svg: { bg: '#1E3A8A', accent: '#60A5FA', tag: 'FOOTBALL', icon: 'ball' },
    variants: [
      { sku: 'AD-FB-S5-WHT', size: 'Size 5', color: 'Trắng/Xanh', price: 540000, stock: 19 },
      { sku: 'AD-FB-S4-ORG', size: 'Size 4', color: 'Cam/Đen', price: 490000, stock: 8 },
    ],
  },
];

function buildProductSvg({ bg, accent, tag, icon }, title) {
  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').slice(0, 28);
  const shapes = {
    shirt: `<path d="M150 95 L185 80 L215 80 L250 95 L275 130 L248 150 L232 135 L232 230 L168 230 L168 135 L152 150 L125 130 Z" fill="${accent}" opacity="0.92"/>`,
    shorts: `<path d="M148 95 L252 95 L268 215 L215 215 L200 155 L185 215 L132 215 Z" fill="${accent}" opacity="0.92"/>`,
    jacket: `<path d="M145 92 L182 78 L218 78 L255 92 L278 155 L250 165 L234 128 L234 232 L166 232 L166 128 L150 165 L122 155 Z" fill="${accent}" opacity="0.92"/><line x1="200" y1="84" x2="200" y2="232" stroke="${bg}" stroke-width="4"/>`,
    shoe: `<path d="M120 190 Q145 135 190 135 L220 165 Q255 168 282 185 Q286 205 268 210 L125 210 Q112 206 120 190 Z" fill="${accent}" opacity="0.95"/><rect x="118" y="206" width="164" height="14" rx="7" fill="#FFFFFF" opacity="0.85"/>`,
    dumbbell: `<rect x="135" y="148" width="130" height="16" rx="8" fill="#E2E8F0"/><rect x="112" y="116" width="32" height="80" rx="8" fill="${accent}"/><rect x="256" y="116" width="32" height="80" rx="8" fill="${accent}"/>`,
    mat: `<rect x="122" y="115" width="156" height="92" rx="14" fill="${accent}" opacity="0.88"/><circle cx="148" cy="161" r="22" fill="${bg}" opacity="0.45"/><circle cx="148" cy="161" r="10" fill="#FFFFFF" opacity="0.7"/>`,
    racket: `<ellipse cx="200" cy="132" rx="46" ry="58" fill="none" stroke="${accent}" stroke-width="10"/><line x1="200" y1="190" x2="200" y2="245" stroke="#E2E8F0" stroke-width="10" stroke-linecap="round"/><line x1="168" y1="115" x2="232" y2="115" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="2"/><line x1="162" y1="145" x2="238" y2="145" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="2"/><line x1="200" y1="80" x2="200" y2="184" stroke="#FFFFFF" stroke-opacity="0.4" stroke-width="2"/>`,
    band: `<rect x="126" y="120" width="148" height="22" rx="11" fill="${accent}"/><rect x="138" y="154" width="124" height="22" rx="11" fill="#FFFFFF" opacity="0.85"/><rect x="150" y="188" width="100" height="22" rx="11" fill="${accent}" opacity="0.75"/>`,
    ball: `<circle cx="200" cy="156" r="62" fill="#FFFFFF" opacity="0.95"/><polygon points="200,126 226,145 216,176 184,176 174,145" fill="${bg}"/><circle cx="200" cy="156" r="62" fill="none" stroke="${accent}" stroke-width="6"/>`,
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="#020617"/>
    </linearGradient>
  </defs>
  <rect width="400" height="300" fill="url(#g)"/>
  <circle cx="335" cy="50" r="80" fill="${accent}" opacity="0.12"/>
  <rect x="24" y="22" width="106" height="26" rx="13" fill="${accent}" opacity="0.22"/>
  <text x="77" y="39" fill="${accent}" font-family="system-ui,sans-serif" font-size="11" font-weight="700" text-anchor="middle" letter-spacing="1">${tag}</text>
  ${shapes[icon] || shapes.shirt}
  <text x="200" y="274" fill="#E2E8F0" font-family="system-ui,sans-serif" font-size="14" font-weight="600" text-anchor="middle">${safeTitle}</text>
</svg>`;
}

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

  // 4. Seed products, SVG images & variants
  const variantIdsBySku = {};
  for (const prod of PRODUCTS) {
    const imgFile = `${prod.slug}.svg`;
    await fs.writeFile(path.join(seedImgDir, imgFile), buildProductSvg(prod.svg, prod.name), 'utf8');
    const thumbnailUrl = `/uploads/seed/${imgFile}`;

    let productId;
    const [existingProd] = await pool.query('SELECT id FROM products WHERE slug = ?', [prod.slug]);
    if (existingProd.length > 0) {
      productId = existingProd[0].id;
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
          { sku: 'NK-PEG-41-BLK', name: 'Giày Chạy Bộ Pegasus Velocity', label: '41 - Đen/Xanh', price: 2450000, qty: 1 },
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
          { sku: 'YN-CB-41-BLU', name: 'Giày Cầu Lông Sân Trong Nhà Court Blade', label: '41 - Xanh Dương', price: 1650000, qty: 1 },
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

    // Seed 1 cart item for customer@sportshop.vn so cart badge is visible immediately
    await pool.query(
      'INSERT IGNORE INTO cart_items (user_id, variant_id, quantity) VALUES (?, ?, ?)',
      [cus1Id, variantIdsBySku['AD-SH-M-BLK'], 1],
    );
  }

  console.log('seed: hoàn tất dữ liệu mẫu SportShop (admin@sportshop.vn / Admin@12345, customer@sportshop.vn / Customer@12345)');
} catch (err) {
  console.error(`[seed] thất bại: ${err.message || err.code || String(err)}`);
  process.exitCode = 1;
} finally {
  await pool?.end();
}
