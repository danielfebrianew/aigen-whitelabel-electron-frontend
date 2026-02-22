// src/store/store.ts
import { configureStore } from '@reduxjs/toolkit';
import videoGeneratorReducer from './videoGeneratorSlice';
import imageGeneratorReducer from './imageGeneratorSlice';
import videoGeneratorProReducer from './videoGeneratorProSlice';

export const store = configureStore({
    reducer: {
        videoGenerator: videoGeneratorReducer,
        imageGenerator: imageGeneratorReducer,
        videoGeneratorPro: videoGeneratorProReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch
