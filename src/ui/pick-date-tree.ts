import { Notice } from "obsidian";

import type DateTreesPlugin from "../main";
import type { DateTreeEntry } from "../types";
import { collectDateTreeErrors } from "../core/validators";
import { pick } from "./picker";

/**
 * Asks the user to pick a configured date tree, using `title` for the picker.
 * Returns the only tree without asking when just one is configured. Returns
 * `null` when no trees are configured or the user cancels.
 */
async function pickDateTree(
  plugin: DateTreesPlugin,
  title: string,
): Promise<DateTreeEntry | null> {
  // If there are no date trees, tell the user and stop here.
  const { trees } = plugin.settings;
  if (trees.length === 0) {
    new Notice("No date trees configured.");
    return null;
  }

  // If there's only one date tree, use it without asking.
  if (trees.length === 1) {
    return trees[0]!;
  }

  // Otherwise, show every tree along with any problems it has.
  const choices = trees.map((entry) => ({
    entry,
    errors: collectDateTreeErrors(plugin.app.vault, entry),
  }));
  const result = await pick(
    plugin.app,
    choices,
    ({ entry }) => entry.folderPath,
    {
      placeholder: "Pick a date tree…",
      title,
      errors: ({ errors }) => errors,
    },
  );

  // If the user cancelled the picker, there's no tree to return.
  return result.wasCancelled ? null : result.value.entry;
}

export { pickDateTree };
