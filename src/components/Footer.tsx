import Link from 'next/link';
import { Gamepad2, ShieldCheck, MessageCircle, Clock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-[#D4AF37]/30 bg-[#10090E] text-[#F5E6D3]">
      <div className="mx-auto max-w-[72rem] px-4 py-10 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4AF37]/60 bg-gradient-to-br from-[#A91B25] to-[#5E0C12] text-xs font-black text-[#FFE3A0]">
                TG
              </div>
              <span className="text-base font-extrabold tracking-[-0.01em] text-[#FFE3A0]">
                Tigon <span className="text-[#D4AF37]">Shop</span>
              </span>
            </Link>
            <p className="text-[13px] leading-relaxed text-[#F5E6D3]/70">
              Nền tảng chuyên cung cấp Gamepass, Trái Ác Quỷ và dịch vụ Cày Thuê Blox Fruits
              với mức giá hấp dẫn. Giao dịch tự động 24/7 — Xuân Đinh Mùi 2027.
            </p>
            <div className="flex items-center gap-1.5 text-xs font-medium text-[#D4AF37]">
              <ShieldCheck className="h-4 w-4" />
              <span>Giao dịch an toàn & bảo hành đầy đủ</span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-[#FFD36C]">
              Danh mục chính
            </h3>
            <ul className="space-y-2 text-[13px] text-[#F5E6D3]/70">
              <li>
                <Link href="/cay-thue" className="transition hover:text-[#FFD36C]">
                  Cày thuê (Full bảng giá)
                </Link>
              </li>
              <li>
                <Link href="/vat-pham?cat=physical-fruit" className="transition hover:text-[#FFD36C]">
                  Trái vật lý (Full 41 trái)
                </Link>
              </li>
              <li>
                <Link href="/vat-pham?cat=gamepass" className="transition hover:text-[#FFD36C]">
                  Gamepass & Trái Vĩnh Viễn
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-[#FFD36C]">
              Hỗ trợ khách hàng
            </h3>
            <ul className="space-y-2 text-[13px] text-[#F5E6D3]/70">
              <li>
                <Link href="/tra-cuu" className="transition hover:text-[#FFD36C]">
                  Tra cứu đơn hàng
                </Link>
              </li>
              <li>
                <Link href="/gio-hang" className="transition hover:text-[#FFD36C]">
                  Giỏ hàng & Thanh toán Ví
                </Link>
              </li>
              <li>
                <Link href="/cay-thue#quy-trinh" className="transition hover:text-[#FFD36C]">
                  Quy trình cày thuê an toàn
                </Link>
              </li>
              <li>
                <Link href="/admin" className="transition hover:text-[#FFD36C]">
                  Quản trị hệ thống (Admin)
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-[#FFD36C]">
              Liên hệ trực tuyến
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#F5E6D3]/70">
              <li className="flex items-center gap-2">
                <MessageCircle className="h-4 w-4 shrink-0 text-[#FFD36C]" />
                <a
                  href={process.env.NEXT_PUBLIC_ZALO_URL || 'https://zalo.me/0900123456'}
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-[#FFD36C]"
                >
                  Zalo: Nhắn tin trực tiếp
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Gamepad2 className="h-4 w-4 shrink-0 text-[#FFD36C]" />
                <a
                  href={
                    process.env.NEXT_PUBLIC_DISCORD_INVITE ||
                    'https://discord.com/users/970552922091970620'
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="transition hover:text-[#FFD36C]"
                >
                  Discord: tigonshop
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <span>Hỗ trợ 08:00 – 24:00 hằng ngày</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-[#D4AF37]/20 pt-5 text-xs text-[#F5E6D3]/60 sm:flex-row">
          <p>© 2027 Tigon Shop — Chúc Mừng Năm Mới Xuân Đinh Mùi An Khang Thịnh Vượng!</p>
          <p>Không liên kết trực tiếp với Roblox Corporation.</p>
        </div>
      </div>
    </footer>
  );
}
