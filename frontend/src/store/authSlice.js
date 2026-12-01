import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  apiClient,
  extractApiError,
  TOKEN_STORAGE_KEY,
} from "../api/client";

export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post("/api/auth/login", {
        email,
        password,
      });
      localStorage.setItem(TOKEN_STORAGE_KEY, data.access_token);
      return data;
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Sign in failed."));
    }
  }
);

export const signupUser = createAsyncThunk(
  "auth/signupUser",
  async ({ full_name, email, password, role, organization }, { rejectWithValue }) => {
    try {
      const { data } = await apiClient.post("/api/auth/signup", {
        full_name,
        email,
        password,
        role,
        organization,
      });
      localStorage.setItem(TOKEN_STORAGE_KEY, data.access_token);
      return data;
    } catch (err) {
      return rejectWithValue(extractApiError(err, "Account creation failed."));
    }
  }
);

export const loadCurrentUser = createAsyncThunk(
  "auth/loadCurrentUser",
  async (_, { rejectWithValue }) => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      return rejectWithValue(null);
    }
    try {
      const { data } = await apiClient.get("/api/auth/me");
      return data;
    } catch (err) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      return rejectWithValue(extractApiError(err, "Session expired."));
    }
  }
);

const initialState = {
  user: null,
  token: localStorage.getItem(TOKEN_STORAGE_KEY) || null,
  authModalOpen: false,
  authMode: "login",
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    openAuthModal(state, action) {
      state.authModalOpen = true;
      state.authMode = action.payload === "signup" ? "signup" : "login";
      state.error = null;
    },
    closeAuthModal(state) {
      state.authModalOpen = false;
      state.error = null;
    },
    setAuthMode(state, action) {
      state.authMode = action.payload === "signup" ? "signup" : "login";
      state.error = null;
    },
    clearAuthError(state) {
      state.error = null;
    },
    logoutUser(state) {
      state.user = null;
      state.token = null;
      state.error = null;
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.access_token;
        state.user = action.payload.user;
        state.authModalOpen = false;
        state.error = null;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Sign in failed.";
      })

      .addCase(signupUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.access_token;
        state.user = action.payload.user;
        state.authModalOpen = false;
        state.error = null;
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Sign up failed.";
      })

      .addCase(loadCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
      })
      .addCase(loadCurrentUser.rejected, (state) => {
        state.user = null;
        state.token = null;
      });
  },
});

export const {
  openAuthModal,
  closeAuthModal,
  setAuthMode,
  clearAuthError,
  logoutUser,
} = authSlice.actions;

export default authSlice.reducer;
