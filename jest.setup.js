/* global jest */
// Testlerde AsyncStorage yerine bellek içi sahte depo
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
