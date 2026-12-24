import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Dumbbell, Mail, MapPin, MessageCircle, Phone, Send, X } from 'lucide-react';
import { useToast } from '../context/ToastContext.jsx';

const POLICIES = [
  {
    key: 'buy',
    label: 'Hướng dẫn mua hàng',
    content: 'Chọn sản phẩm, chọn đúng Size/Màu sắc còn hàng, bấm "Thêm vào giỏ" hoặc "Mua ngay", điền thông tin giao hàng và bấm "Xác nhận đặt hàng". Hệ thống sẽ kiểm tra và giữ tồn kho tức thì cho bạn.',
  },
  {
    key: 'size',
    label: 'Hướng dẫn chọn size',
    content: 'Áo/Quần: S (48–56kg), M (57–65kg), L (66–74kg), XL (75–85kg). Giày thể thao: đo chiều dài bàn chân (cm) và chọn size từ 39 đến 43 chuẩn form Việt Nam/Quốc tế.',
  },
  {
    key: 'payment',
    label: 'Chính sách thanh toán',
    content: 'SportZone hỗ trợ thanh toán tiền mặt khi nhận hàng (COD) và chuyển khoản ngân hàng qua mã đơn hàng. Mọi giao dịch đều có hoá đơn và mã đơn SP-... để tra cứu.',
  },
  {
    key: 'shipping',
    label: 'Chính sách vận chuyển',
    content: 'Miễn phí giao hàng toàn quốc cho mọi đơn hàng đặt trực tuyến. Thời gian giao hàng dự kiến 1–2 ngày tại nội thành Hà Nội/TP.HCM và 2–4 ngày tại các tỉnh thành khác.',
  },
  {
    key: 'warranty',
    label: 'Chính sách đổi trả - bảo hành',
    content: 'Hỗ trợ đổi size miễn phí trong 7 ngày nếu sản phẩm còn nguyên tem mác. Dụng cụ thể thao bảo hành chính hãng 6–12 tháng theo từng dòng sản phẩm.',
  },
  {
    key: 'store-return',
    label: 'Chính sách đổi trả tại cửa hàng',
    content: 'Khách hàng có thể mang sản phẩm kèm hoá đơn/mã đơn hàng trực tiếp tới showroom Hà Nội hoặc TP. Hồ Chí Minh trong vòng 7 ngày để được kiểm tra và đổi size ngay tại quầy.',
  },
  {
    key: 'privacy',
    label: 'Chính sách bảo mật',
    content: 'Thông tin cá nhân, số điện thoại và địa chỉ giao hàng của khách hàng được mã hoá và chỉ phục vụ mục đích xử lý đơn hàng tại SportZone.',
  },
];

const ABOUT_ITEMS = [
  {
    key: 'about',
    label: 'Giới thiệu',
    content: 'SportZone là hệ thống bán lẻ trang thiết bị, giày dép và thời trang thể thao chính hãng dành cho người yêu vận động tại Việt Nam.',
  },
  {
    key: 'contact',
    label: 'Liên hệ',
    content: 'Hotline CSKH: 1900 633 083 (8:00 - 22:00 hàng ngày). Email: support@sportzone.vn. Showroom: Tầng 2, Toà nhà Handiresco, Số 31 Lê Văn Lương, Thanh Xuân, Hà Nội.',
  },
  {
    key: 'stores',
    label: 'Hệ thống cửa hàng',
    content: 'Cơ sở 1: Số 31 Lê Văn Lương, Thanh Xuân, Hà Nội. Cơ sở 2: Số 88 Lê Lợi, Quận 1, TP. Hồ Chí Minh.',
  },
  {
    key: 'terms',
    label: 'Điều khoản và điều kiện',
    content: 'Khách hàng vui lòng kiểm tra kỹ thông tin đơn hàng trước khi xác nhận. Đơn hàng ở trạng thái "Chờ xác nhận" có thể tự huỷ trực tiếp trên website.',
  },
  {
    key: 'agency',
    label: 'Tuyển đại lý',
    content: 'Liên hệ hợp tác phân phối sỉ thiết bị phòng tập và thời trang thể thao qua email support@sportzone.vn.',
  },
];

