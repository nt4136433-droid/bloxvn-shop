import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  CATEGORY_LABELS,
  formatVND,
  Product,
  ProductCategory,
  ProductRarity,
} from '../types';

interface ProductsScreenProps {
  products: Product[];
  refreshing: boolean;
  onRefresh: () => void;
  onCreateProduct: (p: Partial<Product>) => Promise<void>;
  onUpdateProduct: (id: string, p: Partial<Product>) => Promise<void>;
  onDeleteProduct: (id: string) => Promise<void>;
}

const CAT_TABS: { id: ProductCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'boosting', label: 'Cày Thuê' },
  { id: 'physical-fruit', label: 'Trái Vật Lý' },
  { id: 'gamepass', label: 'Gamepass/VV' },
];

export default function ProductsScreen({
  products,
  refreshing,
  onRefresh,
  onCreateProduct,
  onUpdateProduct,
  onDeleteProduct,
}: ProductsScreenProps) {
  const [category, setCategory] = useState<ProductCategory | 'all'>('all');
  const [search, setSearch] = useState('');

  // Modal state
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🔥');
  const [formCat, setFormCat] = useState<ProductCategory>('gamepass');
  const [formRarity, setFormRarity] = useState<ProductRarity>('mythical');
  const [price, setPrice] = useState('99000');
  const [stock, setStock] = useState('10');
  const [shortDesc, setShortDesc] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (category !== 'all' && p.category !== category) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, category, search]);

  const openCreate = () => {
    setEditingId(null);
    setName('');
    setEmoji('🔥');
    setFormCat('gamepass');
    setFormRarity('mythical');
    setPrice('99000');
    setStock('10');
    setShortDesc('');
    setModalVisible(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setEmoji(p.emoji);
    setFormCat(p.category);
    setFormRarity(p.rarity);
    setPrice(String(p.price));
    setStock(String(p.stock));
    setShortDesc(p.shortDesc);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên sản phẩm.');
      return;
    }
    const payload: Partial<Product> = {
      game: 'blox-fruits',
      name: name.trim(),
      emoji: emoji.trim() || '🎁',
      category: formCat,
      rarity: formRarity,
      price: Math.max(0, Number(price) || 0),
      stock: Math.max(0, Number(stock) || 0),
      shortDesc: shortDesc.trim() || 'Sản phẩm Blox Fruits giao nhanh.',
      requiresAccount: formCat === 'boosting',
    };

    if (editingId) {
      await onUpdateProduct(editingId, payload);
    } else {
      await onCreateProduct(payload);
    }
    setModalVisible(false);
  };

  const confirmDelete = (p: Product) => {
    Alert.alert('Xóa sản phẩm', `Bạn chắc chắn muốn xóa "${p.name}"?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => onDeleteProduct(p.id),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <View style={styles.searchRow}>
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={16} color="#94A3B8" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Tìm sản phẩm..."
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
            />
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Thêm</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.tabsRow}>
          {CAT_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setCategory(tab.id)}
                style={[styles.tabPill, active && styles.tabPillActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563EB']} />
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.emojiBox}>
              <Text style={styles.emojiText}>{item.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.prodName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.prodMeta}>
                {CATEGORY_LABELS[item.category]} • Kho: {item.stock} • Đã bán:{' '}
                {item.soldCount}
              </Text>
              <Text style={styles.prodPrice}>{formatVND(item.price)}</Text>
            </View>
            <View style={styles.iconActions}>
              <TouchableOpacity
                style={styles.editIconBtn}
                onPress={() => openEdit(item)}
              >
                <Ionicons name="create-outline" size={18} color="#2563EB" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.delIconBtn}
                onPress={() => confirmDelete(item)}
              >
                <Ionicons name="trash-outline" size={18} color="#E11D48" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? 'Sửa sản phẩm' : 'Thêm sản phẩm mới'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={22} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalBody}>
              <Text style={styles.fieldLabel}>Tên sản phẩm *</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="VD: Trái Kitsune (Vật Lý)"
                style={styles.input}
              />

              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>Giá bán (VNĐ)</Text>
                  <TextInput
                    value={price}
                    onChangeText={setPrice}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>
                <View style={{ width: 90 }}>
                  <Text style={styles.fieldLabel}>Tồn kho</Text>
                  <TextInput
                    value={stock}
                    onChangeText={setStock}
                    keyboardType="numeric"
                    style={styles.input}
                  />
                </View>
                <View style={{ width: 70 }}>
                  <Text style={styles.fieldLabel}>Emoji</Text>
                  <TextInput
                    value={emoji}
                    onChangeText={setEmoji}
                    style={[styles.input, { textAlign: 'center' }]}
                  />
                </View>
              </View>

              <Text style={styles.fieldLabel}>Mục</Text>
              <View style={styles.chipsRow}>
                {(['gamepass', 'physical-fruit', 'boosting'] as ProductCategory[]).map(
                  (c) => (
                    <TouchableOpacity
                      key={c}
                      onPress={() => setFormCat(c)}
                      style={[
                        styles.chip,
                        formCat === c && styles.chipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          formCat === c && styles.chipTextActive,
                        ]}
                      >
                        {CATEGORY_LABELS[c]}
                      </Text>
                    </TouchableOpacity>
                  )
                )}
              </View>

              <Text style={styles.fieldLabel}>Mô tả ngắn</Text>
              <TextInput
                value={shortDesc}
                onChangeText={setShortDesc}
                placeholder="Mô tả nhanh về sản phẩm..."
                style={styles.input}
              />

              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>
                  {editingId ? 'Lưu thay đổi' : 'Tạo sản phẩm'}
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F5F7' },
  topBar: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    gap: 10,
  },
  searchRow: { flexDirection: 'row', gap: 8 },
  searchWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 40,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13, color: '#0F172A' },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingHorizontal: 12,
    gap: 4,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  tabsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tabPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
  },
  tabPillActive: { backgroundColor: '#0F172A' },
  tabText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  tabTextActive: { color: '#FFFFFF' },
  listContent: { padding: 12, gap: 8, paddingBottom: 28 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
  },
  emojiBox: {
    width: 46,
    height: 46,
    borderRadius: 10,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: { fontSize: 22 },
  prodName: { fontSize: 14, fontWeight: '700', color: '#0F172A' },
  prodMeta: { fontSize: 11.5, color: '#64748B', marginTop: 2 },
  prodPrice: { fontSize: 13.5, fontWeight: '800', color: '#E11D48', marginTop: 2 },
  iconActions: { flexDirection: 'row', gap: 6 },
  editIconBtn: {
    padding: 7,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
  },
  delIconBtn: {
    padding: 7,
    borderRadius: 8,
    backgroundColor: '#FFF1F2',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '85%',
    padding: 18,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  modalBody: { gap: 10, paddingBottom: 20 },
  fieldLabel: { fontSize: 12, fontWeight: '600', color: '#475569' },
  input: {
    height: 42,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  row2: { flexDirection: 'row', gap: 8 },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  chipActive: { borderColor: '#2563EB', backgroundColor: '#EFF6FF' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  chipTextActive: { color: '#2563EB' },
  saveBtn: {
    marginTop: 8,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
});
