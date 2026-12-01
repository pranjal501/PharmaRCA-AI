import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../store/authSlice";
import rcaReducer from "../features/rca/rcaSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    rca: rcaReducer,
  },
});

export default store;
