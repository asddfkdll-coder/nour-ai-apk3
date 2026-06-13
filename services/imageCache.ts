import * as FileSystem from 'expo-file-system';
import * as Network from 'expo-network';

interface CachedImage {
  uri: string;
  localPath: string;
  timestamp: number;
  size: number;
}

class ImageCacheService {
  private cacheDir: string;
  private cacheIndex: Map<string, CachedImage> = new Map();
  private maxCacheSize: number = 500 * 1024 * 1024; // 500 MB
  private isOnline: boolean = true;

  constructor() {
    this.cacheDir = `${FileSystem.documentDirectory}image-cache/`;
    this.initializeCache();
  }

  /**
   * Initialize cache directory
   */
  private async initializeCache(): Promise<void> {
    try {
      const dirInfo = await FileSystem.getInfoAsync(this.cacheDir);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.cacheDir, { intermediates: true });
      }
      await this.loadCacheIndex();
    } catch (error) {
      console.error('Failed to initialize cache:', error);
    }
  }

  /**
   * Load cache index from storage
   */
  private async loadCacheIndex(): Promise<void> {
    try {
      const indexPath = `${this.cacheDir}index.json`;
      const indexInfo = await FileSystem.getInfoAsync(indexPath);

      if (indexInfo.exists) {
        const content = await FileSystem.readAsStringAsync(indexPath);
        const index = JSON.parse(content);
        this.cacheIndex = new Map(Object.entries(index));
      }
    } catch (error) {
      console.warn('Failed to load cache index:', error);
    }
  }

  /**
   * Save cache index to storage
   */
  private async saveCacheIndex(): Promise<void> {
    try {
      const indexPath = `${this.cacheDir}index.json`;
      const index = Object.fromEntries(this.cacheIndex);
      await FileSystem.writeAsStringAsync(indexPath, JSON.stringify(index));
    } catch (error) {
      console.error('Failed to save cache index:', error);
    }
  }

  /**
   * Download and cache image
   */
  async downloadImage(url: string): Promise<string> {
    try {
      // Check if already cached
      const cached = this.cacheIndex.get(url);
      if (cached) {
        const fileInfo = await FileSystem.getInfoAsync(cached.localPath);
        if (fileInfo.exists) {
          return cached.localPath;
        } else {
          this.cacheIndex.delete(url);
        }
      }

      // Check if online
      const networkState = await Network.getNetworkStateAsync();
      this.isOnline = networkState.isConnected;

      if (!this.isOnline) {
        throw new Error('No internet connection');
      }

      // Download image
      const fileName = this.generateFileName(url);
      const localPath = `${this.cacheDir}${fileName}`;

      const downloadResult = await FileSystem.downloadAsync(url, localPath);

      if (downloadResult.status === 200) {
        // Get file size
        const fileInfo = await FileSystem.getInfoAsync(localPath);
        const size = fileInfo.size || 0;

        // Check cache size and clean if needed
        await this.checkAndCleanCache(size);

        // Update cache index
        this.cacheIndex.set(url, {
          uri: url,
          localPath,
          timestamp: Date.now(),
          size,
        });

        await this.saveCacheIndex();
        return localPath;
      } else {
        throw new Error(`Failed to download image: ${downloadResult.status}`);
      }
    } catch (error) {
      console.error('Failed to download image:', error);
      throw error;
    }
  }

  /**
   * Get cached image or download if not cached
   */
  async getImage(url: string): Promise<string> {
    try {
      // Check cache first
      const cached = this.cacheIndex.get(url);
      if (cached) {
        const fileInfo = await FileSystem.getInfoAsync(cached.localPath);
        if (fileInfo.exists) {
          return cached.localPath;
        }
      }

      // Download if not cached
      return await this.downloadImage(url);
    } catch (error) {
      console.error('Failed to get image:', error);
      throw error;
    }
  }

  /**
   * Check cache size and clean old files if needed
   */
  private async checkAndCleanCache(newFileSize: number): Promise<void> {
    try {
      let totalSize = newFileSize;

      // Calculate current cache size
      for (const cached of this.cacheIndex.values()) {
        totalSize += cached.size;
      }

      // Clean old files if cache is too large
      if (totalSize > this.maxCacheSize) {
        const sortedEntries = Array.from(this.cacheIndex.entries()).sort(
          (a, b) => a[1].timestamp - b[1].timestamp
        );

        let freedSize = 0;
        const targetSize = this.maxCacheSize * 0.7; // Clean to 70% of max

        for (const [url, cached] of sortedEntries) {
          if (freedSize >= targetSize) break;

          try {
            await FileSystem.deleteAsync(cached.localPath);
            this.cacheIndex.delete(url);
            freedSize += cached.size;
          } catch (error) {
            console.warn('Failed to delete cached file:', error);
          }
        }

        await this.saveCacheIndex();
      }
    } catch (error) {
      console.error('Failed to check and clean cache:', error);
    }
  }

  /**
   * Clear all cache
   */
  async clearCache(): Promise<void> {
    try {
      for (const cached of this.cacheIndex.values()) {
        try {
          await FileSystem.deleteAsync(cached.localPath);
        } catch (error) {
          console.warn('Failed to delete cached file:', error);
        }
      }

      this.cacheIndex.clear();
      await this.saveCacheIndex();
    } catch (error) {
      console.error('Failed to clear cache:', error);
    }
  }

  /**
   * Get cache statistics
   */
  async getCacheStats(): Promise<{
    totalSize: number;
    fileCount: number;
    oldestFile: number;
    newestFile: number;
  }> {
    let totalSize = 0;
    let oldestFile = Date.now();
    let newestFile = 0;

    for (const cached of this.cacheIndex.values()) {
      totalSize += cached.size;
      oldestFile = Math.min(oldestFile, cached.timestamp);
      newestFile = Math.max(newestFile, cached.timestamp);
    }

    return {
      totalSize,
      fileCount: this.cacheIndex.size,
      oldestFile,
      newestFile,
    };
  }

  /**
   * Generate file name from URL
   */
  private generateFileName(url: string): string {
    const hash = this.simpleHash(url);
    const ext = this.getExtensionFromUrl(url);
    return `${hash}.${ext}`;
  }

  /**
   * Simple hash function
   */
  private simpleHash(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * Get file extension from URL
   */
  private getExtensionFromUrl(url: string): string {
    const match = url.match(/\.(\w+)(?:\?|$)/);
    return match ? match[1] : 'jpg';
  }

  /**
   * Check if online
   */
  isOnlineMode(): boolean {
    return this.isOnline;
  }
}

export const imageCache = new ImageCacheService();
