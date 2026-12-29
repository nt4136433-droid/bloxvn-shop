import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { api } from './src/api';
import { Order, OrderStatus, Product } from './src/types';
import DashboardScreen from './src/screens/DashboardScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import ProductsScreen from './src/screens/ProductsScreen';
import SettingsScreen from './src/screens/SettingsScreen';

type TabKey = 'dashboard' | 'orders' | 'products' | 'settings';

export default function App() {
  const [authed, setAuthed] = useState(false);
  const [password, setPassword] = useState('');
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const loadAll = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [ord, prod] = await Promise.all([api.getOrders(), api.getProducts()]);
      setOrders(ord);
      setProducts(prod);
      setConnectionError(null);
    } catch {
      setConnectionError(
        'Chưa kết nối được tới Backend. Vào tab Cài đặt để kiểm tra IP máy chủ.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!authed) return;
    let active = true;
    Promise.all([api.getOrders(), api.getProducts()])
      .then(([ord, prod]) => {
        if (!active) return;
        setOrders(ord);
        setProducts(prod);
        setConnectionError(null);
      })
      .catch(() => {
        if (!active) return;
        setConnectionError(
          'Chưa kết nối được tới Backend. Vào tab Cài đặt để kiểm tra IP máy chủ.'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [authed]);

  const handleLogin = () => {
    const p = password.trim();
    if (p === 'admin' || p === 'admin123') {
      setLoading(true);
      setAuthed(true);
      setPassword('');
    } else {
      Alert.alert('Sai mật khẩu', 'Mật khẩu mặc định là: admin (hoặc admin123)');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      const updated = await api.updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch {
      Alert.alert('Lỗi', 'Không thể cập nhật trạng thái đơn hàng.');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      await api.deleteOrder(orderId);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
    } catch {
      Alert.alert('Lỗi', 'Không thể xóa đơn hàng.');
    }
  };

  const handleCreateProduct = async (product: Partial<Product>) => {
    try {
      const created = await api.createProduct(product);
      setProducts((prev) => [created, ...prev]);
    } catch {
      Alert.alert('Lỗi', 'Không thể tạo sản phẩm mới.');
    }
  };

  const handleUpdateProduct = async (id: string, product: Partial<Product>) => {
    try {
      const updated = await api.updateProduct(id, product);
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } catch {
      Alert.alert('Lỗi', 'Không thể cập nhật sản phẩm.');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    try {
      await api.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch {
      Alert.alert('Lỗi', 'Không thể xóa sản phẩm.');
    }
  };

  if (!authed) {
    return (
      <SafeAreaView style={styles.loginContainer}>
        <StatusBar style="dark" />
        <View style={styles.loginCard}>
          <View style={styles.loginIcon}>
            <Ionicons name="shield-checkmark" size={28} color="#2563EB" />
          </View>
          <Text style={styles.loginTitle}>BloxVN Admin</Text>
          <Text style={styles.loginSub}>
            App quản lý đơn hàng & kho Blox Fruits trên điện thoại.{'\n'}
            Mật khẩu demo: <Text style={{ fontWeight: '700', color: '#2563EB' }}>admin</Text>
          </Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Nhập mật khẩu Admin..."
            placeholderTextColor="#94A3B8"
            style={styles.loginInput}
          />
          <TouchableOpacity style={styles.loginBtn} onPress={handleLogin}>
            <Text style={styles.loginBtnText}>Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.appContainer}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>BloxVN Admin</Text>
          <Text style={styles.headerSub}>Quản lý shop Blox Fruits</Text>
        </View>
        <TouchableOpacity
          style={styles.refreshBtn}
          onPress={() => loadAll(true)}
        >
          <Ionicons name="refresh" size={18} color="#2563EB" />
        </TouchableOpacity>
      </View>

      {connectionError ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{connectionError}</Text>
        </View>
      ) : null}

      {/* Body */}
      <View style={{ flex: 1 }}>
        {loading && orders.length === 0 ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.loadingText}>Đang đồng bộ dữ liệu...</Text>
          </View>
        ) : activeTab === 'dashboard' ? (
          <DashboardScreen
            orders={orders}
            products={products}
            refreshing={refreshing}
            onRefresh={() => loadAll(true)}
            onOpenOrders={() => setActiveTab('orders')}
            onOpenProducts={() => setActiveTab('products')}
          />
        ) : activeTab === 'orders' ? (
          <OrdersScreen
            orders={orders}
            refreshing={refreshing}
            onRefresh={() => loadAll(true)}
            onUpdateStatus={handleUpdateOrderStatus}
            onDeleteOrder={handleDeleteOrder}
          />
        ) : activeTab === 'products' ? (
          <ProductsScreen
            products={products}
            refreshing={refreshing}
            onRefresh={() => loadAll(true)}
            onCreateProduct={handleCreateProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
          />
        ) : (
          <SettingsScreen
            onReconnect={() => loadAll(false)}
            onLogout={() => setAuthed(false)}
          />
        )}
      </View>

      {/* Bottom Tab Bar */}
      <View style={styles.tabBar}>
        {(
          [
            { key: 'dashboard', label: 'Tổng quan', icon: 'grid-outline' },
            { key: 'orders', label: 'Đơn hàng', icon: 'receipt-outline' },
            { key: 'products', label: 'Sản phẩm', icon: 'cube-outline' },
            { key: 'settings', label: 'Cài đặt', icon: 'settings-outline' },
          ] as { key: TabKey; label: string; icon: keyof typeof Ionicons.glyphMap }[]
        ).map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tabItem}
              onPress={() => setActiveTab(tab.key)}
            >
              <Ionicons
                name={tab.icon}
                size={21}
                color={active ? '#2563EB' : '#64748B'}
              />
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  appContainer: { flex: 1, backgroundColor: '#FFFFFF' },
  loginContainer: {
    flex: 1,
    backgroundColor: '#F4F5F7',
    justifyContent: 'center',
    padding: 20,
  },
  loginCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  loginIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  loginTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A' },
  loginSub: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  loginInput: {
    width: '100%',
    height: 44,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 14,
    marginTop: 18,
    fontSize: 14,
    color: '#0F172A',
  },
  loginBtn: {
    width: '100%',
    height: 44,
    borderRadius: 10,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  loginBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#0F172A' },
  headerSub: { fontSize: 11.5, color: '#64748B' },
  refreshBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#FECACA',
  },
  errorBannerText: { fontSize: 12, color: '#B91C1C', fontWeight: '600' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10 },
  loadingText: { fontSize: 13, color: '#64748B' },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingVertical: 8,
  },
  tabItem: { flex: 1, alignItems: 'center', gap: 3 },
  tabLabel: { fontSize: 11, fontWeight: '600', color: '#64748B' },
  tabLabelActive: { color: '#2563EB' },
});
