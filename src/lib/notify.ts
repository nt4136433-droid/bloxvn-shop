import { Order } from '@/types/shop';
import { formatVND, PAYMENT_METHOD_LABELS } from './format';

/**
 * Gửi thông báo đơn hàng mới về Discord Webhook (nếu đã cấu hình DISCORD_WEBHOOK_URL).
 * Không ném lỗi ra ngoài để tránh ảnh hưởng tới luồng đặt hàng của khách.
 */
export async function notifyNewOrderDiscord(order: Order): Promise<void> {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL?.trim();
  if (!webhookUrl) return;

  const itemsText = order.items
    .map(
      (i) =>
        `• ${i.emoji} **${i.productName}** ×${i.quantity} — ${formatVND(
          i.price * i.quantity
        )}`
    )
    .join('\n');

  const payload = {
    username: 'BloxVN Shop Bot',
    embeds: [
      {
        title: `🛒 Đơn hàng mới: ${order.id}`,
        color: 0x2563eb,
        fields: [
          {
            name: '👤 Khách hàng',
            value: `${order.customerName}\n📞 ${order.contact}`,
            inline: true,
          },
          {
            name: '🎮 Roblox Username',
            value: `\`${order.robloxUsername}\``,
            inline: true,
          },
          {
            name: '💳 Thanh toán',
            value: `${PAYMENT_METHOD_LABELS[order.paymentMethod]}\nTổng: **${formatVND(
              order.total
            )}**`,
            inline: true,
          },
          {
            name: '📦 Sản phẩm / Dịch vụ',
            value: itemsText || 'Không có sản phẩm',
            inline: false,
          },
          ...(order.note
            ? [
                {
                  name: '📝 Ghi chú',
                  value: order.note,
                  inline: false,
                },
              ]
            : []),
        ],
        footer: {
          text: 'BloxVN.com • Thông báo tự động',
        },
        timestamp: order.createdAt,
      },
    ],
  };

  try {
    await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error('Discord webhook notify failed:', error);
  }
}
