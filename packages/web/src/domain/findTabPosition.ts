/** Place a dragged tab goes to among the others: after every one whose middle it passed. */
export function findTabPosition(otherMiddles: readonly number[], pointer: number): number {
  return otherMiddles.filter((middle) => middle < pointer).length;
}
