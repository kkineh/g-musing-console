"use client";

import { useState } from "react";
import type { ActionResult } from "@/lib/action-result";
import { ActionForm, SubmitButton } from "./action-form";
import { SCORE_CRITERIA, averageOf, type ScoreKey } from "@/lib/scores";

const SCORE_STEPS = Array.from({ length: 11 }, (_, i) => i);

export type ScoreValues = Partial<Record<ScoreKey, number | null>> & {
  note?: string | null;
};

export function ScoreForm({
  turnId,
  chatId,
  initial,
  action,
  submitLabel = "채점 저장",
}: {
  turnId: number;
  chatId?: number;
  initial?: ScoreValues | null;
  action: (formData: FormData) => Promise<ActionResult>;
  submitLabel?: string;
}) {
  const [values, setValues] = useState<Record<string, number | null>>(() =>
    Object.fromEntries(
      SCORE_CRITERIA.map((c) => [c.key, initial?.[c.key] ?? 5]),
    ),
  );

  const average = averageOf(SCORE_CRITERIA.map((c) => values[c.key]));
  const scoredCount = SCORE_CRITERIA.filter(
    (c) => typeof values[c.key] === "number",
  ).length;

  return (
    <ActionForm action={action} className="flex flex-col gap-4">
      <input type="hidden" name="turnId" value={turnId} />
      {chatId !== undefined && (
        <input type="hidden" name="chatId" value={chatId} />
      )}

      <div className="flex flex-col gap-3.5">
        {SCORE_CRITERIA.map((c) => {
          const value = values[c.key];
          const off = value === null;

          return (
            <div key={c.key}>
              <div className="mb-1.5 flex items-baseline gap-2">
                <span className="text-body-sm font-medium text-text">
                  {c.label}
                </span>
                <span className="text-caption text-text-3">{c.hint}</span>
                <span className="ml-auto font-mono text-label font-bold tabular-nums text-accent-deep">
                  {off ? "—" : `${value}점`}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div
                  role="radiogroup"
                  aria-label={`${c.label} 점수`}
                  className={`flex flex-1 gap-1 ${off ? "opacity-40" : ""}`}
                >
                  {SCORE_STEPS.map((n) => (
                    <label key={n} className="flex-1">
                      <input
                        type="radio"
                        name={`pick-${c.key}`}
                        value={n}
                        checked={value === n}
                        disabled={off}
                        onChange={() =>
                          setValues((v) => ({ ...v, [c.key]: n }))
                        }
                        className="peer sr-only"
                      />
                      <span className="block cursor-pointer rounded-lg border border-line bg-surface-2 py-1.5 text-center font-mono text-label tabular-nums text-text-2 peer-enabled:peer-not-checked:hover:border-gray-node-line peer-enabled:peer-not-checked:hover:text-text peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:font-bold peer-checked:text-accent-deep peer-focus-visible:outline-2 peer-focus-visible:outline-accent-line peer-disabled:cursor-default">
                        {n}
                      </span>
                    </label>
                  ))}
                </div>
                <label className="flex cursor-pointer items-center gap-1.5 text-caption text-text-3">
                  <input
                    type="checkbox"
                    checked={off}
                    onChange={(e) =>
                      setValues((v) => ({
                        ...v,
                        [c.key]: e.target.checked ? null : 5,
                      }))
                    }
                    className="accent-[var(--accent)]"
                  />
                  해당 없음
                </label>
              </div>

              <input
                type="hidden"
                name={c.key}
                value={off ? "" : String(value)}
              />
            </div>
          );
        })}
      </div>

      <textarea
        name="note"
        rows={2}
        defaultValue={initial?.note ?? ""}
        placeholder="채점 사유 (선택)"
        className="w-full resize-none rounded-lg border border-line bg-surface-2 px-3 py-2 text-body-sm text-text outline-none placeholder:text-text-3 focus:outline-2 focus:outline-accent-line"
      />

      <div className="flex items-center gap-3">
        <span className="text-label text-text-3">
          평균{" "}
          <span className="font-mono text-lead font-bold text-accent-deep">
            {scoredCount ? `${average.toFixed(1)}점` : "—"}
          </span>
          {scoredCount < SCORE_CRITERIA.length && (
            <span className="ml-1.5 text-caption">
              {SCORE_CRITERIA.length - scoredCount}개 제외
            </span>
          )}
        </span>
        <Submit label={submitLabel} />
      </div>
    </ActionForm>
  );
}

function Submit({ label }: { label: string }) {
  return (
    <SubmitButton
      pendingLabel="저장 중…"
      className="ml-auto rounded-lg bg-accent px-3.5 py-2 text-label font-semibold text-on-accent hover:bg-accent-deep"
    >
      {label}
    </SubmitButton>
  );
}
