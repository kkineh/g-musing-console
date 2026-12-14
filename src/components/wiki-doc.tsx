import Link from "next/link";
import { formatDate } from "@/lib/format";
import { MarkdownBody } from "./markdown-body";

export function WikiDocView({
  category,
  title,
  author,
  body,
  createdAt,
}: {
  category: string;
  title: string;
  author: string;
  body: string;
  createdAt: Date;
}) {
  const categoryHref = `/wiki/${category
    .split("/")
    .filter(Boolean)
    .map(encodeURIComponent)
    .join("/")}`;

  return (
    <div>
      <Link
        href={categoryHref}
        className="mb-3 inline-flex items-center gap-1.5 rounded-lg px-1.5 py-1.5 text-label font-medium text-text-3 hover:bg-surface-2 hover:text-text"
      >
        <svg
          viewBox="0 0 14 14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="size-3.5"
        >
          <path d="M9 2.5L4.5 7 9 11.5" />
        </svg>
        목록으로
      </Link>

      <article className="rounded-2xl border border-line bg-surface px-9 pt-8 pb-10 shadow-card-sm">
        <div className="mb-6">
          <div className="mb-2 text-body-sm text-text-3">
            {category} / {title}
          </div>
          <h2 className="mb-3.5 text-display leading-[1.25] font-bold tracking-[-0.03em]">
            {title}
          </h2>
          <div className="flex items-center gap-2 text-caption text-text-3">
            <span>{author}</span>
            <span aria-hidden>·</span>
            <span className="font-mono">{formatDate(createdAt)}</span>
          </div>
        </div>

        <div className="text-lead leading-[1.9] text-text-2">
          <MarkdownBody>{body}</MarkdownBody>
        </div>
      </article>
    </div>
  );
}
