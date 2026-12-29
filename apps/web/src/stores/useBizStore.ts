import { create } from "zustand";
import { type UserBiz } from "@evasenglish/contracts";

type Props = {
  biz: null | UserBiz;
  setBiz: (biz: null | UserBiz) => void;
};

export const useBizStore = create<Props>((set) => ({
  biz: null,
  setBiz: (biz) => set({ biz }),
}));
