import { type KeyboardEvent, type ReactElement, type ReactNode, useEffect, useLayoutEffect, useRef } from "react";

import type { PopupAnchor } from "./PopupAnchor.js";

export interface PopupProps {
  readonly anchor: PopupAnchor;
  readonly label: string;
  readonly role: "dialog" | "menu";
  /** Called when Escape or a place outside is pressed. */
  readonly onClose: () => void;
  readonly children: ReactNode;
}

const WINDOW_MARGIN = 6;
const ANCHOR_GAP = 3;

/** Floating panel above the whole page, closed by pressing Escape or outside it. The arrow keys move between its controls. */
export function Popup({ anchor, label, role, onClose, children }: PopupProps): ReactElement {
  const panelRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (panel === null) {
      return undefined;
    }
    panel.showPopover();
    // Keys reach the popup from the start; its content may move the focus on.
    panel.focus();
    const { width, height } = panel.getBoundingClientRect();
    const below = anchor.bottom + ANCHOR_GAP;
    const top = below + height + WINDOW_MARGIN > window.innerHeight ? anchor.top - height - ANCHOR_GAP : below;
    panel.style.left = `${Math.max(WINDOW_MARGIN, Math.min(anchor.left, window.innerWidth - width - WINDOW_MARGIN))}px`;
    panel.style.top = `${Math.max(WINDOW_MARGIN, top)}px`;
    return () => panel.hidePopover();
  }, [anchor]);

  useEffect(() => {
    const closeOutside = ({ target }: PointerEvent): void => {
      if (target instanceof Node && panelRef.current?.contains(target) !== true && anchor.control?.contains(target) !== true) {
        onClose();
      }
    };
    document.addEventListener("pointerdown", closeOutside, true);
    return () => document.removeEventListener("pointerdown", closeOutside, true);
  }, [anchor, onClose]);

  const handleKey = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.nativeEvent.isComposing) {
      return;
    }
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveFocus(event.currentTarget, event.key === "ArrowDown" ? 1 : -1);
    }
  };

  return (
    <div ref={panelRef} popover="manual" tabIndex={-1} className="te-popup" role={role} aria-label={label} onKeyDown={handleKey}>
      {children}
    </div>
  );
}

function moveFocus(panel: HTMLElement, step: 1 | -1): void {
  const controls = [...panel.querySelectorAll<HTMLElement>("input, button:not(:disabled)")];
  const current = controls.findIndex((control) => control === document.activeElement);
  const next = current < 0 ? (step > 0 ? 0 : controls.length - 1) : current + step;
  controls[next]?.focus();
}