export default function Footer() {
  const toast = useToast();
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [infoModal, setInfoModal] = useState(null);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    toast.success(`Đã đăng ký nhận ưu đãi qua email ${newsletterEmail.trim()}`);
    setNewsletterEmail('');
  };

  return (
    <>
      <footer className="mt-12 bg-[#262626] text-slate-300">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-12">
          {/* Cột 1: Thương hiệu, Địa chỉ, Liên hệ, Bộ Công Thương */}
          <div className="space-y-4 lg:col-span-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-400 text-slate-900 shadow-sm">
                <Dumbbell className="h-5 w-5" />
              </div>
              <span className="text-2xl font-black italic tracking-tight text-amber-400">
                SPORT <span className="text-white">ZONE</span>
              </span>
            </Link>

            <div className="space-y-2.5 text-sm leading-relaxed text-slate-300">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  Địa chỉ: CH2.2, Tầng 2, Tòa nhà Handiresco, Số 31 Lê Văn Lương, Phường Thanh Xuân, TP. Hà Nội
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Số điện thoại: 1900 633 083 (8:00 - 22:00)</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-amber-400" />
                <span>Email: support@sportzone.vn</span>
              </p>
            </div>

            {/* Badge Đã thông báo Bộ Công Thương */}
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/60 bg-sky-500/10 px-3.5 py-1.5">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-xs font-black text-white">
                ✓
              </span>
              <div className="leading-tight">
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-sky-300">Đã thông báo</p>
                <p className="text-[9px] font-bold uppercase text-rose-400">Bộ Công Thương</p>
              </div>
            </div>
          </div>

          {/* Cột 2: Chính sách */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Chính sách</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {POLICIES.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => setInfoModal(item)}
                    className="text-left text-slate-300 transition hover:text-amber-400"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột 3: Về chúng tôi */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Về chúng tôi</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {ABOUT_ITEMS.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => setInfoModal(item)}
                    className="text-left text-slate-300 transition hover:text-amber-400"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột 4: Phương thức thanh toán & Đăng ký nhận tin */}
          <div className="space-y-5 lg:col-span-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Phương thức thanh toán</h3>
              <div className="mt-3 inline-flex flex-wrap items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs font-extrabold shadow-xs">
                <span className="rounded bg-emerald-600 px-2 py-0.5 text-white">COD</span>
                <span className="rounded bg-orange-500 px-2 py-0.5 text-white">Mastercard</span>
                <span className="rounded bg-blue-800 px-2 py-0.5 italic text-white">VISA</span>
                <span className="rounded bg-sky-600 px-2 py-0.5 text-white">VNPAY</span>
                <span className="rounded bg-indigo-700 px-2 py-0.5 text-white">ATM</span>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">Đăng ký nhận tin</h3>
              <p className="mt-2 text-xs text-slate-300">Bạn muốn nhận khuyến mãi đặc biệt? Đăng ký ngay.</p>
              <form onSubmit={handleSubscribe} className="mt-3 flex overflow-hidden rounded-full bg-white p-1 shadow-xs">
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Nhập địa chỉ email"
                  className="min-w-0 flex-1 px-3.5 py-1.5 text-sm text-slate-900 outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-full bg-neutral-800 px-4 py-1.5 text-xs font-bold text-white transition hover:bg-orange-500"
                >
                  <Send className="h-3 w-3" />
                  Đăng ký
                </button>
              </form>

              <div className="mt-4 flex items-center gap-2.5">
                {[
                  { name: 'Facebook', short: 'f', bg: 'bg-blue-600' },
                  { name: 'Zalo', short: 'Zalo', bg: 'bg-sky-500' },
                  { name: 'Instagram', short: 'IG', bg: 'bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600' },
                  { name: 'YouTube', short: '▶', bg: 'bg-red-600' },
                  { name: 'TikTok', short: '♪', bg: 'bg-black border border-white/20' },
                ].map((s) => (
                  <button
                    key={s.name}
                    type="button"
                    onClick={() => toast.success(`Kết nối ${s.name}: SportZone Official`)}
                    title={s.name}
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold text-white transition hover:scale-110 ${s.bg}`}
                  >
                    {s.short}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 bg-[#1f1f1f] py-4 text-xs text-slate-400">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
            <p>
              © 2026 SportZone Việt Nam · Hệ thống phân phối trang thiết bị &amp; thời trang thể thao chính hãng.
            </p>
            <p>Địa chỉ: Số 31 Lê Văn Lương, Thanh Xuân, Hà Nội · Hotline: 1900 633 083</p>
          </div>
        </div>
      </footer>

      {/* Nút liên hệ nhanh & cuộn lên đầu trang */}
      <div className="fixed bottom-5 right-5 z-30 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          title="Lên đầu trang"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-800/90 text-white shadow-lg transition hover:bg-orange-500"
        >
          <ArrowUp className="h-4 w-4" />
        </button>
        <a
          href="tel:1900633083"
          title="Gọi Hotline 1900 633 083"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-600 text-white shadow-lg transition hover:scale-105"
        >
          <Phone className="h-4 w-4" />
        </a>
        <button
          type="button"
          onClick={() => setInfoModal(ABOUT_ITEMS[1])}
          title="Hỗ trợ trực tuyến"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500 text-white shadow-lg transition hover:scale-105"
        >
          <MessageCircle className="h-4 w-4" />
        </button>
      </div>

      {/* Modal xem nhanh chính sách / thông tin shop */}
      {infoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 text-slate-900 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-extrabold">{infoModal.label}</h3>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">{infoModal.content}</p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-500"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
