import {
  BoostingSubCategory,
  CategoryMeta,
  Coupon,
  Order,
  Product,
  ProductRarity,
} from '@/types/shop';

export const CATEGORY_LIST: CategoryMeta[] = [
  { id: 'all', label: 'Tất cả', description: 'Toàn bộ sản phẩm & dịch vụ Blox Fruits' },
  { id: 'boosting', label: 'Cày Thuê', description: 'Full bảng giá cày thuê 9 danh mục' },
  { id: 'physical-fruit', label: 'Trái Vật Lý', description: 'Các trái ác quỷ vật lý trong Blox Fruits' },
  { id: 'gamepass', label: 'Gamepass & Trái VV', description: 'Gamepass & Trái Ác Quỷ Vĩnh Viễn' },
];

export const BOOSTING_GROUPS: {
  id: BoostingSubCategory;
  label: string;
  emoji: string;
}[] = [
  { id: 'beli-fag', label: 'Cày Beli hoặc Fag', emoji: '💎' },
  { id: 'sword', label: 'Kiếm', emoji: '⚔️' },
  { id: 'bounty', label: 'Săn Bounty', emoji: '👑' },
  { id: 'draco', label: 'Tộc Rồng', emoji: '🐉' },
  { id: 'melee', label: 'Melee', emoji: '🥊' },
  { id: 'fruit-v2', label: 'Trái V2 Update', emoji: '🧪' },
  { id: 'rip', label: 'Mũ Rip', emoji: '🎩' },
  { id: 'other', label: 'Dịch Vụ Khác', emoji: '⚙️' },
  { id: 'race-mas', label: 'Tộc & Thông Thạo', emoji: '🏴‍☠️' },
];

export const COUPONS: Coupon[] = [
  {
    code: 'BLOX10',
    type: 'percent',
    value: 10,
    minOrder: 50000,
    label: 'Giảm 10% cho đơn từ 50.000đ',
  },
  {
    code: 'NEWBIE',
    type: 'fixed',
    value: 20000,
    minOrder: 100000,
    label: 'Giảm 20.000đ cho đơn từ 100.000đ',
  },
  {
    code: 'PROMAX',
    type: 'fixed',
    value: 50000,
    minOrder: 300000,
    label: 'Giảm 50.000đ cho đơn từ 300.000đ',
  },
];

// Helper tạo dịch vụ Cày Thuê nhanh & nhất quán từ ảnh menu
function boost(
  id: string,
  name: string,
  subCategory: BoostingSubCategory,
  price: number,
  emoji: string,
  shortDesc: string,
  deliveryTime = '1 - 12 giờ',
  featured = false
): Product {
  return {
    id,
    game: 'blox-fruits',
    name,
    shortDesc,
    description: `${shortDesc} Cày tay 100% an toàn, không dùng hack/script. Hỗ trợ cập nhật tiến độ qua Zalo/Discord sau khi tạo đơn.`,
    category: 'boosting',
    subCategory,
    rarity: 'service',
    price,
    stock: 99,
    soldCount: 50 + (id.length * 17) % 240,
    deliveryTime,
    emoji,
    accentGradient: 'from-blue-500/20 via-sky-400/15 to-indigo-500/20',
    featured,
    requiresAccount: true,
    features: [
      'Đúng giá menu bank/VietQR',
      'Cày tay 100%, không script/hack',
      'Bảo mật tuyệt đối tài khoản',
      'Hỗ trợ 24/7 qua Zalo/Discord',
    ],
    createdAt: '2026-12-20T10:00:00Z',
  };
}

