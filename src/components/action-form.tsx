"use client";

import { createContext, useContext, useTransition, type FormEvent } from "react";
import { toast } from "sonner";
import type { ActionResult } from "@/lib/action-result";

const Pending = createContext(false);

/// 서버 액션을 부르고 결과를 토스트로 알린다. 실패하면 입력값을 그대로 둔다.
export function ActionForm({
  action,
  resetOnSuccess = false,
  onSuccess,
  className,
  children,
}: {
  action: (formData: FormData) => Promise<ActionResult>;
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  const [pending, startTransition] = useTransition();

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      const result = await action(data);
      if (result.ok) {
        toast.success(result.message);
        if (resetOnSuccess) form.reset();
        onSuccess?.();
      } else {
        toast.error(result.message, { duration: 8000 });
      }
    });
  };

  return (
    <form onSubmit={onSubmit} className={className}>
      <Pending.Provider value={pending}>{children}</Pending.Provider>
    </form>
  );
}

/// ActionForm 안에서 처리 중이면 비활성화하고 문구를 바꾼다.
export function SubmitButton({
  pendingLabel,
  className,
  children,
}: {
  /// 없으면 처리 중에도 문구를 그대로 두고 비활성만 한다.
  pendingLabel?: string;
  className: string;
  children: React.ReactNode;
}) {
  const pending = useContext(Pending);

  return (
    <button
      type="submit"
      disabled={pending}
      className={`${className} disabled:opacity-60`}
    >
      {pending && pendingLabel ? pendingLabel : children}
    </button>
  );
}
