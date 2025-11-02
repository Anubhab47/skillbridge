export const environment: {
  production: boolean;
  apiUrl: string;
  devOnly?: { forceZeroDashboard?: boolean };
} = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  devOnly: { forceZeroDashboard: false }
};