// Helper tạo Trái Vật Lý theo độ hiếm
function physicalFruit(
  slug: string,
  name: string,
  rarity: ProductRarity,
  price: number,
  emoji: string,
  featured = false
): Product {
  const gradientByRarity: Record<ProductRarity, string> = {
    common: 'from-slate-400/25 via-slate-300/15 to-slate-500/20',
    uncommon: 'from-sky-400/25 via-cyan-300/15 to-blue-400/20',
    rare: 'from-indigo-400/25 via-blue-400/15 to-violet-400/20',
    legendary: 'from-amber-400/30 via-yellow-300/20 to-orange-400/25',
    mythical: 'from-rose-500/25 via-pink-400/15 to-purple-500/25',
    service: 'from-blue-500/20 via-sky-400/15 to-indigo-500/20',
  };

  return {
    id: `fruit-${slug}`,
    game: 'blox-fruits',
    name: `Trái ${name} (Vật Lý)`,
    shortDesc: `Trái ${name} (${rarity.toUpperCase()}) giao trực tiếp qua bàn Trade.`,
    description: `Nhận ngay Trái ${name} vật lý trong Blox Fruits. Giao dịch an toàn qua bàn Trade tại Sea 2 / Sea 3 (Cafe hoặc Mansion). Không cần đưa mật khẩu tài khoản.`,
    category: 'physical-fruit',
    rarity,
    price,
    stock: rarity === 'mythical' ? 8 : rarity === 'legendary' ? 15 : 30,
    soldCount: 40 + (slug.length * 13) % 180,
    deliveryTime: '5 - 10 phút',
    emoji,
    accentGradient: gradientByRarity[rarity],
    badge: rarity === 'mythical' ? 'HIẾM' : undefined,
    featured,
    requiresAccount: false,
    features: [
      'Giao trực tiếp qua bàn Trade',
      'Không cần mật khẩu tài khoản',
      'Yêu cầu từ Sea 2 trở lên',
      'Hỗ trợ trái rác chênh lệch giá',
    ],
    createdAt: '2026-12-15T10:00:00Z',
  };
}

// Helper tạo Gamepass & Trái VV
function gamepassItem(
  id: string,
  name: string,
  rarity: ProductRarity,
  price: number,
  originalPrice: number | undefined,
  emoji: string,
  shortDesc: string,
  featured = false,
  badge?: string
): Product {
  return {
    id,
    game: 'blox-fruits',
    name,
    shortDesc,
    description: `${shortDesc} Giao trực tiếp qua tính năng Gift trong game bằng Robux sạch 100%, không cần giao mật khẩu.`,
    category: 'gamepass',
    rarity,
    price,
    originalPrice,
    stock: 20,
    soldCount: 90 + (id.length * 19) % 260,
    deliveryTime: '5 - 15 phút',
    emoji,
    accentGradient: 'from-emerald-500/20 via-cyan-500/15 to-blue-500/20',
    badge,
    featured,
    requiresAccount: false,
    features: [
      'Gift trực tiếp vào tài khoản Roblox',
      'Không cần đưa mật khẩu',
      'Robux sạch — bảo hành trọn đời',
      'Giao siêu tốc 5 - 15 phút',
    ],
    createdAt: '2026-12-10T10:00:00Z',
  };
}

