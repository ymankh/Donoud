import {
  AddRounded,
  CreateNewFolderRounded,
  NoteAddRounded,
} from "@mui/icons-material";
import { Box, ButtonBase, Fab, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { AnimatePresence, motion } from "framer-motion";
import {
  KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { useNotes } from "../hooks/useNotes";
import TextInputDialog from "@/shared/components/TextInputDialog";
import { notesRoutes } from "../routes";
import { m3Motion, m3Tokens } from "@/app/theme/m3Expressive";

export default function AddNoteFloatButton() {
  const navigate = useNavigate();
  const { createNewNote, createFolder } = useNotes();
  const [open, setOpen] = useState(false);
  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [folderName, setFolderName] = useState("");
  const fabRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const menuItems = () =>
    Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>("[role='menuitem']") ?? []
    );

  useEffect(() => {
    if (!open) return;
    // Move focus into the menu once it has mounted.
    const frame = requestAnimationFrame(() => menuItems()[0]?.focus());
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        fabRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleClose = () => {
    setOpen(false);
  };

  // Roving focus for the menu (items are visually stacked above the FAB, first item nearest it).
  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = menuItems();
    const index = items.indexOf(document.activeElement as HTMLElement);
    const move = (next: number) => {
      event.preventDefault();
      items[(next + items.length) % items.length]?.focus();
    };
    if (event.key === "ArrowUp") move(index + 1);
    else if (event.key === "ArrowDown") move(index - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(items.length - 1);
    else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  const handleAddNote = () => {
    const newNoteId = createNewNote();
    navigate(notesRoutes.note(newNoteId));
    handleClose();
  };

  const handleAddFolder = () => {
    setFolderDialogOpen(true);
    handleClose();
  };

  const handleCreateFolder = () => {
    const name = folderName.trim();
    if (name) {
      const folderId = createFolder(name);
      navigate(notesRoutes.folder(folderId));
    }
    setFolderName("");
    setFolderDialogOpen(false);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            key="fab-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={handleClose}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: alpha(m3Tokens.surfaceContainerLowest, 0.56),
              backdropFilter: "blur(4px)",
              WebkitBackdropFilter: "blur(4px)",
              // Above the navigation rail (appBar + 1) but below dialogs.
              zIndex: 1250,
            }}
          />
        )}
      </AnimatePresence>

      <Box
        sx={{
          position: "fixed",
          right: {
            xs: 18,
            sm: 24,
            // Keep the FAB aligned with the content column instead of the window edge.
            md: "max(24px, calc((100vw - 88px - 1200px) / 2 + 24px))",
          },
          bottom: { xs: 92, md: 32 },
          zIndex: 1251,
          display: "flex",
          // DOM order is FAB → menu (so Tab flows into the menu); render the menu above.
          flexDirection: "column-reverse",
          alignItems: "flex-end",
          gap: 1.25,
        }}
      >
        <Fab
          ref={fabRef}
          color="primary"
          aria-label={open ? "Close create menu" : "Create note or folder"}
          aria-controls={open ? "notes-add-menu" : undefined}
          aria-haspopup="menu"
          aria-expanded={open ? "true" : undefined}
          onClick={() => setOpen((prev) => !prev)}
          sx={{
            backgroundColor: open
              ? m3Tokens.primary
              : m3Tokens.primaryContainer,
            color: open ? m3Tokens.onPrimary : m3Tokens.onPrimaryContainer,
            borderRadius: open ? "28px" : "20px",
          }}
        >
          <motion.span
            animate={{ rotate: open ? 45 : 0 }}
            transition={m3Motion.expressiveSpring}
            style={{ display: "grid", placeItems: "center" }}
          >
            <AddRounded sx={{ fontSize: 28 }} />
          </motion.span>
        </Fab>

        <AnimatePresence>
          {open && (
            <Box
              id="notes-add-menu"
              role="menu"
              aria-label="Create"
              ref={menuRef}
              onKeyDown={onMenuKeyDown}
              sx={{
                display: "flex",
                flexDirection: "column-reverse",
                alignItems: "flex-end",
                gap: 1,
                mb: 0.5,
                "& [role='menuitem']": { minHeight: 48 },
              }}
            >
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.92 }}
                transition={m3Motion.expressiveSpring}
              >
                <ButtonBase
                  role="menuitem"
                  onClick={handleAddNote}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    pl: 2,
                    pr: 2.25,
                    py: 1.25,
                    borderRadius: 9999,
                    backgroundColor: m3Tokens.primaryContainer,
                    color: m3Tokens.onPrimaryContainer,
                    boxShadow: `0 10px 24px ${alpha("#060309", 0.4)}`,
                    transition:
                      "transform 160ms ease, background-color 160ms ease",
                    "&:hover": {
                      backgroundColor: m3Tokens.primary,
                      color: m3Tokens.onPrimary,
                      transform: "translateX(-2px)",
                    },
                  }}
                >
                  <NoteAddRounded fontSize="small" />
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700, whiteSpace: "nowrap" }}
                  >
                    New note
                  </Typography>
                </ButtonBase>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.92 }}
                transition={{ ...m3Motion.expressiveSpring, delay: 0.04 }}
              >
                <ButtonBase
                  role="menuitem"
                  onClick={handleAddFolder}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    pl: 2,
                    pr: 2.25,
                    py: 1.25,
                    borderRadius: 9999,
                    backgroundColor: m3Tokens.secondaryContainer,
                    color: m3Tokens.onSecondaryContainer,
                    boxShadow: `0 10px 24px ${alpha("#060309", 0.4)}`,
                    transition:
                      "transform 160ms ease, background-color 160ms ease",
                    "&:hover": {
                      backgroundColor: m3Tokens.primaryContainer,
                      color: m3Tokens.onPrimaryContainer,
                      transform: "translateX(-2px)",
                    },
                  }}
                >
                  <CreateNewFolderRounded fontSize="small" />
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 700, whiteSpace: "nowrap" }}
                  >
                    New folder
                  </Typography>
                </ButtonBase>
              </motion.div>
            </Box>
          )}
        </AnimatePresence>
      </Box>

      <TextInputDialog
        open={folderDialogOpen}
        title="Create folder"
        label="Folder name"
        value={folderName}
        confirmLabel="Create"
        onChange={setFolderName}
        onClose={() => setFolderDialogOpen(false)}
        onConfirm={handleCreateFolder}
      />
    </>
  );
}
