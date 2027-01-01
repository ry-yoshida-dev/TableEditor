/** Place a popup opens at, in the coordinates of the window. */
export interface PopupAnchor {
  readonly left: number;
  readonly top: number;
  readonly bottom: number;
  /** Control that opens and closes the popup; pressing it does not count as pressing outside. */
  readonly control?: Element;
}

/** Place below a control, or above it when there is no room. */
export function anchorTo(control: Element): PopupAnchor {
  const { left, top, bottom } = control.getBoundingClientRect();
  return { left, top, bottom, control };
}

/** Place beside the pointer. */
export function anchorAt({ clientX, clientY }: { readonly clientX: number; readonly clientY: number }): PopupAnchor {
  return { left: clientX, top: clientY, bottom: clientY };
}
