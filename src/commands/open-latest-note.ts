import { Notice } from "obsidian";

import { findLatestNote } from "../core/date-tree-navigation";
import type DateTreesPlugin from "../main";
import type { DateTreeEntry } from "../types";
import { openFileInNewTabOrFocusExistingTab } from "../ui/open-file";
import { pickDateTree } from "../ui/pick-date-tree";

/**
 * Lets the user pick a configured date tree, then opens the day note with the
 * latest date in it. Never creates a note.
 */
async function pickDateTreeAndOpenLatestNote(
  plugin: DateTreesPlugin,
): Promise<void> {
  // Ask which tree to use. If there's nothing to pick or the user cancelled,
  // stop here.
  const entry = await pickDateTree(plugin, "Latest note in date tree");
  if (!entry) {
    return;
  }

  await openLatestNoteInTree(plugin, entry);
}

/**
 * Opens the day note with the latest date in the given date tree. Shows a
 * notice instead when the tree is missing or has no day notes.
 */
async function openLatestNoteInTree(
  plugin: DateTreesPlugin,
  entry: DateTreeEntry,
): Promise<void> {
  // If this tree was removed from the settings, tell the user and stop here.
  if (!plugin.settings.trees.includes(entry)) {
    new Notice(`Date tree is no longer configured: ${entry.folderPath}`);
    return;
  }

  // Find the latest day note. If the tree is broken or empty, tell the user
  // and stop here.
  const result = findLatestNote(plugin.app.vault, entry);
  if (result.status === "invalid-tree") {
    new Notice(`Date tree folder not found: ${entry.folderPath}`);
    return;
  }
  if (result.status === "no-notes") {
    new Notice(`No notes in date tree: ${entry.folderPath}`);
    return;
  }

  // Focus the note if it's already open in a tab. Otherwise, open a new tab.
  await openFileInNewTabOrFocusExistingTab(plugin.app.workspace, result.note);
}

export { pickDateTreeAndOpenLatestNote, openLatestNoteInTree };
