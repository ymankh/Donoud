import {
  BlockTypeSelect,
  BoldItalicUnderlineToggles,
  ButtonWithTooltip,
  ListsToggle,
  MDXEditor,
  type MDXEditorMethods,
  Separator,
  UndoRedo,
  headingsPlugin,
  iconComponentFor$,
  insertTable$,
  useCellValue,
  usePublisher,
  listsPlugin,
  markdownShortcutPlugin,
  quotePlugin,
  tablePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
} from "@mdxeditor/editor";
import "@mdxeditor/editor/style.css";
import {
  Box,
  ButtonBase,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Popover,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
  ArrowBackRounded,
  CheckRounded,
  DeleteOutlineRounded,
  DriveFileMoveRounded,
  FolderRounded,
  InboxRounded,
  MoreVertRounded,
  PaletteRounded,
} from "@mui/icons-material";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { format, isToday } from "date-fns";
import { toast } from "react-toastify";
import NoteColorPalette from "../components/NoteColorPalette";
import PinNoteButton from "../components/PinNoteButton";
import {
  Note,
  StickyNoteColor,
  stickyNoteColors,
  useNotes,
} from "../hooks/useNotes";
import { notesRoutes } from "../routes";
import { getNotePreview } from "../utils/notePreview";
import { notesCollection } from "@/shared/db/collections";
import { m3Motion, m3Tokens } from "@/app/theme/m3Expressive";
import { SwanFlight } from "@/shared/components/visualEggs/SwanFlight";
import { unlockEasterEgg } from "@/shared/utils/engagementTracker";

/** MDXEditor's InsertTable has no accessible name; this one is labelled. */
const InsertTableButton = () => {
  const insertTable = usePublisher(insertTable$);
  const iconComponentFor = useCellValue(iconComponentFor$);
  return (
    <ButtonWithTooltip
      title="Insert table"
      aria-label="Insert table"
      onClick={() => insertTable({ rows: 3, columns: 3 })}
    >
      {iconComponentFor("table")}
    </ButtonWithTooltip>
  );
};

const EditorToolbar = () => (
  <>
    <UndoRedo />
    <Separator />
    <BoldItalicUnderlineToggles />
    <Separator />
    <BlockTypeSelect />
    <ListsToggle />
    <InsertTableButton />
  </>
);

/** Lined-paper rhythm: ruled line spacing and the left margin rule position (px). */
const LINE = 30;
const PAPER_MARGIN = 28;

const formatEdited = (date: Date) =>
  isToday(date)
    ? `Edited ${format(date, "p")}`
    : `Edited ${format(date, "MMM d")}`;

