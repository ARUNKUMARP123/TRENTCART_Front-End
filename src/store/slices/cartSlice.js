import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cartAPI } from '../../api/services';

export const fetchCart = createAsyncThunk('cart/fetchCart', async (_, thunkAPI) => {
  try {
    const res = await cartAPI.getCart();
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message);
  }
});

export const addToCart = createAsyncThunk('cart/addToCart', async ({ productId, quantity }, thunkAPI) => {
  try {
    await cartAPI.addToCart(productId, quantity);
    const res = await cartAPI.getCart();
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message);
  }
});

export const updateCartItem = createAsyncThunk('cart/updateItem', async ({ cartItemId, quantity }, thunkAPI) => {
  try {
    await cartAPI.updateQuantity(cartItemId, quantity);
    const res = await cartAPI.getCart();
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message);
  }
});

export const removeCartItem = createAsyncThunk('cart/removeItem', async (cartItemId, thunkAPI) => {
  try {
    await cartAPI.removeItem(cartItemId);
    const res = await cartAPI.getCart();
    return res.data.data;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message);
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], loading: false, error: null },
  reducers: {
    clearCartLocal(state) { state.items = []; },
  },
  extraReducers: (builder) => {
    const setLoading = (state) => { state.loading = true; };
    const setItems = (state, action) => { state.loading = false; state.items = action.payload || []; };
    const setError = (state, action) => { state.loading = false; state.error = action.payload; };

    builder
      .addCase(fetchCart.pending, setLoading)
      .addCase(fetchCart.fulfilled, setItems)
      .addCase(fetchCart.rejected, setError)
      .addCase(addToCart.pending, setLoading)
      .addCase(addToCart.fulfilled, setItems)
      .addCase(addToCart.rejected, setError)
      .addCase(updateCartItem.pending, setLoading)
      .addCase(updateCartItem.fulfilled, setItems)
      .addCase(updateCartItem.rejected, setError)
      .addCase(removeCartItem.pending, setLoading)
      .addCase(removeCartItem.fulfilled, setItems)
      .addCase(removeCartItem.rejected, setError);
  },
});

export const { clearCartLocal } = cartSlice.actions;
export default cartSlice.reducer;
