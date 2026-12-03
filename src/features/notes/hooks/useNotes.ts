import {
  FolderRecord,
  foldersCollection,
  fromNoteRecord,
  NoteRecord,
  notesCollection,
  toNoteRecord,
  uiStateCollection,
} from "@/shared/db/collections";
import { Folder } from "../models/NoteFolder";
import { useLiveQuery } from "@tanstack/react-db";
import { useCallback, useMemo } from "react";
import { v4 as uuidv4 } from "uuid";
import { useUIState } from "@/shared/hooks/useUIState";
import { showUndoToast } from "@/shared/utils/undoToast";
import { toast } from "react-toastify";
import { unlockEasterEgg } from "@/shared/utils/engagementTracker";

const checkNoteEasterEggs = (note: Note) => {
  const firstLine = note.text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) => line.length > 0);

  if (firstLine) {
    const cleanTitle = firstLine.replace(/^#+\s*/, "").trim().toLocaleLowerCase();
    if (
      (cleanTitle === "ugly duckling" || cleanTitle === "البطة القبيحة") &&
      unlockEasterEgg("ugly-duckling", "notes:title")
    ) {
      toast.info("Plot twist: it was a swan all along. 🦢✨");
    }

    if (
      /^>\s*dear swan,\s*\S/i.test(firstLine) &&
      unlockEasterEgg("postcard-from-the-pond", "notes:blockquote")
    ) {
      toast.info("Your letter reached the pond. 💌");
    }
  }

  const allNoteRecords = Array.from(notesCollection.state.values());
  const pinnedCount = allNoteRecords.filter((n) => n.isPined).length;
  if (pinnedCount >= 5 && unlockEasterEgg("pin-hoarder", "notes:pin")) {
    toast.info("If everything is pinned, is anything pinned? 📌");
  }

  const sameFolderColors = new Set(
    allNoteRecords
      .filter((n) => (n.folderId ?? "") === (note.folderId ?? "") && n.text.trim() !== "")
      .map((n) => n.color)
  );
  if (
    sameFolderColors.size >= 5 &&
    unlockEasterEgg("sticky-rainbow", "notes:colors")
  ) {
    toast.success("You made a rainbow out of reminders. 🌈");
  }
};

const checkFolderEasterEggs = (name: string, folderId: string) => {
  if (
    name.trim().toLocaleLowerCase() === "untitled folder" &&
    unlockEasterEgg("folder-in-disguise", "notes:folder-name")
  ) {
    toast.info("Bold name for a folder in hiding. 🥸");
  }

  let depth = 0;
  const visited = new Set<string>();
  let cursor: string | undefined = folderId;
  while (cursor && !visited.has(cursor)) {
    visited.add(cursor);
    const record = foldersCollection.state.get(cursor);
    if (!record) break;
    depth += 1;
    cursor = record.parentId;
  }
  if (depth >= 4 && unlockEasterEgg("folder-labyrinth", "notes:folder-depth")) {
    toast.info("Four folders deep. Hope you brought breadcrumbs. 🧭");
  }
};

const restoreRecords = (notes: NoteRecord[], folders: FolderRecord[]) => {
  const missingFolders = folders.filter((folder) => !foldersCollection.state.has(folder.id));
  const missingNotes = notes.filter((note) => !notesCollection.state.has(note.id));
  if (missingFolders.length) foldersCollection.insert(missingFolders);
  if (missingNotes.length) notesCollection.insert(missingNotes);
};

