import type { MouseEvent, ReactElement, ReactNode } from "react";

export interface ToolButtonProps {
  readonly label: string;
  /** Keys that do the same, shown in the tooltip. */
  readonly shortcut?: string;
  /** Given for a button that is on or off. */
  readonly isPressed?: boolean;
  readonly isDisabled?: boolean;
  /** Given for a button that opens a popup. */
  readonly isOpen?: boolean;
  readonly onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Icon of the button. */
  readonly children: ReactNode;
}

/** Icon button of a toolbar, with its label as tooltip. */
export function ToolButton({ label, shortcut, isPressed, isDisabled = false, isOpen, onClick, children }: ToolButtonProps): ReactElement {
  return (
    <button
      type="button"
      className="te-tool"
      aria-label={label}
      title={shortcut === undefined ? label : `${label} (${shortcut})`}
      aria-pressed={isPressed}
      aria-expanded={isOpen}
      aria-haspopup={isOpen === undefined ? undefined : "dialog"}
      disabled={isDisabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
