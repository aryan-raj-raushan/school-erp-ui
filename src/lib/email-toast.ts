import { toast } from 'sonner';

/** Shows a spinner toast while an email goes out, then turns that same toast into the outcome. */
export function emailToast(pendingMessage: string) {
  const id = toast.loading(pendingMessage);
  return {
    success: (message: string, description?: string) => toast.success(message, { id, description }),
    warning: (message: string, description?: string) => toast.warning(message, { id, description }),
    error: (message: string) => toast.error(message, { id }),
    dismiss: () => toast.dismiss(id),
  };
}
