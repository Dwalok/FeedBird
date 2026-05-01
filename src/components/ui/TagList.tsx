"use client";

export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {tags.slice(0, 5).map((tag) => (
        <span
          key={tag}
          className="rounded-full border border-line/60 bg-panelAlt/60 px-3 py-1 text-[11px] font-medium text-muted"
        >
          #{tag}
        </span>
      ))}
    </div>
  );
}