// Move this to a shared location or duplicate for now.
export const stickyNoteColors = {
  gold: { note: "#302819", text: "#F6E7C8", accent: "#EBC351", label: "Honey Gold" },
  darkOrange: { note: "#332219", text: "#F9DFD0", accent: "#F2995D", label: "Warm Amber" },
  hotPink: { note: "#331D2A", text: "#FBD6EA", accent: "#F08CC0", label: "Berry Rose" },
  darkTurquoise: { note: "#182D30", text: "#CFEFF3", accent: "#5ECBD4", label: "Deep Teal" },
  greenYellow: { note: "#262E1B", text: "#E4F1CE", accent: "#B5DB6B", label: "Olive Lime" },
  tomatoRed: { note: "#351E1D", text: "#FCD8D5", accent: "#F08074", label: "Terracotta" },
  lightSkyBlue: { note: "#1A2936", text: "#D5E9FA", accent: "#7EC2F8", label: "Sky Mist" },
  plum: { note: "#2D2134", text: "#EEDCF8", accent: "#CFA0E8", label: "Soft Plum" },
  mediumSpringGreen: { note: "#182E25", text: "#D0F3E4", accent: "#66D9A8", label: "Mint Leaf" },
  lightCoral: { note: "#342124", text: "#FADADD", accent: "#EE8D96", label: "Coral Dusk" },
  moccasin: { note: "#30271E", text: "#F5E5D3", accent: "#E6BC8A", label: "Warm Sand" },
  paleTurquoise: { note: "#1B2E30", text: "#D6F1F3", accent: "#88D6DC", label: "Sea Glass" },
  lavender: { note: "#262336", text: "#E5E0FA", accent: "#B3A6F2", label: "Lavender" },
  wheat: { note: "#2B2620", text: "#EFE6D8", accent: "#D9C3A3", label: "Parchment" },
  lightPink: { note: "#33222A", text: "#F9DCE8", accent: "#EDA6C2", label: "Blush Pink" },
} as const;

export type StickyNoteColor = keyof typeof stickyNoteColors;

export interface Note {
  id: string;
  text: string;
  date: Date;
  lastChange: Date;
  isPined: boolean;
  color: StickyNoteColor;
  folderId?: string;
}

export interface NotesSelection {
  noteIds: string[];
  folderIds: string[];
}

export type NotesClipboardMode = "copy" | "move";

/**
 * Custom hook for managing notes and note folders using TanStack DB.
 *
 * This hook handles all operations related to notes including creation, deletion, updating,
 * and organization into folders. It also manages specific UI state related to notes,
 * such as current sorting order and selected folder filter.
 *
 * @returns {object} An object containing:
 * - `notes`: The list of all notes.
 * - `folders`: The list of all note folders.
 * - `sortOptions`, `sortValue`, `orderReversed`, `selectedFolder`: State and options for filtering/sorting notes.
 * - `createFolder`, `renameFolder`, `deleteFolder`: Functions to manage folders.
 * - `createNewNote`: Function to create a new note (potentially in the selected folder) and return its ID.
 * - `deleteNote`, `updateNote`: CRUD functions for notes.
 * - `getNoteById`: Helper to find a specific note.
 * - Setters for state: `setSortValue`, `setOrderReversed`, `setSelectedFolder`.
 */
