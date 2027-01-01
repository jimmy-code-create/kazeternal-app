import {
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
  type   SelectHTMLAttributes,
  useEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, Check, LoaderCircle, X } from 'lucide-react';
import { cn, initials, avatarTone } from '../lib/utils';
import { useToastStore } from '../stores/ui';

/* ---------- Button ---------- */
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'soft' | 'danger' | 'mint';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  loading?: boolean;
  full?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant = 'primary', size = 'md', loading = false, full = false, icon, children, className, disabled, ...rest
}: ButtonProps) {
  return (
    <button
      type="button"
      className={cn('btn', `btn-${variant}`, `btn-${size}`, full && 'btn-full', className)}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <LoaderCircle size={size === 'sm' ? 15 : 18} className="spin" /> : icon}
      {children && <span>{children}</span>}
    </button>
  );
}

export function IconButton({
  label, variant = 'ghost', size = 'md', className, children, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { label: string; variant?: 'ghost' | 'surface' | 'primary'; size?: 'sm' | 'md' }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn('icon-btn', `icon-btn-${variant}`, `icon-btn-${size}`, className)}
      {...rest}
    >
      {children}
    </button>
  );
}

/* ---------- Form fields ---------- */
interface FieldShellProps {
  label?: string;
  hint?: string;
  error?: string;
  optional?: string;
  children: ReactNode;
  className?: string;
}

export function FieldShell({ label, hint, error, optional, children, className }: FieldShellProps) {
  return (
    <label className={cn('field', className)}>
      {label && (
        <span className="field-label">
          {label}
          {optional && <em>{optional}</em>}
        </span>
      )}
      {children}
      {error ? <span className="field-error"><AlertCircle size={13} /> {error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn('input', className)} {...rest} />;
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn('input textarea', className)} {...rest} />;
}

export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn('input select', className)} {...rest}>{children}</select>;
}

/* ---------- Avatar ---------- */
export function Avatar({
  name, src, size = 44, online, className, ring,
}: {
  name: string; src?: string | null; size?: number; online?: boolean; className?: string; ring?: boolean;
}) {
  return (
    <span
      className={cn('avatar', ring && 'avatar-ring', className)}
      style={{ width: size, height: size, fontSize: Math.max(11, size * 0.32) }}
    >
      {src ? (
        <img src={src} alt="" loading="lazy" />
      ) : (
        <span className={cn('avatar-fallback', `tone-${avatarTone(name)}`)}>{initials(name)}</span>
      )}
      {online !== undefined && <i className={cn('presence-dot', online ? 'is-online' : 'is-offline')} />}
    </span>
  );
}

/* ---------- Small pieces ---------- */
export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'neutral' | 'lavender' | 'mint' | 'peach' | 'sky' | 'danger'; className?: string }) {
  return <span className={cn('badge', `badge-${tone}`, className)}>{children}</span>;
}

export function Spinner({ size = 22, className }: { size?: number; className?: string }) {
  return <LoaderCircle size={size} className={cn('spin', className)} aria-label="Loading" />;
}

export function PageLoader({ label }: { label?: string }) {
  return (
    <div className="page-loader">
      <Spinner size={26} />
      {label && <span>{label}</span>}
    </div>
  );
}

export function EmptyState({
  icon, title, body, action, compact = false,
}: { icon?: ReactNode; title: string; body?: string; action?: ReactNode; compact?: boolean }) {
  return (
    <div className={cn('empty', compact && 'empty-compact')}>
      {icon && <div className="empty-icon">{icon}</div>}
      <h3>{title}</h3>
      {body && <p>{body}</p>}
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry, retryLabel = 'Try again' }: { message: string; onRetry?: () => void; retryLabel?: string }) {
  return (
    <div className="error-state">
      <AlertCircle size={20} />
      <span>{message}</span>
      {onRetry && <Button size="sm" variant="secondary" onClick={onRetry}>{retryLabel}</Button>}
    </div>
  );
}

/* ---------- Toggle ---------- */
export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={cn('toggle', checked && 'is-on')}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  );
}

