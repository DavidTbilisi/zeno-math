// A double-click on a base-ten block picture (a Shapes panel block, marked customData.block) splits it into ten of the
// next place; with ten blocks of one place selected, it joins them into one of the place above. One undo step either
// way. Pictures from before the mark are plain drawings and are left to Excalidraw.
import { CaptureUpdateAction } from "@excalidraw/excalidraw";
import type { ExcalidrawElement } from "@excalidraw/excalidraw/element/types";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import { BLOCK_KINDS, blockAt, joinBlocks, splitBlock } from "../math/blockPictures";
import type { MatKind } from "../math/placeValue";
import { blockPieces } from "../math/shapes";
import { itemAt } from "../live/hit";
import { toElements } from "./ShapesPanel";

const kindOf = (el: ExcalidrawElement): MatKind | undefined => {
  const k = el.customData?.block;
  return BLOCK_KINDS.includes(k) ? k : undefined;
};

/**
 * Splits or joins the block at the scene point (x, y); false when there is no block there, so the click goes on.
 * `selectedIds` is what was selected before the double-click began (its first click selects only the block clicked).
 */
export function blockDoubleClick(ex: ExcalidrawImperativeAPI, x: number, y: number, selectedIds: Readonly<Record<string, true>>): boolean {
  const els = ex.getSceneElements();
  const hit = itemAt(els, x, y, (e) => !!kindOf(e));
  if (!hit) return false;
  // A block is the group its picture went in as; its outline is the first rectangle (blockPieces draws it first).
  const group = (e: ExcalidrawElement) => e.groupIds[0] ?? e.id;
  const block = (g: string) => {
    const parts = els.filter((e) => group(e) === g && kindOf(e));
    const outline = parts.find((e) => e.type === "rectangle");
    return outline && { g, parts, at: blockAt(kindOf(outline)!, outline) };
  };

  const one = block(group(hit));
  if (!one) return true;
  const u = one.at.u;
  let [gone, made] = [one.parts, splitBlock(one.at)];
  // Ten blocks of one place selected, this one among them: they join instead.
  const selected = els.filter((e) => selectedIds[e.id]);
  const groups = [...new Set(selected.map(group))];
  if (groups.length === 10 && groups.includes(one.g) && selected.every((e) => kindOf(e))) {
    const chosen = groups.map(block).filter((b) => !!b);
    const joined = joinBlocks(chosen.map((b) => b.at));
    if (joined) [gone, made] = [chosen.flatMap((b) => b.parts), [joined]];
  }
  // A one can't be split: the double-click is still the block's, so it doesn't open the group for editing.
  if (!made) return true;
  const fresh = made.flatMap((b) => toElements(blockPieces(b.kind, b.x, b.y, u), { block: b.kind }));
  const goneIds = new Set(gone.map((e) => e.id));
  ex.updateScene({
    elements: [
      ...ex.getSceneElementsIncludingDeleted().map((e) =>
        goneIds.has(e.id) ? { ...e, isDeleted: true, version: e.version + 1, versionNonce: Math.floor(Math.random() * 2 ** 31) } : e,
      ),
      ...fresh,
    ],
    appState: { selectedElementIds: {}, selectedGroupIds: {}, editingGroupId: null },
    captureUpdate: CaptureUpdateAction.IMMEDIATELY,
  });
  return true;
}
