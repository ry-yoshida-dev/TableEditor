import { type RefObject, useCallback, useLayoutEffect, useState } from "react";

/** Visible part of a scrolled element, in the pixels of its content. */
export interface Viewport {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface ViewportHandle {
  readonly viewport: Viewport;
  /** Read the element again, such as when it was scrolled. */
  readonly measure: () => void;
}

/** Follow the size of a scrolled element, and its scrolling through `measure`. */
export function useViewport(elementRef: RefObject<HTMLElement | null>): ViewportHandle {
  const [viewport, setViewport] = useState<Viewport>({ left: 0, top: 0, width: 0, height: 0 });
  const measure = useCallback(() => {
    const element = elementRef.current;
    if (element !== null) {
      setViewport({
        left: element.scrollLeft,
        top: element.scrollTop,
        width: element.clientWidth,
        height: element.clientHeight,
      });
    }
  }, [elementRef]);
  useLayoutEffect(() => {
    const element = elementRef.current;
    if (element === null) {
      return undefined;
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [elementRef, measure]);
  return { viewport, measure };
}
