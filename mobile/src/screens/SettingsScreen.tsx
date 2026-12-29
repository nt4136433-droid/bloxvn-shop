import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DEFAULT_API_URL, getApiBaseUrl, setApiBaseUrl } from '../api';

interface SettingsScreenProps {
  onReconnect: () => Promise<void>;
  onLogout: () => void;
}

export default function SettingsScreen({
  onReconnect,
  onLogout,
}: SettingsScreenProps) {
  const [url, setUrl] = useState(DEFAULT_API_URL);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getApiBaseUrl().then(setUrl);
  }, []);

  const handleSave = async () => {
    if (!url.trim().startsWith('http')) {
      Alert.alert('URL không hợp lệ', 'Vui lòng nhập đầy đủ http:// hoặc https://');
      return;
    }
    setSaving(true);
    try {
      await setApiBaseUrl(url);
      await onReconnect();
      Alert.alert('Thành công', 'Đã lưu địa chỉ máy chủ và đồng bộ dữ liệu!');
    } catch {
      Alert.alert(
        'Không kết nối được',
        'Kiểm tra lại IP máy tính (chung Wi-Fi) hoặc link domain Vercel của bạn.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.titleRow}>
          <Ionicons name="server-outline" size={20} color="#2563EB" />
          <Text style={styles.title}>Kết nối Máy chủ Shop</Text>
        </View>
        <Text style={styles.desc}>
          Khi test ở nhà (chung Wi-Fi), nhập IP LAN của máy tính (VD:{' '}
          <Text style={styles.mono}>http://192.168.1.9:3000</Text>). Khi đã đưa web lên
          mạng (Vercel), đổi thành tên miền web để quản lý mọi lúc qua 4G.
        </Text>

        <TextInput
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          keyboardType="url"
          placeholder="http://192.168.1.9:3000"
          style={styles.input}
        />

        <TouchableOpacity
          style={[styles.primaryBtn, saving && { opacity: 0.6 }]}
          disabled={saving}
          onPress={handleSave}
        >
          <Text style={styles.primaryBtnText}>
            {saving ? 'Đang kiểm tra...' : 'Lưu & Kiểm tra kết nối'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Nâng cấp sang iOS sau này</Text>
        <Text style={styles.desc}>
          App được viết bằng React Native (Expo) nên dùng chung 100% mã nguồn cho cả
          Android và iOS. Hiện tại chạy & xuất file .apk trên Android; sau này khi cần
          cho iPhone chỉ việc chạy lệnh build iOS trên Expo EAS.
        </Text>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
        <Ionicons name="log-out-outline" size={18} color="#E11D48" />
        <Text style={styles.logoutText}>Đăng xuất tài khoản Admin</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F5F7' },
  content: { padding: 14, gap: 12 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  desc: { fontSize: 13, lineHeight: 19, color: '#64748B' },
  mono: { fontWeight: '700', color: '#2563EB' },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 12,
    fontSize: 14,
    color: '#0F172A',
  },
  primaryBtn: {
    height: 44,
    borderRadius: 10,
    backgroundColor: '#2563EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECDD3',
    backgroundColor: '#FFF1F2',
  },
  logoutText: { fontSize: 14, fontWeight: '700', color: '#E11D48' },
});
