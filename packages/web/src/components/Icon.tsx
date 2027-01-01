import { Icon as ShapeIcon } from "@style-controls/web";
import type { ReactElement } from "react";

import { ICON_SHAPES, type IconName } from "./iconShapes.js";

export interface IconProps {
  readonly name: IconName;
}

/** Icon of the editor by its name. */
export function Icon({ name }: IconProps): ReactElement {
  return <ShapeIcon shapes={ICON_SHAPES[name]} />;
}
