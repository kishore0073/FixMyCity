import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

// ─── Async Thunks ─────────────────────────────────────────────────────────────
export const fetchIssues = createAsyncThunk(
  'issues/fetchAll',
  async (params = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/issues', { params });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to fetch issues');
    }
  }
);

export const fetchIssueById = createAsyncThunk(
  'issues/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/issues/${id}`);
      return data.issue;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Issue not found');
    }
  }
);

// ─── Slice ────────────────────────────────────────────────────────────────────
const issueSlice = createSlice({
  name: 'issues',
  initialState: {
    issues:        [],
    selectedIssue: null,
    loading:       false,
    error:         null,
    pagination: {
      total: 0,
      page:  1,
      pages: 1,
    },
  },
  reducers: {
    clearSelectedIssue(state) { state.selectedIssue = null; },
    clearIssueError(state)    { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchIssues.pending,  (state) => { state.loading = true; state.error = null; })
      .addCase(fetchIssues.fulfilled, (state, { payload }) => {
        state.loading           = false;
        state.issues            = payload.issues;
        state.pagination.total  = payload.total;
        state.pagination.page   = payload.page;
        state.pagination.pages  = payload.pages;
      })
      .addCase(fetchIssues.rejected, (state, { payload }) => {
        state.loading = false;
        state.error   = payload;
      });

    builder
      .addCase(fetchIssueById.pending,  (state) => { state.loading = true; state.error = null; })
      .addCase(fetchIssueById.fulfilled, (state, { payload }) => {
        state.loading       = false;
        state.selectedIssue = payload;
      })
      .addCase(fetchIssueById.rejected, (state, { payload }) => {
        state.loading = false;
        state.error   = payload;
      });
  },
});

export const { clearSelectedIssue, clearIssueError } = issueSlice.actions;
export default issueSlice.reducer;
