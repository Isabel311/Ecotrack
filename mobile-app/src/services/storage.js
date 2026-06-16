import AsyncStorage from '@react-native-async-storage/async-storage';

export const storageKeys = {
  token: 'ecotrack_token',
  accountType: 'ecotrack_account_type',
};

export const storage = {
  getItem: (key) => AsyncStorage.getItem(key),
  setItem: (key, value) => AsyncStorage.setItem(key, value),
  removeItem: (key) => AsyncStorage.removeItem(key),
  multiRemove: (keys) => AsyncStorage.multiRemove(keys),
};
