export type MotionIcon = "arrow" | "check" | "partial" | "gap" | "zip" | "toggle" | "extension" | "mark";

export default function Icon({ name, className }: { name: MotionIcon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" className={className} aria-hidden="true" focusable="false">
      <use href={`/assets/icons.svg#${name}`} />
    </svg>
  );
}
