import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

// ─── Async Thunks ─────────────────────────────────────────────────────────────
export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/login', { email, password });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Login failed');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (formData, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/auth/register', formData);
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Registration failed');
    }
  }
);

// ─── Initial State ────────────────────────────────────────────────────────────
const storedToken = localStorage.getItem('fmc_token');
const storedUser  = localStorage.getItem('fmc_user');

const initialState = {
  token:           storedToken || null,
  user:            storedUser ? JSON.parse(storedUser) : null,
  isAuthenticated: !!storedToken,
  loading:         false,
  error:           null,
};

// ─── Slice ────────────────────────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.token           = null;
      state.user            = null;
      state.isAuthenticated = false;
      state.error           = null;
      localStorage.removeItem('fmc_token');
      localStorage.removeItem('fmc_user');
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending,  (state) => { state.loading = true;  state.error = null; })
      .addCase(loginUser.fulfilled, (state, { payload }) => {
        state.loading         = false;
        state.token           = payload.token;
        state.user            = payload.user;
        state.isAuthenticated = true;
        localStorage.setItem('fmc_token', payload.token);
        localStorage.setItem('fmc_user',  JSON.stringify(payload.user));
      })
      .addCase(loginUser.rejected, (state, { payload }) => {
        state.loading = false;
        state.error   = payload;
      });

    // Register
    builder
      .addCase(registerUser.pending,   (state) => { state.loading = true; state.error = null; })
      .addCase(registerUser.fulfilled, (state) => { state.loading = false; })
      .addCase(registerUser.rejected,  (state, { payload }) => {
        state.loading = false;
        state.error   = payload;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