export const useNotes = () => {
  const { data: noteRecords = [] } = useLiveQuery((q) =>
    q.from({ notes: notesCollection })
  );
  const { data: folderRecords = [] } = useLiveQuery((q) =>
    q.from({ folders: foldersCollection })
  );

  const { uiState, updateUIState } = useUIState();

  const notes = useMemo<Note[]>(
    () =>
      noteRecords.map((note) => ({
        ...fromNoteRecord(note),
        color: note.color as StickyNoteColor,
      })),
    [noteRecords]
  );

  const folders = useMemo<Folder[]>(
    () => folderRecords.map((folder) => ({ ...folder })),
    [folderRecords]
  );

  const folderMap = useMemo(
    () => new Map(folders.map((folder) => [folder.id, folder])),
    [folders]
  );

  const sortOptions = ["Date created", "Date modified"];
  const sortValue = uiState.sortValue;
  const orderReversed = uiState.orderReversed;
  const selectedFolder = uiState.selectedFolder;

  const setSortValue = useCallback(
    (value: string | ((prev: string) => string)) => {
      updateUIState((draft) => {
        draft.sortValue = typeof value === "function" ? value(draft.sortValue) : value;
      });
    },
    [updateUIState]
  );

  const setOrderReversed = useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      updateUIState((draft) => {
        draft.orderReversed =
          typeof value === "function" ? value(draft.orderReversed) : value;
      });
    },
    [updateUIState]
  );

  const setSelectedFolder = useCallback(
    (value: string | ((prev: string) => string)) => {
      updateUIState((draft) => {
        draft.selectedFolder =
          typeof value === "function" ? value(draft.selectedFolder) : value;
      });
    },
    [updateUIState]
  );

  const deleteNote = useCallback((deletedNote: Note) => {
    const snapshot = notesCollection.state.get(deletedNote.id);
    if (!snapshot) return;
    notesCollection.delete(deletedNote.id);
    if (snapshot.text.trim() === "") return;
    showUndoToast("Note deleted", () => restoreRecords([{ ...snapshot }], []));
  }, []);

  /**
   * Persists a note. `touch` (default true) stamps `lastChange` with now; pass false for
   * metadata-only edits (pin, colour, folder) or when the caller already set `lastChange`.
   */
  const updateNote = useCallback((updatedNote: Note, { touch = true }: { touch?: boolean } = {}) => {
    const nextNote = toNoteRecord({
      ...updatedNote,
      lastChange: touch ? new Date() : updatedNote.lastChange,
      color: updatedNote.color,
    });
    notesCollection.update(updatedNote.id, (draft) => {
      draft.text = nextNote.text;
      draft.lastChange = nextNote.lastChange;
      draft.isPined = nextNote.isPined;
      draft.color = nextNote.color;
      draft.folderId = nextNote.folderId;
    });
    checkNoteEasterEggs(updatedNote);
  }, []);

  const createFolder = useCallback(
    (name: string, parentId?: string) => {
      const currentUI = uiStateCollection.state.get("global");
      const resolvedParentId =
        parentId === undefined ? currentUI?.selectedFolder || undefined : parentId || undefined;
      const newFolder: FolderRecord = { id: uuidv4(), name, parentId: resolvedParentId };
      foldersCollection.insert(newFolder);
      checkFolderEasterEggs(name, newFolder.id);
      setSelectedFolder(newFolder.id);
      return newFolder.id;
    },
    [setSelectedFolder]
  );

  const renameFolder = useCallback((id: string, name: string) => {
    foldersCollection.update(id, (draft) => {
      draft.name = name;
    });
    checkFolderEasterEggs(name, id);
  }, []);

  const deleteFolder = useCallback(
    (id: string) => {
      const allFolders = Array.from(foldersCollection.state.values());
      const byParent = new Map<string, string[]>();
      allFolders.forEach((folder) => {
        const parentKey = folder.parentId ?? "";
        const ids = byParent.get(parentKey) ?? [];
        ids.push(folder.id);
        byParent.set(parentKey, ids);
      });

      const deletedIds = new Set<string>();
      const stack = [id];
      while (stack.length) {
        const current = stack.pop();
        if (!current || deletedIds.has(current)) continue;
        deletedIds.add(current);
        const childIds = byParent.get(current) ?? [];
        childIds.forEach((childId) => stack.push(childId));
      }

      foldersCollection.delete(Array.from(deletedIds));
      const currentNotes = Array.from(notesCollection.state.values());
      const notesToUpdate = currentNotes.filter(
        (note) => note.folderId && deletedIds.has(note.folderId)
      );
      
      if (notesToUpdate.length) {
        notesCollection.update(
          notesToUpdate.map((note) => note.id),
          (drafts) => {
            drafts.forEach((draft) => {
              draft.folderId = undefined;
            });
          }
        );
      }
      
      const currentUI = uiStateCollection.state.get("global");
      if (currentUI && deletedIds.has(currentUI.selectedFolder)) {
        const deletedRoot = allFolders.find((folder) => folder.id === id);
        const fallback = deletedRoot?.parentId ?? "";
        updateUIState((draft) => {
          draft.selectedFolder = deletedIds.has(fallback) ? "" : fallback;
        });
      }
    },
    [updateUIState]
  );

  const getNoteById = useCallback(
    (id: string): Note | undefined => {
      return notes.find((note) => note.id === id);
    },
    [notes]
  );

  const createNewNote = useCallback((): string => {
    const currentUI = uiStateCollection.state.get("global");
    const currentFolder = currentUI?.selectedFolder;

    const newNote: Note = {
      id: uuidv4(),
      text: "",
      date: new Date(),
      lastChange: new Date(),
      isPined: false,
      color: "wheat",
      folderId: currentFolder || undefined,
    };
    notesCollection.insert(
      toNoteRecord({
        ...newNote,
        color: newNote.color,
      })
    );
    return newNote.id;
  }, []);

  const selectedFolderPath = useMemo(() => {
    if (!selectedFolder) return [] as Folder[];
    const path: Folder[] = [];
    const visited = new Set<string>();
    let currentId: string | undefined = selectedFolder;
    while (currentId && !visited.has(currentId)) {
      visited.add(currentId);
      const folder = folderMap.get(currentId);
      if (!folder) break;
      path.unshift(folder);
      currentId = folder.parentId;
    }
    return path;
  }, [folderMap, selectedFolder]);

  const deleteEmptyNotes = useCallback(() => {
    const emptyIds = Array.from(notesCollection.state.values())
      .filter((note) => note.text === "")
      .map((note) => note.id);
    if (emptyIds.length) {
      notesCollection.delete(emptyIds);
    }
  }, []);

  const deleteSelection = useCallback(
    ({ noteIds, folderIds }: NotesSelection) => {
      const folderSet = new Set(folderIds);
      const allFolders = Array.from(foldersCollection.state.values());
      const byParent = new Map<string, string[]>();
      allFolders.forEach((folder) => {
        const parentKey = folder.parentId ?? "";
        const ids = byParent.get(parentKey) ?? [];
        ids.push(folder.id);
        byParent.set(parentKey, ids);
      });

      const allDeletedFolderIds = new Set<string>();
      const stack = [...folderSet];
      while (stack.length) {
        const current = stack.pop();
        if (!current || allDeletedFolderIds.has(current)) continue;
        allDeletedFolderIds.add(current);
        const childIds = byParent.get(current) ?? [];
        childIds.forEach((childId) => stack.push(childId));
      }

      const currentNotes = Array.from(notesCollection.state.values());
      const noteIdsFromDeletedFolders = currentNotes
        .filter((note) => note.folderId && allDeletedFolderIds.has(note.folderId))
        .map((note) => note.id);

      const allNoteIds = new Set([...noteIds, ...noteIdsFromDeletedFolders]);
      const noteSnapshots = Array.from(allNoteIds)
        .map((id) => notesCollection.state.get(id))
        .filter((note): note is NoteRecord => Boolean(note))
        .map((note) => ({ ...note }));
      const folderSnapshots = Array.from(allDeletedFolderIds)
        .map((id) => foldersCollection.state.get(id))
        .filter((folder): folder is FolderRecord => Boolean(folder))
        .map((folder) => ({ ...folder }));

      if (allNoteIds.size) {
        notesCollection.delete(Array.from(allNoteIds));
      }
      if (allDeletedFolderIds.size) {
        foldersCollection.delete(Array.from(allDeletedFolderIds));
      }

      const deletedCount = noteSnapshots.length + folderSnapshots.length;
      if (deletedCount > 0) {
        showUndoToast(
          `${deletedCount} ${deletedCount === 1 ? "item" : "items"} deleted`,
          () => restoreRecords(noteSnapshots, folderSnapshots)
        );
      }

      const currentUI = uiStateCollection.state.get("global");
      if (currentUI && allDeletedFolderIds.has(currentUI.selectedFolder)) {
        updateUIState((draft) => {
          draft.selectedFolder = "";
        });
      }
    },
    [updateUIState]
  );

  const pasteSelection = useCallback(
    (
      selection: NotesSelection,
      targetFolderId: string,
      mode: NotesClipboardMode
    ) => {
      const normalizedTarget = targetFolderId || undefined;
      const selectedFolderIds = new Set(selection.folderIds);
      const folderMap = new Map(
        Array.from(foldersCollection.state.values()).map((folder) => [folder.id, folder])
      );
      const childrenMap = new Map<string, string[]>();
      Array.from(folderMap.values()).forEach((folder) => {
        const parent = folder.parentId ?? "";
        const ids = childrenMap.get(parent) ?? [];
        ids.push(folder.id);
        childrenMap.set(parent, ids);
      });

      const selectedRootFolderIds = selection.folderIds.filter((folderId) => {
        const folder = folderMap.get(folderId);
        if (!folder) return false;
        return !folder.parentId || !selectedFolderIds.has(folder.parentId);
      });

      const collectFolderTree = (roots: string[]): Set<string> => {
        const ids = new Set<string>();
        const stack = [...roots];
        while (stack.length) {
          const current = stack.pop();
          if (!current || ids.has(current)) continue;
          ids.add(current);
          const children = childrenMap.get(current) ?? [];
          children.forEach((childId) => stack.push(childId));
        }
        return ids;
      };

      const selectedFolderTree = collectFolderTree(selection.folderIds);

      if (mode === "move") {
        const isTargetInsideFolder = (folderId: string, maybeChildId: string): boolean => {
          let cursor = folderMap.get(maybeChildId);
          while (cursor?.parentId) {
            if (cursor.parentId === folderId) return true;
            cursor = folderMap.get(cursor.parentId);
          }
          return false;
        };

        const movableFolderRoots = selectedRootFolderIds.filter((folderId) => {
          if (!normalizedTarget) return true;
          if (normalizedTarget === folderId) return false;
          return !isTargetInsideFolder(folderId, normalizedTarget);
        });

        if (movableFolderRoots.length) {
          foldersCollection.update(movableFolderRoots, (drafts) => {
            drafts.forEach((draft) => {
              draft.parentId = normalizedTarget;
            });
          });
        }

        const movableNoteIds = selection.noteIds.filter((noteId) => {
          const note = notesCollection.state.get(noteId);
          if (!note) return false;
          return !note.folderId || !selectedFolderTree.has(note.folderId);
        });

        if (movableNoteIds.length) {
          notesCollection.update(movableNoteIds, (drafts) => {
            drafts.forEach((draft) => {
              draft.folderId = normalizedTarget;
            });
          });
        }
        return;
      }

      const duplicateNoteRecord = (
        note: NoteRecord,
        target: string | undefined
      ): NoteRecord => ({
        ...note,
        id: uuidv4(),
        date: new Date().toISOString(),
        lastChange: new Date().toISOString(),
        folderId: target,
      });

      const selectedNotes = selection.noteIds
        .map((noteId) => notesCollection.state.get(noteId))
        .filter((note): note is NoteRecord => Boolean(note));

      const directNotes = selectedNotes.filter(
        (note) => !note.folderId || !selectedFolderTree.has(note.folderId)
      );
      if (directNotes.length) {
        notesCollection.insert(directNotes.map((note) => duplicateNoteRecord(note, normalizedTarget)));
      }

      const cloneFolderTree = (
        sourceFolderId: string,
        parentId: string | undefined,
        isRoot: boolean
      ) => {
        const source = folderMap.get(sourceFolderId);
        if (!source) return;
        const newFolderId = uuidv4();
        foldersCollection.insert({
          id: newFolderId,
          name: isRoot ? `${source.name} (copy)` : source.name,
          parentId,
        });

        const notesInFolder = Array.from(notesCollection.state.values()).filter(
          (note) => note.folderId === sourceFolderId
        );
        if (notesInFolder.length) {
          notesCollection.insert(
            notesInFolder.map((note) => duplicateNoteRecord(note, newFolderId))
          );
        }

        const childIds = childrenMap.get(sourceFolderId) ?? [];
        childIds.forEach((childId) => cloneFolderTree(childId, newFolderId, false));
      };

      selectedRootFolderIds.forEach((folderId) =>
        cloneFolderTree(folderId, normalizedTarget, true)
      );
    },
    []
  );

  return {
    notes,
    folders,
    orderReversed,
    sortOptions,
    selectedFolder,
    selectedFolderPath,
    sortValue,
    createFolder,
    renameFolder,
    deleteFolder,
    getNoteById,
    deleteNote,
    updateNote,
    createNewNote,
    deleteEmptyNotes,
    deleteSelection,
    pasteSelection,
    setOrderReversed,
    setSortValue,
    setSelectedFolder,
  };
};
