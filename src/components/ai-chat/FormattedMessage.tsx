import { FileSpreadsheet } from "lucide-react";
import type { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong
          key={idx}
          className="font-semibold text-slate-900 dark:text-white"
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-md bg-slate-900/[0.06] px-1.5 py-0.5 font-mono text-[12px] text-slate-800 dark:bg-white/[0.1] dark:text-slate-100"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function isTableSeparator(line: string): boolean {
  return /^\|?[\s:-]+\|[\s|:-]+\|?$/.test(line.trim());
}

function parseTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

export function FormattedMessage({
  content,
  tableLabel,
  rowsLabel,
}: {
  content: string;
  tableLabel: string;
  rowsLabel: (n: number) => string;
}) {
  const lines = content.split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();
    if (!line) {
      i += 1;
      continue;
    }

    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableRow(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(parseTableRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div
          key={`tbl-${i}`}
          className="my-3 overflow-hidden rounded-2xl border border-white/85 bg-white/82 shadow-[0_12px_32px_-18px_rgba(15,23,42,0.22)] backdrop-blur-xl dark:border-white/[0.09] dark:bg-slate-900/72"
        >
          {" "}
          <div className="flex items-center justify-between border-b border-slate-900/[0.06] px-4 py-2 dark:border-white/[0.07]">
            {" "}
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-slate-600 dark:text-slate-300">
              {" "}
              <FileSpreadsheet className="h-3.5 w-3.5 text-slate-400" />{" "}
              {tableLabel}{" "}
            </span>{" "}
            <span className="text-[11px] text-slate-400 tabular-nums">
              {" "}
              {rowsLabel(rows.length)}{" "}
            </span>{" "}
          </div>{" "}
          <div className="overflow-x-auto">
            {" "}
            <table className="w-full min-w-[420px] border-collapse text-left text-[13px]">
              {" "}
              <thead>
                {" "}
                <tr className="border-b border-slate-900/[0.05] dark:border-white/[0.06]">
                  {" "}
                  {headers.map((h, hIdx) => (
                    <th
                      key={hIdx}
                      className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                    >
                      {" "}
                      {h}{" "}
                    </th>
                  ))}{" "}
                </tr>{" "}
              </thead>{" "}
              <tbody>
                {" "}
                {rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="border-b border-slate-900/[0.04] last:border-b-0 dark:border-white/[0.05]"
                  >
                    {" "}
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-4 py-2.5 text-slate-700 dark:text-slate-200 ${
                          cIdx === 0
                            ? "font-semibold text-slate-900 dark:text-white"
                            : "tabular-nums"
                        }`}
                      >
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>,
      );
      continue;
    }

    if (
      line.startsWith("### ") ||
      line.startsWith("## ") ||
      line.startsWith("# ")
    ) {
      blocks.push(
        <h4
          key={`h-${i}`}
          className="mt-3 text-[15px] font-bold tracking-tight text-slate-900 dark:text-white"
        >
          {" "}
          {renderInline(line.replace(/^#{1,3}\s+/, ""))}{" "}
        </h4>,
      );
      i += 1;
      continue;
    }
    if (/^[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*•]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul
          key={`ul-${i}`}
          className="space-y-1.5 pl-5 text-[14.5px] leading-[1.7] text-slate-700 dark:text-slate-200"
        >
          {items.map((item, idx) => (
            <li key={idx} className="list-disc marker:text-slate-400">
              {renderInline(item)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol
          key={`ol-${i}`}
          className="space-y-1.5 pl-5 text-[14.5px] leading-[1.7] text-slate-700 dark:text-slate-200"
        >
          {" "}
          {items.map((item, idx) => (
            <li
              key={idx}
              className="list-decimal marker:font-semibold marker:text-slate-500"
            >
              {" "}
              {renderInline(item)}{" "}
            </li>
          ))}{" "}
        </ol>,
      );
      continue;
    }
    blocks.push(
      <p
        key={`p-${i}`}
        className="text-[14.5px] leading-[1.72] text-slate-800 dark:text-slate-200"
      >
        {renderInline(line)}
      </p>,
    );
    i += 1;
  }

  return <div className="space-y-2.5">{blocks}</div>;
}
