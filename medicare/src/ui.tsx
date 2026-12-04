import { useEffect, useRef, useId, type ReactNode } from "react";
import {
  Bookmark,
  Check,
  ExternalLink,
  MapPin,
  X,
  Building2,
} from "lucide-react";
import type { Source } from "../shared/catalog";
import type { Favorite } from "./api";
import { useApp } from "./context";
export function Modal({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current!;
    const previousFocus = document.activeElement;
    dialog.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = old;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
        previousFocus.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={wide ? "dialog wide" : "dialog"}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-labelledby={titleId}
    >
      <div className="dialog-head">
        <h2 id={titleId}>{title}</h2>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={22} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function SourceLink({
  source,
  full = false,
}: {
  source: Source;
  full?: boolean;
}) {
  return (
    <div className="source">
      <a href={source.url} target="_blank" rel="noreferrer">
        {full ? source.label : "Official source"} <ExternalLink size={12} />
      </a>
      <span>
        Checked{" "}
        {new Date(source.checkedAt + "T00:00:00").toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}
      </span>
    </div>
  );
}
export function Save({ kind, id }: { kind: Favorite["kind"]; id: string }) {
  const { favorites, favorite } = useApp();
  const saved = favorites.some((f) => f.kind === kind && f.id === id);
  return (
    <button
      className={"icon-button save " + (saved ? "is-saved" : "")}
      aria-label={saved ? "Remove from shortlist" : "Save to shortlist"}
      aria-pressed={saved}
      onClick={() => void favorite(kind, id)}
    >
      <Bookmark size={19} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
export function Location({ city, area }: { city: string; area?: string }) {
  return (
    <span className="location">
      <MapPin size={14} />
      {area ? area + ", " : ""}
      {city}
    </span>
  );
}
export function Tags({ items }: { items: string[] }) {
  return (
    <div className="tags">
      {items.map((item) => (
        <span key={item}>{item}</span>
      ))}
    </div>
  );
}
export function Picture({
  src,
  name,
  portrait = false,
}: {
  src?: string;
  name: string;
  portrait?: boolean;
}) {
  const ref = useRef<HTMLImageElement>(null);
  return (
    <div className={"picture " + (portrait ? "portrait" : "")}>
      <div className="picture-fallback">
        <Building2 size={44} strokeWidth={1} />
        <span>{name}</span>
      </div>
      {src && (
        <img
          ref={ref}
          src={src}
          alt={name}
          loading="lazy"
          onError={() => {
            if (ref.current) ref.current.style.display = "none";
          }}
        />
      )}
    </div>
  );
}
export function Feature({ children }: { children: ReactNode }) {
  return (
    <span className="feature">
      <Check size={15} />
      {children}
    </span>
  );
}
export function Empty({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="empty">
      <Building2 size={30} />
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  );
}
export function ErrorMessage({ message }: { message: string }) {
  return message ? (
    <p className="error" role="alert">
      {message}
    </p>
  ) : null;
}
