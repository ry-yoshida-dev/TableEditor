import type { ReactElement } from "react";

import { ICON_SHAPES, type IconName, type IconShape } from "./iconShapes.js";

export interface IconProps {
  readonly name: IconName;
}

/** Line icon, hidden from screen readers; the control it is in carries the label. */
export function Icon({ name }: IconProps): ReactElement {
  const shapes: readonly IconShape[] = ICON_SHAPES[name];
  return (
    <svg className="te-icon" viewBox="0 0 20 20" aria-hidden="true">
      {shapes.map(({ path, tone }) => (
        <path key={path} d={path} className={tone === undefined ? undefined : `te-icon-${tone}`} />
      ))}
    </svg>
  );
}
