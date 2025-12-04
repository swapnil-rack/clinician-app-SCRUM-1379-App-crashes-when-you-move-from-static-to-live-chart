import { PermissionsAndroid } from 'react-native';

export class PermissionManager {
  static async requestMultiple(permissions) {
    const results = await PermissionsAndroid.requestMultiple(permissions);
    return results;
  }
  static async check(permission) {
    return await PermissionsAndroid.check(permission);
  }
  static async request(permission) {
    return await PermissionsAndroid.request(permission);
  }
}

export const permissionsToRequest = [PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN, PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT];

export const fineLocationPermissionRequest = [PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION];
