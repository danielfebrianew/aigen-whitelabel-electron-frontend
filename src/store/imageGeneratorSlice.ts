import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ImageGeneratorState {
  productName: string;
  productDescription: string;
  category: string;
  background: string;
  variantCount: number;
}

const initialState: ImageGeneratorState = {
  productName: "",
  productDescription: "",
  category: "fashion",
  background: "",
  variantCount: 6,
};

const imageGeneratorSlice = createSlice({
  name: "imageGenerator",
  initialState,
  reducers: {
    setProductName: (state, action: PayloadAction<string>) => {
      state.productName = action.payload;
    },
    setProductDescription: (state, action: PayloadAction<string>) => {
      state.productDescription = action.payload;
    },
    setCategory: (state, action: PayloadAction<string>) => {
      state.category = action.payload;
    },
    setBackground: (state, action: PayloadAction<string>) => {
      state.background = action.payload;
    },
    setVariantCount: (state, action: PayloadAction<number>) => {
      state.variantCount = action.payload;
    },
    resetImageGenerator: () => initialState,
  },
});

export const {
  setProductName,
  setProductDescription,
  setCategory,
  setBackground,
  setVariantCount,
  resetImageGenerator,
} = imageGeneratorSlice.actions;
export default imageGeneratorSlice.reducer;
