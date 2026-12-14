import { CopyButton } from './CopyButton';

export function CopyRow({ value }: { value: string }) {
  if (!value) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span className="break-all">{value}</span>
      <CopyButton value={value} />
    </span>
  );
}
