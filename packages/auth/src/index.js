// API publique du package auth.
export {
  AuthProvider,
  AuthContext,
  useAuth,
  defaultMapUser,
} from "./AuthProvider.jsx";
export { AuthState } from "./authState.js";
export { default as AuthGuard } from "./AuthGuard.jsx";
export { default as ProtectedRoute } from "./ProtectedRoute.jsx";
export { default as TwoFactorChallenge } from "./TwoFactorChallenge.jsx";
export { default as ImpersonationBanner } from "./ImpersonationBanner.jsx";
export { default as ModulePermissionAdapter } from "./ModulePermissionAdapter.js";
export {
  login,
  logout,
  register,
  fetchUser,
  logoutAll,
  forgotPassword,
  resetPassword,
  changePassword,
  verifyEmail,
  resendVerification,
  twoFactorChallenge,
  enableTwoFactor,
  confirmTwoFactor,
  disableTwoFactor,
  regenerateRecoveryCodes,
  fetchSessions,
  authEndpoints,
  configureAuthEndpoints,
} from "./authService.js";
export { fillEndpoint } from "./endpoints.js";
