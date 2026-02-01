import { createSlice, PayloadAction } from '@reduxjs/toolkit';

const getLocalData = (key: string) => {
  if (typeof window !== 'undefined') {
    const data = localStorage.getItem(key);
    try {
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  }
  return null;
};


interface UserObj {
    Id: number,
    Username : string,
    Email : string
}

interface AuthState {
  user: UserObj | null;
  access_token: string | null;
  refresh_token : string | null;
}

const initialState: AuthState = {
  user: getLocalData("user"),
  access_token: getLocalData("access_token"),
  refresh_token: getLocalData("refresh_token"),
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Isse login ke waqt call karenge
    setCredentials: (state, action: PayloadAction<{ user: any; access_token: string; refresh_token: string }>) => {
      state.user = action.payload.user;
      state.access_token = action.payload.access_token;
      state.refresh_token = action.payload.refresh_token;
    },
    // Logout ke liye
    logout: (state) => {
      state.user = null;
      state.access_token = null;
      state.refresh_token = null;
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
    },
    setToken: (state,action) => {
      state.access_token = action.payload.value;
    }
  },
});

export const { setCredentials, logout , setToken} = authSlice.actions;
export default authSlice.reducer;