/* ---------- Segmented ---------- */
export function Segmented<T extends string>({
  value, onChange, options, className, size = 'md',
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: ReactNode }[];
  className?: string;
  size?: 'sm' | 'md';
}) {
  return (
    <div className={cn('segmented', `segmented-${size}`, className)} role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          className={cn('segmented-item', value === o.value && 'is-active')}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Modal / Sheet ---------- */
export function Modal({
  open, onClose, title, subtitle, children, footer, size = 'md', sheet = false,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  sheet?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="modal-root" role="presentation">
      <button type="button" className="modal-backdrop" aria-label="Close dialog" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title || 'Dialog'}
        className={cn('modal', `modal-${size}`, sheet && 'modal-sheet')}
      >
        {(title || subtitle) && (
          <header className="modal-head">
            <div>
              {title && <h2>{title}</h2>}
              {subtitle && <p>{subtitle}</p>}
            </div>
            <IconButton label="Close" size="sm" onClick={onClose}><X size={18} /></IconButton>
          </header>
        )}
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({
  open, onClose, onConfirm, title, body, confirmLabel, cancelLabel, danger, loading,
}: {
  open: boolean; onClose: () => void; onConfirm: () => void; title: string; body?: string;
  confirmLabel: string; cancelLabel: string; danger?: boolean; loading?: boolean;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      subtitle={body}
      size="sm"
      footer={(
        <>
          <Button variant="ghost" onClick={onClose}>{cancelLabel}</Button>
          <Button variant={danger ? 'danger' : 'primary'} loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
        </>
      )}
    >
      <span />
    </Modal>
  );
}

/* ---------- Page header ---------- */
export function PageHeader({
  title, subtitle, action, eyebrow,
}: { title: string; subtitle?: string; action?: ReactNode; eyebrow?: string }) {
  return (
    <header className="page-head">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action && <div className="page-head-action">{action}</div>}
    </header>
  );
}

/* ---------- Toast host ---------- */
export function ToastHost() {
  const { toasts, dismiss } = useToastStore();
  return createPortal(
    <div className="toast-host" aria-live="polite">
      {toasts.map((item) => (
        <div key={item.id} className={cn('toast', `toast-${item.kind}`)}>
          <span className="toast-icon">
            {item.kind === 'success' ? <Check size={15} /> : item.kind === 'error' ? <AlertCircle size={15} /> : <span>·</span>}
          </span>
          <span>{item.message}</span>
          <button type="button" aria-label="Dismiss" onClick={() => dismiss(item.id)}><X size={14} /></button>
        </div>
      ))}
    </div>,
    document.body,
  );
}

/* ---------- Image preview ---------- */
export function Lightbox({ src, onClose, alt, closeLabel = 'Close image' }: { src: string | null; onClose: () => void; alt?: string; closeLabel?: string }) {
  const [loaded, setLoaded] = useState(false);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const pointers = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinch = useRef<{ dist: number; scale: number } | null>(null);
  const dragStart = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);

  const clearGesture = () => {
    pointers.current.clear();
    pinch.current = null;
    dragStart.current = null;
    setDragging(false);
    setScale(1);
    setOffset({ x: 0, y: 0 });
  };

  useEffect(() => {
    setLoaded(false);
    clearGesture();
  }, [src]);

  useEffect(() => {
    if (!src) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [src, onClose]);

  if (!src) return null;

  const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* synthetic pointers have no capture */ }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values());
      pinch.current = { dist: Math.max(1, distance(a, b)), scale };
      dragStart.current = null;
      setDragging(true);
    } else if (pointers.current.size === 1) {
      dragStart.current = { x: e.clientX, y: e.clientY, ox: offset.x, oy: offset.y };
      setDragging(true);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size >= 2 && pinch.current) {
      const [a, b] = Array.from(pointers.current.values());
      const nextScale = Math.min(4, Math.max(1, pinch.current.scale * (distance(a, b) / pinch.current.dist)));
      setScale(nextScale);
      if (nextScale <= 1.02) setOffset({ x: 0, y: 0 });
      return;
    }
    if (pointers.current.size === 1 && dragStart.current) {
      const dx = e.clientX - dragStart.current.x;
      const dy = e.clientY - dragStart.current.y;
      if (scale > 1.02) {
        const limitX = (scale - 1) * 160;
        const limitY = (scale - 1) * 220;
        setOffset({
          x: Math.max(-limitX, Math.min(limitX, dragStart.current.ox + dx)),
          y: Math.max(-limitY, Math.min(limitY, dragStart.current.oy + dy)),
        });
      } else {
        // Swipe downward to dismiss the viewer.
        setOffset({ x: dx * 0.25, y: dy > 0 ? dy : dy * 0.2 });
      }
    }
  };

  const finishPointer = (e: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    pointers.current.delete(e.pointerId);
    try { e.currentTarget.releasePointerCapture?.(e.pointerId); } catch { /* ignore */ }
    if (pointers.current.size === 1) {
      const remaining = Array.from(pointers.current.values())[0];
      pinch.current = null;
      dragStart.current = { x: remaining.x, y: remaining.y, ox: offset.x, oy: offset.y };
      return;
    }
    if (pointers.current.size === 0) {
      const start = dragStart.current;
      pinch.current = null;
      dragStart.current = null;
      setDragging(false);
      if (!cancelled && start && scale <= 1.02) {
        const dy = e.clientY - start.y;
        const dx = Math.abs(e.clientX - start.x);
        if (dy > 90 && dx < 140) { onClose(); return; }
      }
      if (scale <= 1.02) setOffset({ x: 0, y: 0 });
    }
  };

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" onClick={onClose}>
      <button type="button" className="lightbox-close" aria-label={closeLabel} onClick={(e) => { e.stopPropagation(); onClose(); }}><X size={22} /></button>
      <div
        className={cn('lightbox-stage', dragging && 'is-dragging', scale > 1.02 && 'is-zoomed')}
        onClick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => finishPointer(e)}
        onPointerCancel={(e) => finishPointer(e, true)}
        onWheel={(e) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); setScale((s) => Math.min(4, Math.max(1, s - e.deltaY * 0.004))); } }}
      >
        {!loaded && <div className="lightbox-placeholder" aria-hidden="true" />}
        <img
          className={cn('lightbox-img', loaded && 'is-loaded')}
          src={src}
          alt={alt || 'Shared media'}
          draggable={false}
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`,
            transition: dragging ? 'none' : 'transform .2s var(--ease)',
          }}
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          onDragStart={(e) => e.preventDefault()}
        />
      </div>
    </div>,
    document.body,
  );
}
