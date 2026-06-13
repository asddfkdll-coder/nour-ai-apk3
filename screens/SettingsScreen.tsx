import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);
  const [offlineMode, setOfflineMode] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const handleLogout = () => {
    Alert.alert(
      'تسجيل الخروج',
      'هل أنت متأكد من رغبتك في تسجيل الخروج؟',
      [
        { text: 'إلغاء', onPress: () => {}, style: 'cancel' },
        { text: 'تسجيل الخروج', onPress: () => {}, style: 'destructive' },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Notification Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الإشعارات</Text>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="notifications" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>تفعيل الإشعارات</Text>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: '#2a2a3e', true: '#9333ea' }}
            thumbColor={notifications ? '#fff' : '#999'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="volume-up" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>تفعيل الصوت</Text>
          </View>
          <Switch
            value={soundEnabled}
            onValueChange={setSoundEnabled}
            trackColor={{ false: '#2a2a3e', true: '#9333ea' }}
            thumbColor={soundEnabled ? '#fff' : '#999'}
          />
        </View>
      </View>

      {/* Display Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>العرض</Text>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="dark-mode" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>الوضع الداكن</Text>
          </View>
          <Switch
            value={darkMode}
            onValueChange={setDarkMode}
            trackColor={{ false: '#2a2a3e', true: '#9333ea' }}
            thumbColor={darkMode ? '#fff' : '#999'}
          />
        </View>

        <TouchableOpacity style={styles.settingButton}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="text-fields" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>حجم الخط</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingButton}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="language" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>اللغة</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>
      </View>

      {/* Offline Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الاتصال</Text>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="cloud-off" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>العمل بدون إنترنت</Text>
          </View>
          <Switch
            value={offlineMode}
            onValueChange={setOfflineMode}
            trackColor={{ false: '#2a2a3e', true: '#9333ea' }}
            thumbColor={offlineMode ? '#fff' : '#999'}
          />
        </View>

        <TouchableOpacity style={styles.settingButton}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="storage" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>إدارة التخزين</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>
      </View>

      {/* Privacy & Security */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>الخصوصية والأمان</Text>

        <TouchableOpacity style={styles.settingButton}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="lock" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>كلمة المرور</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingButton}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="privacy-tip" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>سياسة الخصوصية</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingButton}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="description" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>شروط الخدمة</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>حول التطبيق</Text>

        <TouchableOpacity style={styles.settingButton}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="info" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>عن نور AI</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingButton}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="star" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>قيّم التطبيق</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.settingButton}>
          <View style={styles.settingInfo}>
            <MaterialIcons name="bug-report" size={24} color="#9333ea" />
            <Text style={styles.settingLabel}>الإبلاغ عن مشكلة</Text>
          </View>
          <MaterialIcons name="chevron-right" size={24} color="#999" />
        </TouchableOpacity>

        <Text style={styles.versionText}>الإصدار 1.0.0</Text>
      </View>

      {/* Logout */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <MaterialIcons name="logout" size={20} color="#ff6b6b" />
          <Text style={styles.logoutButtonText}>تسجيل الخروج</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  section: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a3e',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2a2a3e',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#9333ea',
  },
  settingButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2a2a3e',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#9333ea',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingLabel: {
    marginLeft: 12,
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  versionText: {
    marginTop: 12,
    textAlign: 'center',
    color: '#999',
    fontSize: 12,
  },
  logoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#3a1a1a',
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ff6b6b',
  },
  logoutButtonText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#ff6b6b',
    fontWeight: '600',
  },
});
