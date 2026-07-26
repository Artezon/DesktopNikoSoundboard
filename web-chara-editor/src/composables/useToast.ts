import { reactive } from "vue";

interface ToastState {
  message: string;
  visible: boolean;
  error: boolean;
}

const state = reactive<ToastState>({
  message: "",
  visible: false,
  error: false,
});

let timer: number | null = null;

export function useToast() {
  function showToast(msg: string, isError = false) {
    state.message = msg;
    state.error = isError;
    state.visible = true;
    if (timer) clearTimeout(timer);
    timer = window.setTimeout(() => {
      state.visible = false;
    }, 2500);
  }

  function hideToast() {
    state.visible = false;
    if (timer) clearTimeout(timer);
    timer = null;
  }

  return { state, showToast, hideToast };
}
