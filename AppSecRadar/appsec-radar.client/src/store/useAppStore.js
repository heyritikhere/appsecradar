import { create } from 'zustand';

const useAppStore = create((set) => ({
  activeTab: 'swagger',
  headersResult: null,
  jwtResult: null,
  swaggerResult: null,
  isLoadingHeaders: false,
  isLoadingJwt: false,
  isLoadingSwagger: false,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setHeadersResult: (result) => set({ headersResult: result }),
  setJwtResult: (result) => set({ jwtResult: result }),
  setSwaggerResult: (result) => set({ swaggerResult: result }),
  setLoadingHeaders: (val) => set({ isLoadingHeaders: val }),
  setLoadingJwt: (val) => set({ isLoadingJwt: val }),
  setLoadingSwagger: (val) => set({ isLoadingSwagger: val }),
  clearAll: () => set({ headersResult: null, jwtResult: null, swaggerResult: null }),
}));

export default useAppStore;
