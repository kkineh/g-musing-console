"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { EngineEvent, TraceStep } from "@/lib/engine";
import { cancelAction } from "@/app/actions";
import { formatDuration } from "@/lib/format";
import { ActionForm, SubmitButton } from "./action-form";
import { MarkdownBody } from "./markdown-body";

export function LiveTurn({
  turnId,
  chatId,
}: {
  turnId: number;
  chatId: number;
}) {
  const [steps, setSteps] = useState<TraceStep[]>([]);
  const [answer, setAnswer] = useState("");
  const router = useRouter();

  useEffect(() => {
    const source = new EventSource(`/api/turns/${turnId}/stream`);

    source.onmessage = (e) => {
      const event = JSON.parse(e.data) as EngineEvent;
      if (event.kind === "step") setSteps((prev) => [...prev, event.step]);
      if (event.kind === "delta") setAnswer((prev) => prev + event.text);
    };

    source.addEventListener("done", () => {
      source.close();
      router.refresh();
    });

    source.onerror = () => {
      source.close();
      router.refresh();
    };

    return () => source.close();
  }, [turnId, router]);

  return (
    <div>
      {steps.length > 0 && (
        <div className="mb-4 flex flex-col gap-1.5 rounded-xl border border-line bg-surface-2 px-4 py-3">
          {steps.map((step, i) => (
            <div
              key={`${step.label}-${i}`}
              className="flex items-center gap-2.5 text-body-sm text-text-2"
            >
              <svg
                viewBox="0 0 14 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="size-[15px] shrink-0 text-good"
              >
                <path d="M2.5 7.5l3 3 6-7" />
              </svg>
              <span>
                {step.label}
                {step.detail ? ` — ${step.detail}` : ""}
              </span>
              <span className="ml-auto font-mono text-caption text-text-3 tabular-nums">
                {formatDuration(step.elapsedMs - (steps[i - 1]?.elapsedMs ?? 0))}
              </span>
            </div>
          ))}
        </div>
      )}

      {answer ? (
        <div className="text-lead leading-[1.85] text-text-2 [&>:last-child]:after:ml-0.5 [&>:last-child]:after:inline-block [&>:last-child]:after:h-4 [&>:last-child]:after:w-[2px] [&>:last-child]:after:translate-y-0.5 [&>:last-child]:after:animate-pulse [&>:last-child]:after:bg-accent [&>:last-child]:after:content-['']">
          <MarkdownBody>{answer}</MarkdownBody>
        </div>
      ) : (
        <p className="flex items-center gap-2 text-lead text-text-3">
          <span className="inline-block size-1.5 animate-pulse rounded-full bg-accent" />
          엔진이 처리하고 있습니다…
        </p>
      )}

      <ActionForm action={cancelAction} className="mt-4">
        <input type="hidden" name="turnId" value={turnId} />
        <input type="hidden" name="chatId" value={chatId} />
        <SubmitButton
          pendingLabel="취소 중…"
          className="rounded-lg bg-surface-3 px-3.5 py-1.5 text-label font-medium text-text-2 hover:bg-line hover:text-text"
        >
          취소
        </SubmitButton>
      </ActionForm>
    </div>
  );
}
