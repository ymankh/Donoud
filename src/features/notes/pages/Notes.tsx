import {
  Box,
  Breadcrumbs,
  Button,
  ButtonBase,
  Container,
  IconButton,
  Link,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import Note from "../components/Note";
import { MouseEvent, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import TextInputDialog from "@/shared/components/TextInputDialog";
import NoNoteImage from "../components/NoNoteImage";
import { motion, AnimatePresence } from "framer-motion";
import AddNoteFloatButton from "../components/AddNoteFloatButton";
import { useNotes, NotesClipboardMode } from "../hooks/useNotes";
import { useFilter } from "@/shared/hooks/useFilter";
import FolderCard from "../components/FolderCard";
import {
  ArrowDownwardRounded,
  ArrowUpwardRounded,
  CloseRounded,
  ContentCopyRounded,
  ContentPasteRounded,
  DeleteOutlineRounded,
  DriveFileMoveRounded,
  FolderRounded,
  SearchOffRounded,
  ChecklistRounded,
  NotesRounded,
  SortRounded,
} from "@mui/icons-material";
import { useNavigate, useParams } from "react-router-dom";
import { alpha } from "@mui/material/styles";
import { notesRoutes } from "../routes";
import { foldersCollection } from "@/shared/db/collections";
import {
  m3Layout,
  m3Motion,
  m3Tokens,
  slideOnly,
} from "@/app/theme/m3Expressive";

const NOTES_CLIPBOARD_KEY = "notes-selection-clipboard";

type NotesClipboard = {
  noteIds: string[];
  folderIds: string[];
  mode: NotesClipboardMode;
};

const readClipboardFromSession = (): NotesClipboard | null => {
  try {
    const raw = sessionStorage.getItem(NOTES_CLIPBOARD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as NotesClipboard;
    if (
      !parsed ||
      !Array.isArray(parsed.noteIds) ||
      !Array.isArray(parsed.folderIds) ||
      (parsed.mode !== "copy" && parsed.mode !== "move")
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
};

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.03,
      staggerChildren: 0.04,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: m3Motion.spatialSpring },
  exit: { opacity: 0, scale: 0.95 },
};

const SectionHeading = ({
  id,
  label,
  count,
}: {
  id: string;
  label: string;
  count: number;
}) => (
  <Stack
    direction="row"
    alignItems="center"
    spacing={1}
    sx={{ mb: 1.25, px: 0.5 }}
  >
    <Typography
      id={id}
      component="h2"
      sx={{
        fontSize: "0.78rem",
        fontWeight: 800,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: m3Tokens.onSurfaceVariant,
      }}
    >
      {label}
    </Typography>
    <Typography
      component="span"
      sx={{
        fontSize: "0.72rem",
        fontWeight: 700,
        color: m3Tokens.onSurfaceVariant,
        opacity: 0.7,
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {count}
    </Typography>
  </Stack>
);

type NotesMode = "root" | "all-notes" | "folder";

const pageTitleSx = {
  fontWeight: 800,
  fontSize: { xs: "1.55rem", sm: "1.95rem" },
  lineHeight: 1.15,
  letterSpacing: "-0.025em",
} as const;

const breadcrumbLinkSx = {
  minHeight: 44,
  fontSize: "0.9rem",
  fontWeight: 600,
  color: m3Tokens.onSurfaceVariant,
  verticalAlign: "middle",
} as const;

interface NotesProps {
  mode: NotesMode;
}

const Notes = ({ mode }: NotesProps) => {
  const navigate = useNavigate();
  const { folderId } = useParams<{ folderId: string }>();
  const {
    notes: allNotes,
    folders,
    deleteEmptyNotes,
    deleteSelection,
    pasteSelection,
    sortOptions,
    sortValue,
    setSortValue,
    orderReversed,
    setOrderReversed,
    selectedFolderPath,
    setSelectedFolder,
    renameFolder,
  } = useNotes();
  const { filter, setFilter } = useFilter();
  const [selecting, setSelecting] = useState(false);
  const [renameTarget, setRenameTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [sortAnchorEl, setSortAnchorEl] = useState<HTMLElement | null>(null);
  const [selectedNoteIds, setSelectedNoteIds] = useState<string[]>([]);
  const [selectedFolderIds, setSelectedFolderIds] = useState<string[]>([]);
  const [clipboard, setClipboard] = useState<NotesClipboard | null>(
    readClipboardFromSession
  );
  const sortMenuOpen = Boolean(sortAnchorEl);
  const activeFolderId = mode === "folder" ? folderId ?? "" : "";
  const isAllNotes = mode === "all-notes";

  // The page stays mounted across folder/view changes; reset selection when the view changes.
  const viewKey = `${mode}:${activeFolderId}`;
  const [prevViewKey, setPrevViewKey] = useState(viewKey);
  if (prevViewKey !== viewKey) {
    setPrevViewKey(viewKey);
    setSelecting(false);
    setSelectedNoteIds([]);
    setSelectedFolderIds([]);
  }

  const rootChildFolders = useMemo(
    () =>
      folders.filter((folder) => (folder.parentId ?? "") === activeFolderId),
    [folders, activeFolderId]
  );

  const normalizedFilter = filter.trim().toLocaleLowerCase();
  const isSearching = normalizedFilter.length > 0;

  // While searching, match folders by name anywhere in the tree; otherwise show this level.
  const childFolders = useMemo(() => {
    if (isAllNotes) return [];
    if (isSearching)
      return folders.filter((folder) =>
        folder.name.toLocaleLowerCase().includes(normalizedFilter)
      );
    return rootChildFolders;
  }, [rootChildFolders, isAllNotes, isSearching, folders, normalizedFilter]);

  const folderItemCounts = useMemo(() => {
    const counts = new Map<string, number>();
    folders.forEach((folder) => {
      if (folder.parentId) {
        counts.set(folder.parentId, (counts.get(folder.parentId) ?? 0) + 1);
      }
    });
    allNotes.forEach((note) => {
      if (note.folderId) {
        counts.set(note.folderId, (counts.get(note.folderId) ?? 0) + 1);
      }
    });
    return counts;
  }, [folders, allNotes]);

  const selectionMode =
    selecting || selectedNoteIds.length > 0 || selectedFolderIds.length > 0;
  const selectedCount = selectedNoteIds.length + selectedFolderIds.length;

  const notes = allNotes
    .filter(
      (note) =>
        note.text.toLocaleLowerCase().includes(normalizedFilter) &&
        (isAllNotes || isSearching
          ? true
          : activeFolderId
          ? note.folderId === activeFolderId
          : note.folderId === undefined)
    )
    .sort((a, b) => {
      let difference = 0;
      if (sortValue === "Date created")
        difference = b.date.getTime() - a.date.getTime();
      else difference = b.lastChange.getTime() - a.lastChange.getTime();
      if (orderReversed) return -difference;
      return difference;
    })
    .sort((a, b) => {
      if (Boolean(a.isPined) !== Boolean(b.isPined)) {
        return a.isPined ? -1 : 1;
      } else {
        return 0;
      }
    });

  const pinnedNotes = notes.filter((note) => note.isPined);
  const otherNotes = notes.filter((note) => !note.isPined);

  useEffect(() => {
    deleteEmptyNotes();
  }, [deleteEmptyNotes]);

  useEffect(() => {
    setSelectedFolder(activeFolderId);
  }, [activeFolderId, setSelectedFolder]);

  useEffect(() => {
    if (mode !== "folder") return;
    if (!folderId || !foldersCollection.state.has(folderId)) {
      toast.info("That folder no longer exists.", {
        toastId: "missing-folder",
      });
      navigate(notesRoutes.root, { replace: true });
    }
  }, [mode, folderId, folders, navigate]);

  useEffect(() => {
    setSelectedNoteIds((prev) =>
      prev.filter((id) => allNotes.some((note) => note.id === id))
    );
    setSelectedFolderIds((prev) =>
      prev.filter((id) => folders.some((folder) => folder.id === id))
    );
  }, [allNotes, folders]);

  useEffect(() => {
    if (!clipboard) {
      sessionStorage.removeItem(NOTES_CLIPBOARD_KEY);
      return;
    }
    sessionStorage.setItem(NOTES_CLIPBOARD_KEY, JSON.stringify(clipboard));
  }, [clipboard]);

  const openSortMenu = (event: MouseEvent<HTMLElement>) => {
    setSortAnchorEl(event.currentTarget);
  };

  const closeSortMenu = () => {
    setSortAnchorEl(null);
  };

  const toggleNoteSelection = (id: string) => {
    setSelectedNoteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleFolderSelection = (id: string) => {
    setSelectedFolderIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const longPressSelectNote = (id: string) => {
    setSelectedNoteIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const longPressSelectFolder = (id: string) => {
    setSelectedFolderIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const clearSelection = () => {
    setSelecting(false);
    setSelectedNoteIds([]);
    setSelectedFolderIds([]);
  };

  // Escape leaves selection mode (keyboard path alongside the long-press shortcut).
  useEffect(() => {
    if (!selectionMode) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setSelecting(false);
      setSelectedNoteIds([]);
      setSelectedFolderIds([]);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectionMode]);

  const moveFolder = (id: string) => {
    setClipboard({ noteIds: [], folderIds: [id], mode: "move" });
    toast.info("Open the destination folder, then tap Paste.");
  };

  const deleteFolderWithUndo = (id: string) => {
    deleteSelection({ noteIds: [], folderIds: [id] });
  };

  const copySelection = (modeValue: NotesClipboardMode) => {
    if (selectedCount === 0) return;
    const count = selectedCount;
    setClipboard({
      noteIds: selectedNoteIds,
      folderIds: selectedFolderIds,
      mode: modeValue,
    });
    clearSelection();
    toast.info(
      modeValue === "copy"
        ? `Copied ${count} ${count === 1 ? "item" : "items"}. Open a folder and press Paste.`
        : `Ready to move ${count} ${count === 1 ? "item" : "items"}. Open a folder and press Paste.`
    );
  };

  const removeSelection = () => {
    if (selectedCount === 0) return;
    deleteSelection({ noteIds: selectedNoteIds, folderIds: selectedFolderIds });
    clearSelection();
  };

  const pasteClipboard = () => {
    if (!clipboard) return;
    pasteSelection(
      { noteIds: clipboard.noteIds, folderIds: clipboard.folderIds },
      activeFolderId,
      clipboard.mode
    );
    if (clipboard.mode === "move") {
      setClipboard(null);
    }
  };

  const hasContent = notes.length > 0 || childFolders.length > 0;

  return (
    <>
      <motion.div {...m3Motion.pageTransition}>
        <Container sx={{ pt: 2 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1.25,
              px: { xs: 1.75, sm: 2.25 },
              py: 1.25,
              borderRadius: "24px",
              backgroundColor: selectionMode
                ? m3Tokens.primaryContainer
                : m3Tokens.surfaceContainerLow,
              color: selectionMode
                ? m3Tokens.onPrimaryContainer
                : m3Tokens.onSurface,
              transition: "background-color 200ms ease",
            }}
          >
            {!isAllNotes ? (
              <Breadcrumbs
                aria-label="Folder path"
                sx={{
                  "& .MuiBreadcrumbs-li": { minWidth: 0 },
                  "& .MuiBreadcrumbs-separator": {
                    color: m3Tokens.onSurfaceVariant,
                    fontSize: "0.9rem",
                  },
                }}
              >
                {activeFolderId ? (
                  <Link
                    component="button"
                    type="button"
                    underline="hover"
                    color="inherit"
                    onClick={() => navigate(notesRoutes.root)}
                    sx={breadcrumbLinkSx}
                  >
                    Notes
                  </Link>
                ) : (
                  <Typography
                    component="h1"
                    color="text.primary"
                    sx={pageTitleSx}
                  >
                    Notes
                  </Typography>
                )}
                {selectedFolderPath.map((folder, index) => {
                  const isLast = index === selectedFolderPath.length - 1;
                  return isLast ? (
                    <Typography
                      key={folder.id}
                      component="h1"
                      color="text.primary"
                      sx={pageTitleSx}
                    >
                      {folder.name}
                    </Typography>
                  ) : (
                    <Link
                      key={folder.id}
                      component="button"
                      type="button"
                      underline="hover"
                      color="inherit"
                      onClick={() => navigate(notesRoutes.folder(folder.id))}
                      sx={breadcrumbLinkSx}
                    >
                      {folder.name}
                    </Link>
                  );
                })}
              </Breadcrumbs>
            ) : (
              <Typography component="h1" sx={pageTitleSx}>
                All notes
              </Typography>
            )}

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1,
              }}
            >
              {selectionMode ? (
                <Stack direction="row" spacing={0.5} alignItems="center">
                  <Typography
                    variant="body2"
                    sx={{
                      mr: 1,
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {selectedCount === 0
                      ? "Select items"
                      : `${selectedCount} selected`}
                  </Typography>
                  <Tooltip title="Copy">
                    <span>
                      <IconButton
                        color="inherit"
                        aria-label="Copy selection"
                        disabled={selectedCount === 0}
                        onClick={() => copySelection("copy")}
                        sx={{ width: 44, height: 44 }}
                      >
                        <ContentCopyRounded fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Tooltip title="Move">
                    <span>
                      <IconButton
                        color="inherit"
                        aria-label="Move selection"
                        disabled={selectedCount === 0}
                        onClick={() => copySelection("move")}
                        sx={{ width: 44, height: 44 }}
                      >
                        <DriveFileMoveRounded fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Tooltip title="Delete">
                    <span>
                      <IconButton
                        color="error"
                        aria-label="Delete selection"
                        disabled={selectedCount === 0}
                        onClick={removeSelection}
                        sx={{ width: 44, height: 44 }}
                      >
                        <DeleteOutlineRounded fontSize="small" />
                      </IconButton>
                    </span>
                  </Tooltip>
                  <Button
                    color="inherit"
                    onClick={clearSelection}
                    sx={{ minHeight: 44 }}
                  >
                    Done
                  </Button>
                </Stack>
              ) : (
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  flexWrap="wrap"
                  useFlexGap
                >
                  {clipboard && (
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <Tooltip title={`Paste ${clipboard.mode}`}>
                        <IconButton
                          color="inherit"
                          aria-label={`Paste ${
                            clipboard.mode === "move" ? "moved" : "copied"
                          } items here`}
                          onClick={pasteClipboard}
                          sx={{
                            width: 44,
                            height: 44,
                            backgroundColor: m3Tokens.primaryContainer,
                            color: m3Tokens.onPrimaryContainer,
                          }}
                        >
                          <ContentPasteRounded fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Clear clipboard">
                        <IconButton
                          color="inherit"
                          aria-label="Clear clipboard"
                          onClick={() => setClipboard(null)}
                          sx={{
                            width: 44,
                            height: 44,
                            backgroundColor: m3Tokens.surfaceContainerHigh,
                            color: m3Tokens.onSurfaceVariant,
                          }}
                        >
                          <CloseRounded fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  )}

                  {hasContent && (
                    /* Icon-only on phones so the header fits in two rows. */
                    <Tooltip title="Select items">
                      <Button
                        color="inherit"
                        aria-label="Select notes and folders"
                        startIcon={<ChecklistRounded />}
                        onClick={() => setSelecting(true)}
                        sx={{
                          minHeight: 44,
                          minWidth: 44,
                          px: { xs: 0, sm: 1.75 },
                          "& .MuiButton-startIcon": {
                            mx: { xs: 0 },
                            mr: { sm: 1 },
                          },
                          borderRadius: 9999,
                          fontSize: "0.78rem",
                          fontWeight: 700,
                          backgroundColor: m3Tokens.surfaceContainerHigh,
                          color: m3Tokens.onSurface,
                          "&:hover": {
                            backgroundColor: m3Tokens.surfaceContainerHighest,
                          },
                        }}
                      >
                        <Box
                          component="span"
                          sx={{ display: { xs: "none", sm: "inline" } }}
                        >
                          Select
                        </Box>
                      </Button>
                    </Tooltip>
                  )}

                  {/* M3 Expressive Connected Segmented View Toggle */}
                  <Box
                    role="group"
                    aria-label="Notes view mode"
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      p: 0.4,
                      borderRadius: 9999,
                      backgroundColor: m3Tokens.surfaceContainerHigh,
                      gap: 0.35,
                    }}
                  >
                    <ButtonBase
                      onClick={() => navigate(notesRoutes.root)}
                      aria-pressed={!isAllNotes}
                      sx={{
                        position: "relative",
                        overflow: "hidden",
                        display: "flex",
                        alignItems: "center",
                        px: 1.6,
                        minHeight: 44,
                        borderRadius: 9999,
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        backgroundColor: "transparent",
                        color: !isAllNotes
                          ? m3Tokens.onPrimaryContainer
                          : m3Tokens.onSurfaceVariant,
                        transition:
                          "background-color 160ms ease, color 160ms ease",
                        "&:hover": {
                          backgroundColor: !isAllNotes
                            ? "transparent"
                            : alpha(m3Tokens.onSurface, 0.06),
                        },
                      }}
                    >
                      {!isAllNotes && (
                        <motion.span
                          layoutId="notes-view-indicator"
                          {...slideOnly}
                          transition={m3Motion.expressiveSpring}
                          style={{
                            position: "absolute",
                            inset: 0,
                            borderRadius: 9999,
                            backgroundColor: m3Tokens.primaryContainer,
                            zIndex: 0,
                          }}
                        />
                      )}
                      <Box
                        component="span"
                        sx={{
                          position: "relative",
                          zIndex: 1,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.6,
                        }}
                      >
                        <FolderRounded
                          sx={{
                            fontSize: 18,
                            display: { xs: "none", sm: "inline-block" },
                          }}
                        />
                        Folders
                      </Box>
                    </ButtonBase>
                    <ButtonBase
                      onClick={() => navigate(notesRoutes.all)}
                      aria-pressed={isAllNotes}
                      sx={{
                        position: "relative",
                        overflow: "hidden",
                        display: "flex",
                        alignItems: "center",
                        px: 1.6,
                        minHeight: 44,
                        borderRadius: 9999,
                        fontSize: "0.78rem",
                        fontWeight: 700,
                        backgroundColor: "transparent",
                        color: isAllNotes
                          ? m3Tokens.onPrimaryContainer
                          : m3Tokens.onSurfaceVariant,
                        transition:
                          "background-color 160ms ease, color 160ms ease",
                        "&:hover": {
                          backgroundColor: isAllNotes
                            ? "transparent"
                            : alpha(m3Tokens.onSurface, 0.06),
                        },
                      }}
                    >
                      {isAllNotes && (
                        <motion.span
                          layoutId="notes-view-indicator"
                          {...slideOnly}
                          transition={m3Motion.expressiveSpring}
                          style={{
                            position: "absolute",
                            inset: 0,
                            borderRadius: 9999,
                            backgroundColor: m3Tokens.primaryContainer,
                            zIndex: 0,
                          }}
                        />
                      )}
                      <Box
                        component="span"
                        sx={{
                          position: "relative",
                          zIndex: 1,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.6,
                        }}
                      >
                        <NotesRounded
                          sx={{
                            fontSize: 18,
                            display: { xs: "none", sm: "inline-block" },
                          }}
                        />
                        All notes
                      </Box>
                    </ButtonBase>
                  </Box>

                  {/* M3 Expressive Connected Sort Pill Group */}
                  {hasContent && (
                    <Box
                      sx={{
                        display: "inline-flex",
                        alignItems: "center",
                        borderRadius: 9999,
                        backgroundColor: m3Tokens.surfaceContainerHigh,
                        overflow: "visible",
                      }}
                    >
                      <Tooltip title={`Sort by: ${sortValue}`}>
                        <ButtonBase
                          onClick={openSortMenu}
                          aria-label={`Sort notes by: ${sortValue}`}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 0.6,
                            minWidth: 44,
                            justifyContent: "center",
                            pl: { xs: 0, sm: 1.6 },
                            pr: { xs: 0, sm: 1.35 },
                            minHeight: 44,
                            borderRadius: "9999px 0 0 9999px",
                            fontSize: "0.78rem",
                            fontWeight: 700,
                            color: m3Tokens.onSurface,
                            "&:hover": {
                              backgroundColor: m3Tokens.surfaceContainerHighest,
                            },
                          }}
                        >
                          <SortRounded
                            sx={{
                              fontSize: 16,
                              color: m3Tokens.onSurfaceVariant,
                            }}
                          />
                          <Box
                            component="span"
                            sx={{ display: { xs: "none", sm: "inline" } }}
                          >
                            {sortValue}
                          </Box>
                        </ButtonBase>
                      </Tooltip>
                      <Box
                        sx={{
                          width: "1px",
                          height: 18,
                          backgroundColor: alpha(m3Tokens.onSurface, 0.12),
                        }}
                      />
                      <Tooltip
                        title={orderReversed ? "Oldest first" : "Newest first"}
                      >
                        <ButtonBase
                          onClick={() => setOrderReversed((prev) => !prev)}
                          aria-label={
                            orderReversed
                              ? "Sort order: oldest first. Switch to newest first"
                              : "Sort order: newest first. Switch to oldest first"
                          }
                          sx={{
                            minWidth: 44,
                            minHeight: 44,
                            borderRadius: "0 9999px 9999px 0",
                            justifyContent: "center",
                            color: m3Tokens.onSurface,
                            "&:hover": {
                              backgroundColor: m3Tokens.surfaceContainerHighest,
                            },
                          }}
                        >
                          {orderReversed ? (
                            <ArrowUpwardRounded sx={{ fontSize: 16 }} />
                          ) : (
                            <ArrowDownwardRounded sx={{ fontSize: 16 }} />
                          )}
                        </ButtonBase>
                      </Tooltip>
                    </Box>
                  )}
                </Stack>
              )}
            </Box>
          </Box>

          <Menu
            anchorEl={sortAnchorEl}
            open={sortMenuOpen}
            onClose={closeSortMenu}
          >
            {sortOptions.map((option) => (
              <MenuItem
                key={option}
                selected={option === sortValue}
                onClick={() => {
                  setSortValue(option);
                  closeSortMenu();
                }}
              >
                {option}
              </MenuItem>
            ))}
          </Menu>
        </Container>

        <AnimatePresence mode="wait">
          {notes.length > 0 || childFolders.length > 0 ? (
            <Container
              key="notes-list"
              sx={{ pt: 2.5, pb: m3Layout.pageBottomPadding }}
            >
              {childFolders.length > 0 && (
                <Box
                  component="section"
                  aria-labelledby="notes-folders-heading"
                  sx={{ mb: 3 }}
                >
                  <SectionHeading
                    id="notes-folders-heading"
                    label="Folders"
                    count={childFolders.length}
                  />
                  <motion.div
                    variants={container}
                    initial="hidden"
                    animate="visible"
                    style={{
                      display: "grid",
                      gap: "10px",
                      gridTemplateColumns:
                        "repeat(auto-fill, minmax(min(100%, 280px), 1fr))",
                    }}
                  >
                    <AnimatePresence>
                      {childFolders.map((folder) => (
                        <motion.div
                          key={`folder-${folder.id}`}
                          variants={item}
                          exit="exit"
                        >
                          <FolderCard
                            id={folder.id}
                            name={folder.name}
                            itemCount={folderItemCounts.get(folder.id) ?? 0}
                            onOpen={() =>
                              navigate(notesRoutes.folder(folder.id))
                            }
                            selectionMode={selectionMode}
                            selected={selectedFolderIds.includes(folder.id)}
                            onToggleSelect={toggleFolderSelection}
                            onLongPressSelect={longPressSelectFolder}
                            onRename={(id) =>
                              setRenameTarget({ id, name: folder.name })
                            }
                            onMove={moveFolder}
                            onDelete={deleteFolderWithUndo}
                          />
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </motion.div>
                </Box>
              )}

              {[
                { id: "pinned", label: "Pinned", items: pinnedNotes },
                {
                  id: "others",
                  label: pinnedNotes.length > 0 ? "Others" : "Notes",
                  items: otherNotes,
                },
              ]
                .filter((section) => section.items.length > 0)
                .map((section) => (
                  <Box
                    key={section.id}
                    component="section"
                    aria-labelledby={`notes-${section.id}-heading`}
                    sx={{ mb: 3 }}
                  >
                    <SectionHeading
                      id={`notes-${section.id}-heading`}
                      label={section.label}
                      count={section.items.length}
                    />
                    <motion.div
                      variants={container}
                      initial="hidden"
                      animate="visible"
                      // Row-major grid keeps the chosen sort order readable left-to-right;
                      // cards keep their natural height.
                      style={{
                        display: "grid",
                        gap: 12,
                        gridTemplateColumns:
                          "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
                        alignItems: "start",
                      }}
                    >
                      <AnimatePresence>
                        {section.items.map((note) => (
                          <motion.div key={note.id} variants={item} exit="exit">
                            <Note
                              note={note}
                              selectionMode={selectionMode}
                              selected={selectedNoteIds.includes(note.id)}
                              onToggleSelect={toggleNoteSelection}
                              onLongPressSelect={longPressSelectNote}
                              showModified={sortValue !== "Date created"}
                            />
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </motion.div>
                  </Box>
                ))}
            </Container>
          ) : (
            <Container
              key="no-notes"
              sx={{ pt: 2.5, pb: m3Layout.pageBottomPadding }}
            >
              {isSearching ? (
                <Stack
                  role="status"
                  alignItems="center"
                  spacing={1.5}
                  sx={{ py: 8, textAlign: "center" }}
                >
                  <SearchOffRounded
                    sx={{ fontSize: 48, color: m3Tokens.onSurfaceVariant }}
                  />
                  <Typography
                    component="h2"
                    sx={{ fontWeight: 800, fontSize: "1.15rem" }}
                  >
                    No notes match “{filter.trim()}”
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: m3Tokens.onSurfaceVariant }}
                  >
                    Search covers every note and folder name.
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={() => setFilter("")}
                    sx={{ minHeight: 44, borderRadius: 9999 }}
                  >
                    Clear search
                  </Button>
                </Stack>
              ) : (
                <NoNoteImage />
              )}
            </Container>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Placed after page content so Tab order visits notes/folders first, and hidden during selection mode. */}
      {!selectionMode && <AddNoteFloatButton />}

      <TextInputDialog
        open={Boolean(renameTarget)}
        title="Rename folder"
        label="Folder name"
        value={renameTarget?.name ?? ""}
        confirmLabel="Rename"
        onChange={(name) =>
          setRenameTarget((current) =>
            current ? { ...current, name } : current
          )
        }
        onClose={() => setRenameTarget(null)}
        onConfirm={() => {
          const name = renameTarget?.name.trim();
          if (renameTarget && name) renameFolder(renameTarget.id, name);
          setRenameTarget(null);
        }}
      />
    </>
  );
};

export default Notes;
