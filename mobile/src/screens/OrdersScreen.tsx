import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  formatShortDate,
  formatVND,
  Order,
  ORDER_STATUS_LABELS,
  OrderStatus,
} from '../types';

interface OrdersScreenProps {
  orders: Order[];
  refreshing: boolean;
  onRefresh: () => void;
  onUpdateStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onDeleteOrder: (orderId: string) => Promise<void>;
}

const STATUS_TABS: { id: OrderStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'pending', label: 'Chờ duyệt' },
  { id: 'processing', label: 'Đang cày' },
  { id: 'completed', label: 'Đã hoàn thành' },
  { id: 'cancelled', label: 'Hủy' },
];

const STATUS_COLORS: Record<OrderStatus, { bg: string; text: string }> = {
  pending: { bg: '#FEF3C7', text: '#B45309' },
  processing: { bg: '#DBEAFE', text: '#1D4ED8' },
  completed: { bg: '#D1FAE5', text: '#047857' },
  cancelled: { bg: '#FFE4E6', text: '#BE123C' },
};

export default function OrdersScreen({
  orders,
  refreshing,
  onRefresh,
  onUpdateStatus,
  onDeleteOrder,
}: OrdersScreenProps) {
  const [filter, setFilter] = useState<OrderStatus | 'all'>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (filter !== 'all' && o.status !== filter) return false;
      if (q) {
        const hay = `${o.id} ${o.customerName} ${o.robloxUsername} ${o.contact}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, filter, search]);

  const confirmDelete = (orderId: string) => {
    Alert.alert('Xóa đơn hàng', `Bạn chắc chắn muốn xóa đơn ${orderId}?`, [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Xóa',
        style: 'destructive',
        onPress: () => onDeleteOrder(orderId),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Search & Filter Header */}
      <View style={styles.topBar}>
        <View style={styles.searchWrap}>
          <Ionicons name="search" size={16} color="#94A3B8" />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Tìm mã đơn, tên khách, username Roblox..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
          />
        </View>

        <View style={styles.tabsRow}>
          {STATUS_TABS.map((tab) => {
            const active = filter === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setFilter(tab.id)}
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
        ListEmptyComponent={
          <Text style={styles.emptyText}>Không có đơn hàng nào phù hợp.</Text>
        }
        renderItem={({ item }) => {
          const badge = STATUS_COLORS[item.status];
          return (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <View>
                  <Text style={styles.orderId}>{item.id}</Text>
                  <Text style={styles.dateText}>{formatShortDate(item.createdAt)}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                  <Text style={[styles.statusBadgeText, { color: badge.text }]}>
                    {ORDER_STATUS_LABELS[item.status]}
                  </Text>
                </View>
              </View>

              <View style={styles.customerBox}>
                <Text style={styles.customerName}>{item.customerName}</Text>
                <Text style={styles.customerMeta}>
                  Roblox: <Text style={styles.mono}>@{item.robloxUsername}</Text> •{' '}
                  {item.contact}
                </Text>
                {item.note ? (
                  <Text style={styles.noteText}>Ghi chú: {item.note}</Text>
                ) : null}
              </View>

              <View style={styles.itemsBox}>
                {item.items.map((prod, idx) => (
                  <Text key={idx} style={styles.itemLine}>
                    {prod.emoji} {prod.productName} ×{prod.quantity}
                  </Text>
                ))}
              </View>

              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Tổng tiền:</Text>
                <Text style={styles.totalValue}>{formatVND(item.total)}</Text>
              </View>

              {/* Quick Checkbox-style Status Actions: Đang cày / Đã hoàn thành */}
              <View style={styles.actionsRow}>
                {(['processing', 'completed', 'pending', 'cancelled'] as OrderStatus[]).map(
                  (st) => {
                    const isCurrent = item.status === st;
                    return (
                      <TouchableOpacity
                        key={st}
                        onPress={() => onUpdateStatus(item.id, st)}
                        style={[styles.actionBtn, isCurrent && styles.actionBtnActive]}
                      >
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          {(st === 'processing' || st === 'completed') && (
                            <Ionicons
                              name={isCurrent ? 'checkbox' : 'square-outline'}
                              size={13}
                              color={isCurrent ? '#2563EB' : '#94A3B8'}
                            />
                          )}
                          <Text
                            style={[
                              styles.actionBtnText,
                              isCurrent && styles.actionBtnTextActive,
                            ]}
                          >
                            {ORDER_STATUS_LABELS[st]}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  }
                )}
                <TouchableOpacity
                  onPress={() => confirmDelete(item.id)}
                  style={styles.deleteBtn}
                >
                  <Ionicons name="trash-outline" size={16} color="#E11D48" />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />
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
  searchWrap: {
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
  tabsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tabPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
  },
  tabPillActive: { backgroundColor: '#2563EB' },
  tabText: { fontSize: 12, fontWeight: '600', color: '#475569' },
  tabTextActive: { color: '#FFFFFF' },
  listContent: { padding: 12, gap: 10, paddingBottom: 28 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  orderId: { fontSize: 14, fontWeight: '800', color: '#2563EB' },
  dateText: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusBadgeText: { fontSize: 11, fontWeight: '700' },
  customerBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    padding: 10,
    gap: 2,
  },
  customerName: { fontSize: 13.5, fontWeight: '700', color: '#0F172A' },
  customerMeta: { fontSize: 12, color: '#475569' },
  mono: { fontWeight: '700', color: '#2563EB' },
  noteText: { fontSize: 12, color: '#B45309', marginTop: 2 },
  itemsBox: { gap: 4 },
  itemLine: { fontSize: 13, color: '#1E293B', fontWeight: '500' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 8,
  },
  totalLabel: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  totalValue: { fontSize: 15, fontWeight: '800', color: '#E11D48' },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
  },
  actionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  actionBtnActive: {
    borderColor: '#2563EB',
    backgroundColor: '#EFF6FF',
  },
  actionBtnText: { fontSize: 11, fontWeight: '600', color: '#64748B' },
  actionBtnTextActive: { color: '#2563EB' },
  deleteBtn: {
    marginLeft: 'auto',
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#FFF1F2',
  },
  emptyText: { textAlign: 'center', color: '#94A3B8', marginTop: 40, fontSize: 13 },
});