const NoteEdit = () => {
  const navigate = useNavigate();
  const { noteId = "" } = useParams();
  const { getNoteById, updateNote, deleteNote, folders } = useNotes();
  const storedNote = getNoteById(noteId);
  const [note, setNote] = useState<Note | undefined>(storedNote);
  const dirtyRef = useRef(false);
  const editorRef = useRef<MDXEditorMethods>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const backButtonRef = useRef<HTMLButtonElement>(null);
  const [flightNoteId, setFlightNoteId] = useState<string>();
  const noteText = note?.id === noteId ? note.text : storedNote?.text;
  // MDXEditor may emit a normalising onChange on load; only accept edits after real input.
  const userInteractedRef = useRef(false);
  const markInteracted = () => {
    userInteractedRef.current = true;
  };
  const [paletteAnchor, setPaletteAnchor] = useState<HTMLElement | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [moveAnchor, setMoveAnchor] = useState<HTMLElement | null>(null);

  // Hydrate once the live query delivers the note (e.g. on a direct page load).
  if (!note && storedNote) setNote(storedNote);

  useEffect(() => {
    if (noteId && notesCollection.state.has(noteId)) return;
    navigate(notesRoutes.root, { replace: true });
    toast.error("We couldn't find that note.", { toastId: "missing-note" });
  }, [noteId, navigate]);

  // Persist edits only after the user actually changes something.
  useEffect(() => {
    if (note && dirtyRef.current) updateNote(note, { touch: false });
  }, [note, updateNote]);

  useEffect(() => {
    if (!noteText || flightNoteId === noteId) return;
    const { title, body } = getNotePreview(noteText, Infinity);
    if (![title, ...body].some((line) => /\borigami\b/i.test(line))) return;

    const timer = window.setTimeout(() => {
      setFlightNoteId(noteId);
      unlockEasterEgg("swan-flight", "notes:origami");
    }, 400);
    return () => window.clearTimeout(timer);
  }, [flightNoteId, noteId, noteText]);

  // Ensure MDXEditor's built-in table control buttons have accessible labels.
  useEffect(() => {
    const root = surfaceRef.current;
    if (!root) return;
    const labelTableControls = () => {
      root.querySelectorAll<HTMLButtonElement>("table button").forEach((btn) => {
        if (btn.getAttribute("aria-label") || btn.textContent?.trim()) return;
        const cls = btn.className || "";
        if (cls.includes("addRowButton")) btn.setAttribute("aria-label", "Add row");
        else if (cls.includes("addColumnButton")) btn.setAttribute("aria-label", "Add column");
        else if (btn.title) btn.setAttribute("aria-label", btn.title);
        else btn.setAttribute("aria-label", "Table options");
      });
    };
    labelTableControls();
    const observer = new MutationObserver(labelTableControls);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [note?.id]);

  // Only content edits count as "edited"; pin/colour/folder changes keep lastChange.
  const editNote = (patch: Partial<Note>) => {
    dirtyRef.current = true;
    const touchesContent = patch.text !== undefined;
    setNote((current) =>
      current
        ? {
            ...current,
            ...patch,
            ...(touchesContent ? { lastChange: new Date() } : {}),
          }
        : current
    );
  };

  const folderOptions = useMemo(() => {
    const byId = new Map(folders.map((folder) => [folder.id, folder]));
    const pathOf = (id: string) => {
      const names: string[] = [];
      const seen = new Set<string>();
      let cursor = byId.get(id);
      while (cursor && !seen.has(cursor.id)) {
        seen.add(cursor.id);
        names.unshift(cursor.name);
        cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
      }
      return names.join(" / ");
    };
    return folders
      .map((folder) => ({ id: folder.id, label: pathOf(folder.id) }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [folders]);

  if (!note) return null;

  const swatch = stickyNoteColors[note.color] ?? stickyNoteColors.wheat;
  const folderLabel = note.folderId
    ? folderOptions.find((option) => option.id === note.folderId)?.label
    : undefined;
  const listPath = note.folderId
    ? notesRoutes.folder(note.folderId)
    : notesRoutes.root;

  const goBack = () => {
    const historyIndex =
      (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (historyIndex > 0) navigate(-1);
    else navigate(listPath, { replace: true });
  };

  const handleDelete = () => {
    setMenuAnchor(null);
    navigate(listPath, { replace: true });
    deleteNote(note);
  };

  const iconButtonSx = {
    width: 44,
    height: 44,
    color: swatch.text,
    "&:hover": { backgroundColor: alpha(swatch.text, 0.1) },
  } as const;

  return (
    <motion.div
      {...m3Motion.pageTransition}
      style={{
        height: "100dvh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: swatch.note,
        backgroundImage: `linear-gradient(180deg, ${alpha(
          swatch.accent,
          0.1
        )} 0%, transparent 220px)`,
        color: swatch.text,
        transition: "background-color 240ms ease",
      }}
    >
      {/* Top app bar */}
      <Box
        component="header"
        sx={{
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          px: { xs: 0.5, sm: 1.5 },
          py: 0.75,
          pt: "max(6px, env(safe-area-inset-top))",
        }}
      >
        <Tooltip title="Back">
          <IconButton
            ref={backButtonRef}
            aria-label="Back to notes"
            onClick={goBack}
            sx={iconButtonSx}
          >
            <ArrowBackRounded />
          </IconButton>
        </Tooltip>

        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            gap: { xs: 0.25, sm: 1 },
            ml: 0.5,
          }}
        >
          <ButtonBase
            onClick={(event) => setMoveAnchor(event.currentTarget)}
            aria-label={`Folder: ${folderLabel ?? "No folder"}. Change folder`}
            sx={{
              position: "relative",
              minHeight: 32,
              maxWidth: { xs: 150, sm: 280 },
              // Visual pill stays compact; the hit area extends to 44px.
              "&::after": {
                content: '""',
                position: "absolute",
                inset: "-6px 0",
              },
              px: 1.25,
              gap: 0.6,
              borderRadius: 9999,
              backgroundColor: alpha(swatch.text, 0.08),
              color: alpha(swatch.text, 0.85),
              fontSize: "0.78rem",
              fontWeight: 700,
              "&:hover": { backgroundColor: alpha(swatch.text, 0.14) },
            }}
          >
            {folderLabel ? (
              <FolderRounded sx={{ fontSize: 16, flexShrink: 0 }} />
            ) : (
              <InboxRounded sx={{ fontSize: 16, flexShrink: 0 }} />
            )}
            <Box
              component="span"
              sx={{
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {folderLabel ?? "No folder"}
            </Box>
          </ButtonBase>
          <Typography
            variant="caption"
            sx={{
              display: "block",
              pl: { xs: 0.75, sm: 0 },
              color: alpha(swatch.text, 0.7),
              fontSize: { xs: "0.68rem", sm: "0.75rem" },
              fontWeight: 600,
              whiteSpace: "nowrap",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {formatEdited(note.lastChange)}
          </Typography>
        </Box>

        <PinNoteButton
          color={swatch.text}
          active={Boolean(note.isPined)}
          onClick={() => editNote({ isPined: !note.isPined })}
        />
        <Tooltip title="Color">
          <IconButton
            aria-label="Change note color"
            aria-haspopup="dialog"
            aria-expanded={Boolean(paletteAnchor)}
            onClick={(event) => setPaletteAnchor(event.currentTarget)}
            sx={iconButtonSx}
          >
            <PaletteRounded />
          </IconButton>
        </Tooltip>
        <Tooltip title="More options">
          <IconButton
            aria-label="More options"
            aria-haspopup="menu"
            aria-expanded={Boolean(menuAnchor)}
            onClick={(event) => setMenuAnchor(event.currentTarget)}
            sx={iconButtonSx}
          >
            <MoreVertRounded />
          </IconButton>
        </Tooltip>
      </Box>

      {flightNoteId === noteId && (
        <SwanFlight key={noteId} perch={backButtonRef} coverPerch={false} />
      )}

      {/* Writing surface */}
      <Box
        ref={surfaceRef}
        onKeyDownCapture={markInteracted}
        onPointerDownCapture={markInteracted}
        onPasteCapture={markInteracted}
        onDropCapture={markInteracted}
        onClick={(event) => {
          // Clicking the empty paper/margins keeps the caret in the note.
          const target = event.target as HTMLElement;
          if (
            target.closest(
              "[contenteditable='true'], [role='toolbar'], [role='dialog'], [role='listbox']"
            )
          )
            return;
          editorRef.current?.focus(undefined, { defaultSelection: "rootEnd" });
        }}
        sx={{
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          "& .mdxeditor": {
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
            color: swatch.text,
          },
          // Content scrolls; toolbar floats at the bottom.
          "& .mdxeditor-root-contenteditable": {
            order: 1,
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            overflowX: "hidden",
          },
          "& .mdxeditor-root-contenteditable > div": {
            width: "100%",
            maxWidth: 760,
            mx: "auto",
            boxSizing: "border-box",
            flex: "1 0 auto",
          },
          // Lined paper: every block snaps to a ${LINE}px rhythm so text sits on the rules.
          "& .mdxeditor-root-contenteditable > div > [contenteditable='true']":
            {
              pl: `${PAPER_MARGIN + 14}px`,
              pr: { xs: 2.5, sm: 4 },
              pt: `${LINE / 2}px`,
              pb: `${LINE * 3}px`,
              fontSize: "1.05rem",
              lineHeight: `${LINE}px !important`,
              color: `${swatch.text} !important`,
              caretColor: swatch.accent,
              backgroundImage: [
                `repeating-linear-gradient(to bottom, transparent 0 ${
                  LINE - 1
                }px, ${alpha(swatch.text, 0.1)} ${LINE - 1}px ${LINE}px)`,
                `linear-gradient(${alpha(swatch.accent, 0.45)}, ${alpha(
                  swatch.accent,
                  0.45
                )})`,
              ].join(", "),
              backgroundOrigin: "content-box, border-box",
              backgroundClip: "padding-box, border-box",
              backgroundRepeat: "repeat, no-repeat",
              backgroundSize: `auto, 1.5px 100%`,
              backgroundPosition: `0 0, ${PAPER_MARGIN}px 0`,
            },
          "& .mdxeditor-root-contenteditable :is(p, li, span, h1, h2, h3, h4, h5, h6, th, td)":
            {
              color: `${swatch.text} !important`,
            },
          "& .mdxeditor-root-contenteditable :is(p, ul, ol, blockquote, pre, table, hr)":
            {
              marginBlock: `0 ${LINE}px !important`,
            },
          "& .mdxeditor-root-contenteditable :is(p, li, h3, h4, h5, h6)": {
            lineHeight: `${LINE}px !important`,
          },
          "& .mdxeditor-root-contenteditable :is(li > ul, li > ol)": {
            marginBlock: "0 !important",
          },
          "& .mdxeditor-root-contenteditable li": {
            marginBlock: "0 !important",
            paddingBlock: "0 !important",
          },
          "& .mdxeditor-root-contenteditable h1": {
            fontSize: { xs: "1.65rem !important", sm: "2rem !important" },
            lineHeight: "1.25 !important",
            letterSpacing: "-0.03em",
            marginBlock: `0 ${LINE / 2}px !important`,
          },
          "& .mdxeditor-root-contenteditable h2": {
            fontSize: "1.35rem !important",
            lineHeight: "1.3 !important",
            marginBlock: `0 ${LINE / 3}px !important`,
          },
          "& .mdxeditor-root-contenteditable :is(h3, h4, h5, h6)": {
            marginBlock: `0 !important`,
          },
          "& .mdxeditor-root-contenteditable code": {
            backgroundColor: `${alpha(swatch.text, 0.12)} !important`,
            color: `${swatch.accent} !important`,
          },
          "& .mdxeditor-root-contenteditable pre code": {
            backgroundColor: "transparent !important",
            color: `${swatch.text} !important`,
          },
          // Checklist items: center the circular checkbox on the line with a crisp outline.
          "& .mdxeditor-root-contenteditable li[class*='listItemChecked'], & .mdxeditor-root-contenteditable li[class*='listItemUnchecked']":
            {
              paddingLeft: "30px !important",
              marginInlineStart: "0 !important",
            },
          "& .mdxeditor-root-contenteditable li[class*='listItemChecked']::before, & .mdxeditor-root-contenteditable li[class*='listItemUnchecked']::before":
            {
              top: "6px !important",
              left: "2px !important",
              width: "18px !important",
              height: "18px !important",
              borderRadius: "50% !important",
              border: `2px solid ${alpha(swatch.text, 0.72)} !important`,
              boxSizing: "border-box",
            },
          "& .mdxeditor-root-contenteditable li[class*='listItemChecked']::before":
            {
              backgroundColor: `${swatch.accent} !important`,
              borderColor: `${swatch.accent} !important`,
            },
          "& .mdxeditor-root-contenteditable li[class*='listItemChecked']::after":
            {
              top: "10px !important",
              left: "8.5px !important",
              width: "5px !important",
              height: "9px !important",
              borderColor: `${swatch.note} !important`,
            },
          "& .mdxeditor-root-contenteditable hr": {
            borderTopColor: `${alpha(swatch.text, 0.25)} !important`,
            marginBlock: `${LINE / 2 - 1}px ${LINE / 2}px !important`,
          },
          // Tables: scroll sideways instead of squashing, solid surface over ruled paper, and accessible controls.
          "& .mdxeditor-root-contenteditable table": {
            display: "block",
            maxWidth: "100%",
            overflowX: "auto",
            borderCollapse: "collapse",
            backgroundColor: swatch.note,
            borderRadius: "12px",
            colorScheme: "dark",
            scrollbarWidth: "thin",
            scrollbarColor: `${alpha(swatch.text, 0.3)} transparent`,
          },
          "& .mdxeditor-root-contenteditable :is(th, td)": {
            px: 1.25,
            py: 0.5,
            border: `1px solid ${alpha(swatch.text, 0.22)} !important`,
            backgroundColor: "transparent !important",
            verticalAlign: "top",
          },
          "& .mdxeditor-root-contenteditable th": {
            backgroundColor: `${alpha(swatch.text, 0.08)} !important`,
          },
          "& .mdxeditor-root-contenteditable table [contenteditable='true']": {
            p: "0 !important",
            background: "none !important",
            lineHeight: `${LINE - 2}px !important`,
            minWidth: 108,
            wordBreak: "normal",
            overflowWrap: "normal",
            whiteSpace: "normal",
          },
          "& .mdxeditor-root-contenteditable table button[class*='addRowButton'], & .mdxeditor-root-contenteditable table button[class*='addColumnButton'], & .mdxeditor-root-contenteditable table button[class*='iconButton']":
            {
              opacity: "0.82 !important",
              minWidth: "44px !important",
              minHeight: "44px !important",
              display: "inline-flex !important",
              alignItems: "center !important",
              justifyContent: "center !important",
              cursor: "pointer !important",
              borderRadius: "10px !important",
              color: `${swatch.text} !important`,
              backgroundColor: `${alpha(swatch.text, 0.08)} !important`,
              transition: "opacity 150ms ease, background-color 150ms ease",
            },
          "& .mdxeditor-root-contenteditable table button[class*='addRowButton']:hover, & .mdxeditor-root-contenteditable table button[class*='addColumnButton']:hover, & .mdxeditor-root-contenteditable table button[class*='iconButton']:hover":
            {
              opacity: "1 !important",
              backgroundColor: `${alpha(swatch.text, 0.18)} !important`,
            },
          "& .mdxeditor-root-contenteditable table button:focus-visible": {
            opacity: "1 !important",
            outline: `2px solid ${m3Tokens.primary} !important`,
            outlineOffset: "2px",
          },
          "& .mdxeditor-root-contenteditable table :is(p, ul, ol)": {
            marginBlock: "0 !important",
          },
          "& .mdxeditor-root-contenteditable a": { color: swatch.accent },
          "& .mdxeditor-root-contenteditable blockquote": {
            borderLeftColor: swatch.accent,
            backgroundColor: alpha(swatch.accent, 0.1),
          },
          "& .mdxeditor [role='toolbar']": {
            order: 2,
            flexShrink: 0,
            alignSelf: "center",
            width: "fit-content",
            maxWidth: "calc(100% - 24px)",
            boxSizing: "border-box",
            m: "8px 12px max(12px, env(safe-area-inset-bottom)) !important",
            p: "6px !important",
            gap: "2px",
            // Phones: wrap onto two rows so every tool stays visible. Wider: one pill.
            flexWrap: { xs: "wrap", sm: "nowrap" },
            justifyContent: "center",
            rowGap: "2px",
            overflow: "visible",
            borderRadius: { xs: "28px !important", sm: "9999px !important" },
            backgroundColor: `${m3Tokens.surfaceContainerHighest} !important`,
            boxShadow: `0 10px 30px ${alpha("#050307", 0.45)} !important`,
          },
          "& .mdxeditor [role='toolbar'] button": {
            minWidth: 44,
            height: 44,
            borderRadius: "9999px !important",
            flexShrink: 0,
          },
          "& .mdxeditor [role='toolbar'] [role='separator']": {
            display: { xs: "none", sm: "block" },
            mx: 0.5,
            height: 20,
            alignSelf: "center",
            backgroundColor: alpha(m3Tokens.onSurface, 0.16),
          },
        }}
      >
        <MDXEditor
          key={note.id}
          autoFocus={
            note.text.trim() === "" ? true : { defaultSelection: "rootEnd" }
          }
          ref={editorRef}
          markdown={note.text}
          onChange={(text) => {
            if (userInteractedRef.current && text !== note.text)
              editNote({ text });
          }}
          plugins={[
            toolbarPlugin({ toolbarContents: () => <EditorToolbar /> }),
            headingsPlugin(),
            listsPlugin(),
            quotePlugin(),
            thematicBreakPlugin(),
            markdownShortcutPlugin(),
            tablePlugin(),
          ]}
        />
      </Box>

      <Popover
        open={Boolean(paletteAnchor)}
        anchorEl={paletteAnchor}
        onClose={() => setPaletteAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            role: "dialog",
            "aria-labelledby": "note-color-label",
            sx: { borderRadius: "24px", mt: 0.5 },
          },
        }}
      >
        <NoteColorPalette
          value={note.color}
          onChange={(color: StickyNoteColor) => editNote({ color })}
        />
      </Popover>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <MenuItem
          onClick={() => {
            setMoveAnchor(menuAnchor);
            setMenuAnchor(null);
          }}
          sx={{ minHeight: 48 }}
        >
          <ListItemIcon>
            <DriveFileMoveRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText>Move to folder</ListItemText>
        </MenuItem>
        <MenuItem
          onClick={handleDelete}
          sx={{ minHeight: 48, color: m3Tokens.error }}
        >
          <ListItemIcon sx={{ color: "inherit" }}>
            <DeleteOutlineRounded fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete note</ListItemText>
        </MenuItem>
      </Menu>

      <Menu
        anchorEl={moveAnchor}
        open={Boolean(moveAnchor)}
        onClose={() => setMoveAnchor(null)}
        slotProps={{ paper: { sx: { maxHeight: 360, minWidth: 220 } } }}
      >
        <Typography
          variant="caption"
          sx={{
            display: "block",
            px: 2,
            pt: 1,
            pb: 0.5,
            fontWeight: 800,
            color: m3Tokens.onSurfaceVariant,
          }}
        >
          Move to
        </Typography>
        {[{ id: "", label: "No folder" }, ...folderOptions].map((option) => {
          const isCurrent = (note.folderId ?? "") === option.id;
          return (
            <MenuItem
              key={option.id || "root"}
              selected={isCurrent}
              onClick={() => {
                editNote({ folderId: option.id || undefined });
                setMoveAnchor(null);
              }}
              sx={{ minHeight: 48 }}
            >
              <ListItemIcon>
                {option.id ? (
                  <FolderRounded fontSize="small" />
                ) : (
                  <InboxRounded fontSize="small" />
                )}
              </ListItemIcon>
              <ListItemText slotProps={{ primary: { noWrap: true } }}>
                {option.label}
              </ListItemText>
              {isCurrent && <CheckRounded fontSize="small" sx={{ ml: 1.5 }} />}
            </MenuItem>
          );
        })}
      </Menu>
    </motion.div>
  );
};

export default NoteEdit;
