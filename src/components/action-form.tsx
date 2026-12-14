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

/// 처리 중에도 문구 자리를 그대로 두고(투명) 그 위에 스피너를 겹친다. 버튼 폭이 변하지 않는다.
export function PendingLabel({
  pending,
  children,
}: {
  pending: boolean;
  children: React.ReactNode;
}) {
  return (
    <span className="relative inline-flex items-center justify-center">
      <span className={pending ? "invisible" : undefined}>{children}</span>
      {pending && (
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          aria-hidden
          className="absolute size-3.5 motion-safe:animate-spin"
        >
          <path d="M8 2a6 6 0 1 0 6 6" />
        </svg>
      )}
    </span>
  );
}

/// ActionForm 안에서 처리 중이면 비활성화하고 문구 위에 스피너를 보인다.
export function SubmitButton({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  const pending = useContext(Pending);

  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      className={`${className} disabled:opacity-60`}
    >
      <PendingLabel pending={pending}>{children}</PendingLabel>
    </button>
  );
}
