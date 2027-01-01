'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useShop } from '@/context/ShopContext';
import { CATEGORY_LIST } from '@/data/products';
import ProductCard from '@/components/ProductCard';
import { ProductCategory, ProductRarity } from '@/types/shop';

function ProductsContent() {
  const { products } = useShop();
  const searchParams = useSearchParams();
  const initialCat = (searchParams.get('cat') as ProductCategory | 'all') || 'all';
  const initialQuery = searchParams.get('q') || '';

  const [category, setCategory] = useState<ProductCategory | 'all'>(initialCat);
  const [gamepassSub, setGamepassSub] = useState<'all' | 'gp' | 'perm'>('all');
  const [rarity, setRarity] = useState<ProductRarity | 'all'>('all');
  const [query, setQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc'>('popular');

  useEffect(() => {
    setCategory((searchParams.get('cat') as ProductCategory | 'all') || 'all');
    setQuery(searchParams.get('q') || '');
    setGamepassSub('all');
  }, [searchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((item) => {
      if (item.category === 'physical-fruit' && item.stock <= 0) return false;
      if (category !== 'all' && item.category !== category) return false;
      if (category === 'gamepass' && gamepassSub !== 'all') {
        if (gamepassSub === 'gp' && !item.id.startsWith('gp-')) return false;
        if (gamepassSub === 'perm' && !item.id.startsWith('perm-')) return false;
      }
      if (rarity !== 'all' && item.rarity !== rarity) return false;
      if (q) {
        const hay = `${item.name} ${item.shortDesc} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else {
      list = [...list].sort((a, b) => b.soldCount - a.soldCount);
    }
    return list;
  }, [products, category, gamepassSub, rarity, query, sortBy]);

  const resetFilters = () => {
    setCategory('all');
    setGamepassSub('all');
    setRarity('all');
    setQuery('');
    setSortBy('popular');
  };

  return (
    <div className="mx-auto max-w-[72rem] px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 text-center">
        <h1 className="text-[clamp(1.25rem,2vw,1.75rem)] font-bold tracking-[-0.02em] text-slate-900">
          {category === 'gamepass'
            ? 'Kho Gamepass & Trái Vĩnh Viễn'
            : category === 'physical-fruit'
            ? 'Trái Vật Lý (Full 41 Trái Blox Fruits)'
            : category === 'boosting'
            ? 'Dịch Vụ Cày Thuê Blox Fruits'
            : 'Kho Vật Phẩm & Dịch Vụ Blox Fruits'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          Lọc nhanh giữa 3 mục: Cày Thuê, Trái Vật Lý và Gamepass & Trái Vĩnh Viễn.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="glass-card mb-6 space-y-3.5 rounded-xl p-4">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên trái ác quỷ, gamepass, pet..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
            />
          </div>

          {/* Rarity */}
          <div className="md:col-span-3">
            <select
              value={rarity}
              onChange={(e) => setRarity(e.target.value as ProductRarity | 'all')}
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value="all">Tất cả độ hiếm</option>
              <option value="mythical">Mythical</option>
              <option value="legendary">Legendary</option>
              <option value="rare">Rare</option>
              <option value="uncommon">Uncommon</option>
              <option value="common">Common</option>
              <option value="service">Dịch vụ Cày Thuê</option>
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'popular' | 'price_asc' | 'price_desc')
              }
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
            >
              <option value="popular">Bán chạy nhất</option>
              <option value="price_asc">Giá: Thấp đến Cao</option>
              <option value="price_desc">Giá: Cao đến Thấp</option>
            </select>
          </div>

          {/* Reset */}
          <div className="md:col-span-1">
            <button
              type="button"
              onClick={resetFilters}
              title="Đặt lại bộ lọc"
              className="flex h-10 w-full items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:border-blue-300 hover:text-blue-600"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="mr-1 inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Mục:
          </span>
          {CATEGORY_LIST.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                category === cat.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {cat.label}
            </button>
          ))}
          <span className="ml-auto text-xs text-slate-500">
            Hiển thị <strong className="text-slate-900">{filtered.length}</strong> sản phẩm
          </span>
        </div>

        {category === 'gamepass' && (
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
            <span className="mr-1 text-xs font-medium text-slate-500">Lọc nhanh:</span>
            {[
              { id: 'all', label: 'Tất cả Gamepass & Trái VV' },
              { id: 'gp', label: 'Chỉ Gamepass' },
              { id: 'perm', label: 'Chỉ Trái Vĩnh Viễn (VV)' },
            ].map((sub) => (
              <button
                key={sub.id}
                type="button"
                onClick={() => setGamepassSub(sub.id as 'all' | 'gp' | 'perm')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  gamepassSub === sub.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {sub.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="glass-card rounded-xl py-16 text-center">
          <div className="text-4xl">🔍</div>
          <h3 className="mt-3 text-base font-bold text-slate-900">
            Không tìm thấy sản phẩm phù hợp
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Thử đổi từ khóa hoặc bấm đặt lại bộ lọc để xem toàn bộ cửa hàng.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Xem tất cả sản phẩm
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function VatPhamPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[72rem] px-4 py-16 text-center text-slate-500">
          Đang tải danh sách vật phẩm...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
