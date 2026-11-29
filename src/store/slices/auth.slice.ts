import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { RootState } from "@/store";
import type { Permission, Session, StaffUser } from "@/types/pay.types";

interface AuthState {
  token: string | null;
  expiresAt: string | null;
  staff: StaffUser | null;
  permissions: Permission[];
  mustChangePassword: boolean;
}

const initialState: AuthState = {
  token: null,
  expiresAt: null,
  staff: null,
  permissions: [],
  mustChangePassword: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    sessionStarted(state, action: PayloadAction<Session>) {
      state.token = action.payload.token;
      state.expiresAt = action.payload.expires_at;
      state.staff = action.payload.staff;
      state.permissions = action.payload.permissions;
      state.mustChangePassword = action.payload.password_change_required;
    },
    signInMethodChanged(
      state,
      action: PayloadAction<StaffUser["sign_in_method"]>,
    ) {
      if (state.staff) state.staff.sign_in_method = action.payload;
    },
    passwordChanged(state) {
      state.mustChangePassword = false;
    },
    passwordChangeRequired(state) {
      state.mustChangePassword = true;
    },
    sessionEnded() {
      return initialState;
    },
  },
});

export const {
  sessionStarted,
  signInMethodChanged,
  passwordChanged,
  passwordChangeRequired,
  sessionEnded,
} = authSlice.actions;
export const authReducer = authSlice.reducer;

export const selectStaff = (state: RootState) => state.auth.staff;
export const selectMustChangePassword = (state: RootState) =>
  state.auth.mustChangePassword;
/** A saved session past its expiry counts as signed out. */
export const selectIsAuthenticated = (state: RootState) =>
  Boolean(state.auth.token) &&
  (!state.auth.expiresAt || Date.parse(state.auth.expiresAt) > Date.now());
export const selectCan = (permission: Permission) => (state: RootState) =>
  state.auth.permissions.includes(permission);
