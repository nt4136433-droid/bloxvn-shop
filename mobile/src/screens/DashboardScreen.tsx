import React from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  formatShortDate,
  formatVND,
  Order,
  ORDER_STATUS_LABELS,
  Product,
} from '../types';

interface DashboardScreenProps {
  orders: Order[];
  products: Product[];
  refreshing: boolean;
  onRefresh: () => void;
  onOpenOrders: () => void;
  onOpenProducts: () => void;
}

export default function DashboardScreen({
  orders,
  products,
  refreshing,
  onRefresh,
  onOpenOrders,
  onOpenProducts,
}: DashboardScreenProps) {
  const completedRevenue = orders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter((o) => o.status === 'pending');
  const processingCount = orders.filter((o) => o.status === 'processing').length;

  const boostingCount = products.filter((p) => p.category === 'boosting').length;
  const fruitCount = products.filter((p) => p.category === 'physical-fruit').length;
  const gamepassCount = products.filter((p) => p.category === 'gamepass').length;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#2563EB']} />
      }
    >
      {/* Revenue Hero Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <Text style={styles.heroLabel}>Doanh thu đã hoàn thành</Text>
          <Ionicons name="trending-up" size={20} color="#BFDBFE" />
        </View>
        <Text style={styles.heroAmount}>{formatVND(completedRevenue)}</Text>
        <Text style={styles.heroSub}>
          {orders.length} tổng đơn • {processingCount} đang xử lý
        </Text>
      </View>

      {/* 2x2 Quick Stats */}
      <View style={styles.grid}>
        <TouchableOpacity style={styles.statCard} onPress={onOpenOrders}>
          <View style={[styles.iconBox, { backgroundColor: '#FEF3C7' }]}>
            <Ionicons name="time-outline" size={20} color="#D97706" />
          </View>
          <Text style={styles.statValue}>{pendingOrders.length}</Text>
          <Text style={styles.statLabel}>Chờ xác nhận</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.statCard} onPress={onOpenProducts}>
          <View style={[styles.iconBox, { backgroundColor: '#DBEAFE' }]}>
            <Ionicons name="cube-outline" size={20} color="#2563EB" />
          </View>
          <Text style={styles.statValue}>{products.length}</Text>
          <Text style={styles.statLabel}>Tổng sản phẩm</Text>
        </TouchableOpacity>
      </View>

      {/* Category Breakdown */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Phân loại kho hàng Blox Fruits</Text>
        <View style={styles.breakdownRow}>
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownNum}>{boostingCount}</Text>
            <Text style={styles.breakdownText}>Cày thuê</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownNum}>{fruitCount}</Text>
            <Text style={styles.breakdownText}>Trái vật lý</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.breakdownItem}>
            <Text style={styles.breakdownNum}>{gamepassCount}</Text>
            <Text style={styles.breakdownText}>Gamepass/VV</Text>
          </View>
        </View>
      </View>

      {/* Recent Orders */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Đơn hàng mới nhất</Text>
          <TouchableOpacity onPress={onOpenOrders}>
            <Text style={styles.linkText}>Xem tất cả →</Text>
          </TouchableOpacity>
        </View>

        {orders.slice(0, 5).map((order) => (
          <TouchableOpacity
            key={order.id}
            style={styles.orderRow}
            onPress={onOpenOrders}
          >
            <View style={{ flex: 1 }}>
              <View style={styles.orderIdRow}>
                <Text style={styles.orderId}>{order.id}</Text>
                <Text style={styles.orderTime}>{formatShortDate(order.createdAt)}</Text>
              </View>
              <Text style={styles.orderCustomer} numberOfLines={1}>
                {order.customerName} • @{order.robloxUsername}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.orderTotal}>{formatVND(order.total)}</Text>
              <Text style={styles.orderStatus}>
                {ORDER_STATUS_LABELS[order.status]}
              </Text>
            </View>
          </TouchableOpacity>
        ))}

        {orders.length === 0 && (
          <Text style={styles.emptyText}>Chưa có đơn hàng nào.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F5F7' },
  content: { padding: 14, paddingBottom: 28, gap: 12 },
  heroCard: {
    backgroundColor: '#2563EB',
    borderRadius: 14,
    padding: 18,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroLabel: { color: '#DBEAFE', fontSize: 13, fontWeight: '600' },
  heroAmount: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '800',
    marginTop: 6,
  },
  heroSub: { color: '#BFDBFE', fontSize: 12, marginTop: 6 },
  grid: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  statLabel: { fontSize: 12, color: '#64748B', marginTop: 2 },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 8 },
  linkText: { fontSize: 13, fontWeight: '600', color: '#2563EB' },
  breakdownRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  breakdownItem: { flex: 1, alignItems: 'center' },
  breakdownNum: { fontSize: 18, fontWeight: '800', color: '#2563EB' },
  breakdownText: { fontSize: 12, color: '#64748B', marginTop: 2 },
  divider: { width: 1, height: 28, backgroundColor: '#E2E8F0' },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    gap: 10,
  },
  orderIdRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  orderId: { fontSize: 13, fontWeight: '700', color: '#2563EB' },
  orderTime: { fontSize: 11, color: '#94A3B8' },
  orderCustomer: { fontSize: 13, color: '#334155', marginTop: 2 },
  orderTotal: { fontSize: 13, fontWeight: '700', color: '#E11D48' },
  orderStatus: { fontSize: 11, color: '#64748B', marginTop: 2 },
  emptyText: { textAlign: 'center', color: '#94A3B8', paddingVertical: 16, fontSize: 13 },
});