// ================= 1. FULL 38 DỊCH VỤ CÀY THUÊ (TỪ ẢNH MENU) =================
export const BOOSTING_PRODUCTS: Product[] = [
  // Cày Beli hoặc Fag
  boost('boost-25m-beli', '25M Beli', 'beli-fag', 50000, '💰', 'Cày đủ 25.000.000 Beli an toàn.', '6 - 12 giờ', true),
  boost('boost-80k-fag', '80K Fag (Fragments)', 'beli-fag', 80000, '💎', 'Cày đủ 80.000 Fragments (Fag).', '6 - 18 giờ', true),

  // Kiếm
  boost('boost-tushita', 'Lấy Kiếm Tushita', 'sword', 20000, '⚔️', 'Hoàn thành nhiệm vụ & mở khóa Tushita.', '1 - 4 giờ'),
  boost('boost-yama', 'Lấy Kiếm Yama', 'sword', 20000, '🗡️', 'Đánh đủ 30 Elite Hunter & lấy Yama.', '2 - 6 giờ'),
  boost('boost-cdk', 'Lấy Kiếm CDK (Cursed Dual Katana)', 'sword', 40000, '⚔️', 'Hoàn thành full trial Yama & Tushita mở CDK.', '4 - 12 giờ', true),
  boost('boost-mo-neo', 'Lấy Mỏ Neo (Shark Anchor)', 'sword', 20000, '⚓', 'Săn Terror Shark lấy Shark Anchor.', '2 - 8 giờ'),
  boost('boost-fox-lamp', 'Lấy Fox Lamp', 'sword', 25000, '🏮', 'Đi Kitsune Shrine lấy đèn Fox Lamp.', '2 - 8 giờ'),

  // Săn Bounty
  boost('boost-bounty-1m', 'Săn 1M Bounty', 'bounty', 30000, '👑', 'Kéo thêm +1M Bounty/Honor an toàn.', '1 - 4 giờ'),
  boost('boost-bounty-10m', 'Săn 10M Bounty', 'bounty', 200000, '👑', 'Kéo thêm +10M Bounty/Honor chuẩn PvP.', '1 - 3 ngày'),
  boost('boost-bounty-30m', 'Săn 30M Bounty', 'bounty', 300000, '🏆', 'Đẩy full mốc 30M Bounty/Honor.', '2 - 5 ngày', true),

  // Tộc Rồng (Draco)
  boost('boost-draco-v1', 'Lấy Tộc Rồng V1', 'draco', 15000, '🐉', 'Mở khóa Tộc Rồng (Draco) V1.', '1 - 4 giờ'),
  boost('boost-draco-v2', 'Lấy Tộc Rồng V2', 'draco', 20000, '🐉', 'Nâng cấp Tộc Rồng lên V2.', '2 - 4 giờ'),
  boost('boost-draco-1gear', '1 Gear Tộc Rồng', 'draco', 20000, '⚙️', 'Nâng thêm 1 Gear cho Tộc Rồng V4.', '2 - 6 giờ'),
  boost('boost-draco-fullgear', 'Full Gear Tộc Rồng (Bao F)', 'draco', 70000, '🔥', 'Hoàn thiện Full Gear Tộc Rồng (bao cả Fragments).', '1 - 2 ngày', true),
  boost('boost-sung-rong', 'Lấy Súng Rồng (Dragonstorm)', 'draco', 25000, '🔫', 'Craft súng Dragonstorm tại Prehistoric Island.', '2 - 8 giờ'),
  boost('boost-full-dai', 'Lấy Full Đai (Belt)', 'draco', 40000, '🥋', 'Làm trọn bộ nhiệm vụ lấy Full Đai Dojo.', '3 - 10 giờ'),
  boost('boost-1-trung-rong', '1 Trứng Rồng (Dragon Egg)', 'draco', 9000, '🥚', 'Săn Prehistoric Island lấy 1 Trứng Rồng.', '30 - 90 phút'),
  boost('boost-kiem-rong', 'Lấy Kiếm Rồng (Dragonheart)', 'draco', 25000, '🗡️', 'Craft kiếm Dragonheart tại Dojo.', '2 - 8 giờ'),
  boost('boost-1gear-thuong', '1 Gear Tộc Thường', 'draco', 10000, '✨', 'Kéo Trial +1 Gear cho tộc thường (Angel/Shark/Cyborg...).', '1 - 3 giờ'),

  // Melee
  boost('boost-melee-batki', 'Lấy Melee Bất Kì', 'melee', 20000, '🥊', 'Cày mở khóa 1 loại Melee bất kì theo yêu cầu.', '2 - 6 giờ'),
  boost('boost-god-human', 'Lấy God Human', 'melee', 35000, '💪', 'Cày đủ điều kiện mở khóa võ God Human.', '4 - 12 giờ', true),
  boost('boost-melee-moi-full', 'Melee Mới Lấy Full (Sanguine Art)', 'melee', 40000, '🩸', 'Săn Leviathan & gom nguyên liệu lấy full Melee mới.', '6 - 24 giờ', true),

  // Trái V2 Update
  boost('boost-trai-v2', '1 Trái Lên V2', 'fruit-v2', 40000, '🧪', 'Nâng cấp thức tỉnh 1 trái ác quỷ lên V2 trọn gói.', '1 - 4 giờ'),
  boost('boost-trai-v2-raid', '1 Trái Lên V2 (Raid)', 'fruit-v2', 30000, '🔥', 'Kéo Raid thức tỉnh 1 trái ác quỷ lên V2.', '30 - 60 phút'),

  // Mũ Rip
  boost('boost-manh-guong', 'Lấy Mảnh Gương (Mirror Fractal)', 'rip', 15000, '🪞', 'Kéo Dough King lấy Mảnh Gương.', '1 - 3 giờ'),
  boost('boost-mu-rip', 'Lấy Mũ Rip (Valkyrie Helm)', 'rip', 15000, '🎩', 'Săn boss Rip_Indra lấy Mũ Rip.', '1 - 3 giờ'),
  boost('boost-manh-va-mu', 'Lấy Mảnh Và Mũ (Combo)', 'rip', 25000, '🎁', 'Combo lấy cả Mảnh Gương + Mũ Rip tiết kiệm.', '2 - 5 giờ', true),

  // Dịch vụ khác
  boost('boost-yoru-v3', 'Làm Yoru V3', 'other', 50000, '⚔️', 'Hoàn thành nhiệm vụ nâng cấp Dark Blade lên V3.', '3 - 8 giờ'),
  boost('boost-full-toc-v3', 'Full Tộc V3', 'other', 50000, '⚡', 'Nâng cấp V3 cho toàn bộ các tộc.', '4 - 12 giờ'),
  boost('boost-ao-choang-rau-den', 'Lấy Áo Choàng Râu Đen (Dark Coat)', 'other', 50000, '🧥', 'Săn Darkbeard lấy Áo Choàng Râu Đen.', '2 - 10 giờ'),
  boost('boost-5k-haki-qs', 'Cày 5K Điểm Haki Quan Sát', 'other', 20000, '👁️', 'Cày full 5.000 điểm né Haki Quan Sát.', '2 - 6 giờ'),
  boost('boost-tim-tiki', 'Lấy Tim Về Tiki (Hoặc Hydra)', 'other', 50000, '❤️', 'Đội ngũ kéo tim Leviathan về Tiki Outpost hoặc Hydra.', '2 - 12 giờ'),

  // Tộc & Thông thạo
  boost('boost-v4-full-gear', 'V4 Full Gear', 'race-mas', 40000, '👑', 'Mở khóa và nâng cấp V4 Full Gear cho tộc của bạn.', '4 - 16 giờ', true),
  boost('boost-toc-cyborg', 'Lấy Tộc Cyborg', 'race-mas', 20000, '🤖', 'Làm Law Raid lấy Core Brain mở khóa Tộc Cyborg.', '2 - 6 giờ'),
  boost('boost-toc-quy', 'Lấy Tộc Quỷ (Ghoul)', 'race-mas', 15000, '😈', 'Săn Cursed Captain lấy Hellfire Torch mở Tộc Quỷ.', '1 - 4 giờ'),
  boost('boost-mas-300', 'Cày 1 - 300 Mastery', 'race-mas', 10000, '📈', 'Cày thông thạo vũ khí/trái từ 1 lên 300 Mastery.', '30 - 90 phút'),
  boost('boost-mas-600', 'Cày 1 - 600 Mastery', 'race-mas', 20000, '🚀', 'Cày thông thạo vũ khí/trái từ 1 lên 600 Mastery.', '1 - 4 giờ'),
];

