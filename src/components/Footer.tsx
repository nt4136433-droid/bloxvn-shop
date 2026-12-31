import Link from 'next/link';
import { Gamepad2, ShieldCheck, MessageCircle, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-[72rem] px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[7px] border border-blue-600/35 bg-blue-600/10 text-blue-600">
                <Gamepad2 className="h-[18px] w-[18px]" />
              </div>
              <span className="text-base font-semibold tracking-[-0.01em] text-slate-900">
                Shop <span className="text-blue-600">Tygon</span>
              </span>
            </Link>
            <p className="text-[13px] leading-relaxed text-slate-500">
              Nền tảng chuyên cung cấp Gamepass, Trái Ác Quỷ và dịch vụ Cày Thuê Blox Fruits
              với mức giá hấp dẫn. Giao dịch tự động 24/7 — nhanh chóng, tiện lợi, an tâm.
            </p>
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
              <ShieldCheck className="h-4 w-4" />
              <span>Giao dịch an toàn & bảo hành đầy đủ</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-slate-900">
              Danh mục chính
            </h3>
            <ul className="space-y-2 text-[13px] text-slate-500">
              <li>
                <Link href="/cay-thue" className="hover:text-blue-600">
                  Cày thuê (Full bảng giá)
                </Link>
              </li>
              <li>
                <Link href="/vat-pham?cat=physical-fruit" className="hover:text-blue-600">
                  Trái vật lý (Full 41 trái)
                </Link>
              </li>
              <li>
                <Link href="/vat-pham?cat=gamepass" className="hover:text-blue-600">
                  Gamepass & Trái Vĩnh Viễn
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-slate-900">
              Hỗ trợ khách hàng
            </h3>
            <ul className="space-y-2 text-[13px] text-slate-500">
              <li>
                <Link href="/tra-cuu" className="hover:text-blue-600">
                  Tra cứu đơn hàng
                </Link>
              </li>
              <li>
                <Link href="/gio-hang" className="hover:text-blue-600">
                  Giỏ hàng & Thanh toán VietQR
                </Link>
              </li>
              <li>
                <Link href="/cay-thue#quy-trinh" className="hover:text-blue-600">
                  Quy trình cày thuê an toàn
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-blue-600">
                  Quản trị hệ thống (Admin)
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-slate-900">
              Liên hệ trực tuyến
            </h3>
            <ul className="space-y-2.5 text-[13px] text-slate-500">
              <li className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 shrink-0 text-blue-600" />
                <span>Zalo / Hotline: 0900.123.456</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>Hỗ trợ 08:00 – 24:00 hằng ngày</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 Shop Tygon — Gamepass, Trái Ác Quỷ & Cày Thuê Blox Fruits.</p>
          <p>Không liên kết trực tiếp với Roblox Corporation.</p>
        </div>
      </div>
    </footer>
  );
}
