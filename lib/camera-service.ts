import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';

export interface ReceiptImage {
  uri: string;
  base64?: string;
  mimeType: string;
}

/**
 * 請求相機權限
 */
export async function requestCameraPermission(): Promise<boolean> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  return status === 'granted';
}

/**
 * 打開相機拍照
 */
export async function takePhoto(): Promise<ReceiptImage | null> {
  try {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      console.warn('Camera permission denied');
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });

    if (result.canceled) return null;

    const asset = result.assets[0];
    return {
      uri: asset.uri,
      base64: asset.base64 || undefined,
      mimeType: asset.type === 'image' ? 'image/jpeg' : 'image/png',
    };
  } catch (error) {
    console.error('Camera error:', error);
    return null;
  }
}

/**
 * 從相冊選擇圖片
 */
export async function pickImageFromLibrary(): Promise<ReceiptImage | null> {
  try {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      aspect: [4, 3],
      quality: 0.8,
      base64: true,
    });

    if (result.canceled) return null;

    const asset = result.assets[0];
    return {
      uri: asset.uri,
      base64: asset.base64 || undefined,
      mimeType: asset.type === 'image' ? 'image/jpeg' : 'image/png',
    };
  } catch (error) {
    console.error('Image picker error:', error);
    return null;
  }
}

/**
 * 將圖片轉換為 Base64（如果還沒有）
 */
export async function ensureBase64(image: ReceiptImage): Promise<ReceiptImage> {
  if (image.base64) return image;

  try {
    const base64 = await FileSystem.readAsStringAsync(image.uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return { ...image, base64 };
  } catch (error) {
    console.error('Base64 conversion error:', error);
    return image;
  }
}

/**
 * 將 Base64 圖片轉換為 Data URL
 */
export function base64ToDataUrl(base64: string, mimeType: string = 'image/jpeg'): string {
  return `data:${mimeType};base64,${base64}`;
}