// ================= 2. FULL 42 TRÁI VẬT LÝ TRONG BLOX FRUITS (ĐÚNG THỨ TỰ ẢNH) =================
export const PHYSICAL_FRUIT_PRODUCTS: Product[] = [
  // Hàng 1
  physicalFruit('rocket', 'Rocket', 'common', 3000, '🚀'),
  physicalFruit('spin', 'Spin', 'common', 3000, '🌀'),
  physicalFruit('blade', 'Blade', 'common', 3000, '🔪'),
  physicalFruit('spring', 'Spring', 'common', 3000, '🪀'),
  physicalFruit('bomb', 'Bomb', 'common', 4000, '💣'),
  physicalFruit('smoke', 'Smoke', 'common', 4000, '💨'),

  // Hàng 2
  physicalFruit('spike', 'Spike', 'common', 4000, '🌵'),
  physicalFruit('flame', 'Flame', 'uncommon', 5000, '🔥'),
  physicalFruit('ice', 'Ice', 'uncommon', 6000, '❄️'),
  physicalFruit('sand', 'Sand', 'uncommon', 6000, '🏜️'),
  physicalFruit('dark', 'Dark', 'uncommon', 7000, '🌑'),
  physicalFruit('eagle', 'Eagle (Falcon)', 'uncommon', 5000, '🦅'),

  // Hàng 3
  physicalFruit('diamond', 'Diamond', 'uncommon', 7000, '💎'),
  physicalFruit('light', 'Light', 'rare', 9000, '✨'),
  physicalFruit('rubber', 'Rubber', 'rare', 9000, '🥊'),
  physicalFruit('ghost', 'Ghost', 'rare', 10000, '👻'),
  physicalFruit('magma', 'Magma', 'rare', 12000, '🌋'),
  physicalFruit('quake', 'Quake', 'legendary', 15000, '🌊'),

  // Hàng 4
  physicalFruit('buddha', 'Buddha', 'legendary', 29000, '🟡', true),
  physicalFruit('love', 'Love', 'legendary', 18000, '💗'),
  physicalFruit('creation', 'Creation', 'legendary', 18000, '🧱'),
  physicalFruit('spider', 'Spider', 'legendary', 18000, '🕷️'),
  physicalFruit('sound', 'Sound', 'legendary', 22000, '🎵'),
  physicalFruit('phoenix', 'Phoenix', 'legendary', 20000, '🐦‍🔥'),

  // Hàng 5
  physicalFruit('portal', 'Portal', 'legendary', 29000, '🌀', true),
  physicalFruit('lightning', 'Lightning (Rumble)', 'legendary', 29000, '⚡'),
  physicalFruit('pain', 'Pain', 'legendary', 18000, '💢'),
  physicalFruit('blizzard', 'Blizzard', 'legendary', 25000, '🌨️'),
  physicalFruit('gravity', 'Gravity', 'mythical', 25000, '☄️'),
  physicalFruit('mammoth', 'Mammoth', 'mythical', 35000, '🦣'),

  // Hàng 6
  physicalFruit('t-rex', 'T-Rex', 'mythical', 45000, '🦖'),
  physicalFruit('dough', 'Dough', 'mythical', 55000, '🍩', true),
  physicalFruit('shadow', 'Shadow', 'mythical', 30000, '🦇'),
  physicalFruit('gas', 'Gas', 'mythical', 75000, '☁️'),
  physicalFruit('spirit', 'Spirit', 'mythical', 39000, '👻'),
  physicalFruit('tiger', 'Tiger (Leopard)', 'mythical', 69000, '🐆', true),

  // Hàng 7
  physicalFruit('yeti', 'Yeti', 'mythical', 119000, '❄️', true),
  physicalFruit('magnet', 'Magnet', 'mythical', 89000, '🧲'),
  physicalFruit('venom', 'Venom', 'mythical', 39000, '☠️'),
  physicalFruit('kitsune', 'Kitsune', 'mythical', 149000, '🦊', true),
  physicalFruit('control', 'Control', 'mythical', 35000, '🔮'),
  physicalFruit('dragon', 'Dragon', 'mythical', 199000, '🐉', true),
];

