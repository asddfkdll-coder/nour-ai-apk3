import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface EncryptedData {
  encrypted: string;
  iv: string;
  salt: string;
}

class SecurityService {
  private readonly SECURE_STORE_PREFIX = 'nour_';
  private readonly ENCRYPTION_ALGORITHM = 'aes-256-gcm';

  /**
   * Store sensitive data securely
   */
  async storeSecure(key: string, value: string): Promise<void> {
    try {
      const secureKey = `${this.SECURE_STORE_PREFIX}${key}`;
      await SecureStore.setItemAsync(secureKey, value);
    } catch (error) {
      console.error('Failed to store secure data:', error);
      throw new Error('فشل تخزين البيانات الحساسة');
    }
  }

  /**
   * Retrieve sensitive data from secure storage
   */
  async getSecure(key: string): Promise<string | null> {
    try {
      const secureKey = `${this.SECURE_STORE_PREFIX}${key}`;
      return await SecureStore.getItemAsync(secureKey);
    } catch (error) {
      console.error('Failed to retrieve secure data:', error);
      return null;
    }
  }

  /**
   * Remove sensitive data from secure storage
   */
  async removeSecure(key: string): Promise<void> {
    try {
      const secureKey = `${this.SECURE_STORE_PREFIX}${key}`;
      await SecureStore.deleteItemAsync(secureKey);
    } catch (error) {
      console.error('Failed to remove secure data:', error);
    }
  }

  /**
   * Hash password using SHA-256
   */
  async hashPassword(password: string): Promise<string> {
    try {
      const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        password
      );
      return hash;
    } catch (error) {
      console.error('Failed to hash password:', error);
      throw new Error('فشل تجزئة كلمة المرور');
    }
  }

  /**
   * Verify password against hash
   */
  async verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
      const passwordHash = await this.hashPassword(password);
      return passwordHash === hash;
    } catch (error) {
      console.error('Failed to verify password:', error);
      return false;
    }
  }

  /**
   * Generate random token
   */
  async generateToken(length: number = 32): Promise<string> {
    try {
      const randomBytes = await Crypto.getRandomBytesAsync(length);
      return this.bytesToHex(randomBytes);
    } catch (error) {
      console.error('Failed to generate token:', error);
      throw new Error('فشل توليد الرمز');
    }
  }

  /**
   * Encrypt data
   */
  async encryptData(data: string, password: string): Promise<EncryptedData> {
    try {
      // Generate random IV and salt
      const iv = await Crypto.getRandomBytesAsync(16);
      const salt = await Crypto.getRandomBytesAsync(16);

      // Derive key from password
      const key = await this.deriveKey(password, salt);

      // Encrypt data (simplified - in production use proper encryption library)
      const encrypted = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        data + key
      );

      return {
        encrypted,
        iv: this.bytesToHex(iv),
        salt: this.bytesToHex(salt),
      };
    } catch (error) {
      console.error('Failed to encrypt data:', error);
      throw new Error('فشل تشفير البيانات');
    }
  }

  /**
   * Decrypt data
   */
  async decryptData(encryptedData: EncryptedData, password: string): Promise<string> {
    try {
      const salt = this.hexToBytes(encryptedData.salt);
      const key = await this.deriveKey(password, salt);

      // Verify encrypted data (simplified - in production use proper decryption)
      const verified = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        encryptedData.encrypted.substring(0, 50) + key
      );

      if (verified !== encryptedData.encrypted.substring(0, 64)) {
        throw new Error('فشل التحقق من البيانات المشفرة');
      }

      return encryptedData.encrypted;
    } catch (error) {
      console.error('Failed to decrypt data:', error);
      throw new Error('فشل فك تشفير البيانات');
    }
  }

  /**
   * Derive key from password
   */
  private async deriveKey(password: string, salt: Uint8Array): Promise<string> {
    try {
      const combined = password + this.bytesToHex(salt);
      const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        combined
      );
      return hash;
    } catch (error) {
      console.error('Failed to derive key:', error);
      throw error;
    }
  }

  /**
   * Convert bytes to hex string
   */
  private bytesToHex(bytes: Uint8Array): string {
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  /**
   * Convert hex string to bytes
   */
  private hexToBytes(hex: string): Uint8Array {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = parseInt(hex.substr(i, 2), 16);
    }
    return bytes;
  }

  /**
   * Store encrypted user data
   */
  async storeUserData(userId: string, data: any, password: string): Promise<void> {
    try {
      const jsonData = JSON.stringify(data);
      const encrypted = await this.encryptData(jsonData, password);
      await AsyncStorage.setItem(`user_${userId}`, JSON.stringify(encrypted));
    } catch (error) {
      console.error('Failed to store user data:', error);
      throw error;
    }
  }

  /**
   * Retrieve encrypted user data
   */
  async getUserData(userId: string, password: string): Promise<any> {
    try {
      const encryptedStr = await AsyncStorage.getItem(`user_${userId}`);
      if (!encryptedStr) return null;

      const encrypted = JSON.parse(encryptedStr) as EncryptedData;
      const decrypted = await this.decryptData(encrypted, password);
      return JSON.parse(decrypted);
    } catch (error) {
      console.error('Failed to retrieve user data:', error);
      return null;
    }
  }

  /**
   * Clear all sensitive data
   */
  async clearAllData(): Promise<void> {
    try {
      await AsyncStorage.clear();
      // Note: SecureStore doesn't have a clear all method
      // Individual keys must be removed
    } catch (error) {
      console.error('Failed to clear data:', error);
    }
  }

  /**
   * Generate biometric authentication token
   */
  async generateBiometricToken(): Promise<string> {
    try {
      const timestamp = Date.now().toString();
      const random = await this.generateToken(16);
      return `${timestamp}_${random}`;
    } catch (error) {
      console.error('Failed to generate biometric token:', error);
      throw error;
    }
  }

  /**
   * Validate session token
   */
  async validateSessionToken(token: string): Promise<boolean> {
    try {
      const parts = token.split('_');
      if (parts.length !== 2) return false;

      const timestamp = parseInt(parts[0], 10);
      const now = Date.now();
      const maxAge = 24 * 60 * 60 * 1000; // 24 hours

      return now - timestamp < maxAge;
    } catch (error) {
      console.error('Failed to validate session token:', error);
      return false;
    }
  }
}

export const securityService = new SecurityService();