// ================= 3. GAMEPASS & TRÁI VĨNH VIỄN (TRÁI VV) =================
export const GAMEPASS_AND_PERM_PRODUCTS: Product[] = [
  // Gamepasses
  gamepassItem('gp-dark-blade', 'Gamepass Dark Blade (Yoru)', 'mythical', 169000, 220000, '⚔️', 'Thanh kiếm huyền thoại Yoru, gift trực tiếp vào kho đồ.', true, 'GIẢM 23%'),
  gamepassItem('gp-fruit-notifier', 'Gamepass Fruit Notifier', 'mythical', 349000, 450000, '📡', 'Tự động báo vị trí Trái Ác Quỷ rơi trên server.', true),
  gamepassItem('gp-x2-mastery', 'Gamepass x2 Mastery', 'legendary', 79000, 110000, '📘', 'Tăng gấp đôi điểm thông thạo vĩnh viễn.', true),
  gamepassItem('gp-x2-money', 'Gamepass x2 Money', 'legendary', 79000, 110000, '💵', 'Tăng gấp đôi lượng Beli nhận được vĩnh viễn.'),
  gamepassItem('gp-fast-boats', 'Gamepass Fast Boats', 'rare', 69000, 95000, '🚤', 'Thuyền siêu tốc đi săn Sea Beast & Leviathan.'),
  gamepassItem('gp-fruit-storage', 'Gamepass +1 Fruit Storage', 'legendary', 79000, 110000, '🎒', 'Mở thêm +1 ô chứa Trái Ác Quỷ giống nhau.'),
  gamepassItem('gp-x2-boss-drops', 'Gamepass x2 Boss Drops', 'rare', 65000, 90000, '🎁', 'Tăng gấp đôi tỉ lệ rơi vật phẩm từ Boss.'),

  // Trái Vĩnh Viễn (Trái VV)
  gamepassItem('perm-kitsune', 'Trái Kitsune Vĩnh Viễn (VV)', 'mythical', 499000, 650000, '🦊', 'Trái Kitsune vĩnh viễn cực mạnh cả PvP & Farm.', true, 'HOT'),
  gamepassItem('perm-dragon', 'Trái Dragon Vĩnh Viễn (VV)', 'mythical', 549000, 720000, '🐉', 'Trái Rồng Rework vĩnh viễn sát thương diện rộng.', true, 'MỚI'),
  gamepassItem('perm-yeti', 'Trái Yeti Vĩnh Viễn (VV)', 'mythical', 429000, 560000, '❄️', 'Trái Yeti vĩnh viễn biến hình cực khủng.', true),
  gamepassItem('perm-gas', 'Trái Gas Vĩnh Viễn (VV)', 'mythical', 369000, 480000, '☁️', 'Trái Gas vĩnh viễn cực khỏe đi PvP & Raid.'),
  gamepassItem('perm-leopard', 'Trái Leopard Vĩnh Viễn (VV)', 'mythical', 389000, 499000, '🐆', 'Trái Leopard vĩnh viễn tốc độ cao, combo mượt.'),
  gamepassItem('perm-dough', 'Trái Dough Vĩnh Viễn (VV)', 'mythical', 329000, 420000, '🍩', 'Trái Dough vĩnh viễn vua combo PvP.'),
  gamepassItem('perm-portal', 'Trái Portal Vĩnh Viễn (VV)', 'legendary', 279000, 360000, '🌀', 'Trái Portal vĩnh viễn dịch chuyển khắp bản đồ.'),
  gamepassItem('perm-buddha', 'Trái Buddha Vĩnh Viễn (VV)', 'legendary', 229000, 299000, '✨', 'Trái Buddha vĩnh viễn vua farm level & Raid số 1.', true, 'BÁN CHẠY'),
  gamepassItem('perm-magma', 'Trái Magma Vĩnh Viễn (VV)', 'rare', 189000, 250000, '🌋', 'Trái Magma vĩnh viễn sát thương Sea Beast cực cao.'),
  gamepassItem('perm-light', 'Trái Light Vĩnh Viễn (VV)', 'rare', 159000, 210000, '💡', 'Trái Light vĩnh viễn bay nhanh, farm Sea 1 tuyệt vời.'),
  gamepassItem('perm-ice', 'Trái Ice Vĩnh Viễn (VV)', 'uncommon', 119000, 160000, '🧊', 'Trái Ice vĩnh viễn khống chế tốt, dễ combo PvP.'),
  gamepassItem('perm-rocket', 'Trái Rocket Vĩnh Viễn (VV)', 'common', 19000, 30000, '🚀', 'Trái Rocket vĩnh viễn giá rẻ làm trái đi chuyển.'),
];

export const INITIAL_PRODUCTS: Product[] = [
  ...BOOSTING_PRODUCTS,
  ...PHYSICAL_FRUIT_PRODUCTS,
  ...GAMEPASS_AND_PERM_PRODUCTS,
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'BX-884120',
    customerName: 'Nguyễn Minh Quân',
    contact: '0987654321 (Zalo)',
    robloxUsername: 'QuanProBF_2026',
    paymentMethod: 'bank_qr',
    couponCode: 'BLOX10',
    discountAmount: 22900,
    subtotal: 229000,
    total: 206100,
    status: 'completed',
    items: [
      {
        productId: 'perm-buddha',
        productName: 'Trái Buddha Vĩnh Viễn (VV)',
        game: 'blox-fruits',
        price: 229000,
        quantity: 1,
        category: 'gamepass',
        emoji: '✨',
      },
    ],
    createdAt: '2026-12-28T14:20:00Z',
  },
  {
    id: 'BX-884305',
    customerName: 'Trần Hoàng Nam',
    contact: 'namtran#discord',
    robloxUsername: 'NamKingSea3',
    note: 'Tộc hiện tại: Shark V3, đã mở khóa cổng đền.',
    paymentMethod: 'momo',
    discountAmount: 0,
    subtotal: 40000,
    total: 40000,
    status: 'processing',
    items: [
      {
        productId: 'boost-v4-full-gear',
        productName: 'V4 Full Gear',
        game: 'blox-fruits',
        price: 40000,
        quantity: 1,
        category: 'boosting',
        emoji: '👑',
      },
    ],
    createdAt: '2026-12-29T09:45:00Z',
  },
  {
    id: 'BX-884512',
    customerName: 'Lê Gia Huy',
    contact: '0912345678',
    robloxUsername: 'HuyKitsuneVN',
    paymentMethod: 'bank_qr',
    discountAmount: 0,
    subtotal: 149000,
    total: 149000,
    status: 'pending',
    items: [
      {
        productId: 'fruit-kitsune',
        productName: 'Trái Kitsune (Vật Lý)',
        game: 'blox-fruits',
        price: 149000,
        quantity: 1,
        category: 'physical-fruit',
        emoji: '🦊',
      },
    ],
    createdAt: '2026-12-29T16:10:00Z',
  },
];
