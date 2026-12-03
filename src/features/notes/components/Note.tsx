import { useNavigate } from "react-router-dom";
import { FC, useEffect, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { Box, ButtonBase, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { CheckRounded } from "@mui/icons-material";
import {
  Note as NoteType,
  stickyNoteColors,
  useNotes,
} from "../hooks/useNotes";
import PinNoteButton from "./PinNoteButton";
import { notesRoutes } from "../routes";
import { getNotePreview } from "../utils/notePreview";
import { m3Motion, m3Tokens } from "@/app/theme/m3Expressive";

const LONG_PRESS_MS = 450;
const BODY_LINE_CLAMP = 8;

const Note: FC<{
  note: NoteType;
  selectionMode?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
  onLongPressSelect?: (id: string) => void;
  /** Show the last-edited time instead of the creation time (e.g. when sorted by modified). */
  showModified?: boolean;
}> = ({
  note,
  selectionMode = false,
  selected = false,
  onToggleSelect,
  onLongPressSelect,
  showModified = false,
}) => {
  const navigate = useNavigate();
  const { updateNote } = useNotes();
  const longPressTimerRef = useRef<ReturnType<
    typeof globalThis.setTimeout
  > | null>(null);
  const longPressTriggeredRef = useRef(false);
  const {
    text: textColor,
    note: bgColor,
    accent: accentColor,
  } = stickyNoteColors[note.color] ?? stickyNoteColors.wheat;
  const preview = useMemo(
    () => getNotePreview(note.text, BODY_LINE_CLAMP + 1),
    [note.text]
  );
  const bodyText = preview.body.join("\n");

  const clearPressTimer = () => {
    if (longPressTimerRef.current) {
      globalThis.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const handlePressStart = () => {
    longPressTriggeredRef.current = false;
    clearPressTimer();
    longPressTimerRef.current = globalThis.setTimeout(() => {
      longPressTriggeredRef.current = true;
      onLongPressSelect?.(note.id);
    }, LONG_PRESS_MS);
  };

  useEffect(() => clearPressTimer, []);

  const activate = () => {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    if (selectionMode) {
      onToggleSelect?.(note.id);
      return;
    }
    navigate(notesRoutes.note(note.id));
  };

  const accessibleName = preview.title || preview.body[0] || "Empty note";

  return (
    <motion.div
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.985 }}
      transition={m3Motion.spatialSpring}
      style={{
        backgroundColor: bgColor,
        color: textColor,
        borderRadius: 24,
        // Constant 2px border so selecting doesn't shift layout.
        border: `2px solid ${
          selected ? m3Tokens.primary : alpha(accentColor, 0.18)
        }`,
        boxShadow: selected
          ? `0 0 0 3px ${alpha(m3Tokens.primary, 0.24)}`
          : "none",
        padding: "13px 13px 9px 17px",
        display: "flex",
        flexDirection: "column",
        width: "100%",
        position: "relative",
        boxSizing: "border-box",
      }}
    >
      {/* Primary action covers the card; the pin button is a sibling, not a descendant. */}
      <ButtonBase
        aria-label={
          selectionMode
            ? `${accessibleName}${selected ? ", selected" : ""}`
            : `Open note: ${accessibleName}`
        }
        aria-pressed={selectionMode ? selected : undefined}
        onClick={activate}
        onMouseDown={handlePressStart}
        onMouseUp={clearPressTimer}
        onMouseLeave={clearPressTimer}
        onTouchStart={handlePressStart}
        onTouchEnd={clearPressTimer}
        onTouchMove={clearPressTimer}
        sx={{
          position: "absolute",
          inset: -2,
          borderRadius: "24px",
          zIndex: 0,
        }}
      />
      <Box sx={{ position: "absolute", top: 6, right: 6, zIndex: 1 }}>
        {selectionMode ? (
          <Box
            aria-hidden
            sx={{
              m: 1,
              width: 28,
              height: 28,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              pointerEvents: "none",
              backgroundColor: selected
                ? m3Tokens.primary
                : alpha(m3Tokens.surfaceContainerHighest, 0.75),
              color: selected
                ? m3Tokens.onPrimary
                : alpha(m3Tokens.onSurface, 0.45),
              border: selected
                ? "none"
                : `1.5px solid ${alpha(m3Tokens.onSurface, 0.35)}`,
              transition: "all 150ms ease",
            }}
          >
            <CheckRounded sx={{ fontSize: 16, opacity: selected ? 1 : 0.4 }} />
          </Box>
        ) : (
          <PinNoteButton
            color={accentColor}
            onClick={() =>
              updateNote({ ...note, isPined: !note.isPined }, { touch: false })
            }
            active={Boolean(note.isPined)}
          />
        )}
      </Box>

      <Box
        aria-hidden
        sx={{
          position: "relative",
          pointerEvents: "none",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {preview.title && (
          <Typography
            component="h3"
            sx={{
              pr: 5.5,
              pt: 0.5,
              fontWeight: 800,
              fontSize: "1rem",
              lineHeight: 1.3,
              letterSpacing: "-0.01em",
              color: textColor,
              display: "-webkit-box",
              WebkitLineClamp: 3,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              wordBreak: "break-word",
              mb: bodyText ? 0.75 : 0,
            }}
          >
            {preview.title}
          </Typography>
        )}

        {bodyText ? (
          <Typography
            component="p"
            sx={{
              // Without a title, the body's first lines sit beside the pin button.
              pr: preview.title ? 0.5 : 5.5,
              pt: preview.title ? 0 : 0.5,
              color: alpha(textColor, 0.92),
              fontSize: "0.875rem",
              lineHeight: 1.5,
              whiteSpace: "pre-line",
              wordBreak: "break-word",
              display: "-webkit-box",
              WebkitLineClamp: BODY_LINE_CLAMP,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {bodyText}
          </Typography>
        ) : (
          !preview.title && (
            <Typography
              sx={{
                pt: 0.5,
                color: alpha(textColor, 0.6),
                fontSize: "0.875rem",
                fontStyle: "italic",
              }}
            >
              Empty note
            </Typography>
          )
        )}

        <Typography
          variant="caption"
          sx={{
            mt: 1.25,
            color: alpha(textColor, 0.7),
            fontWeight: 600,
            fontSize: "0.72rem",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {showModified ? "Edited " : ""}
          {format(showModified ? note.lastChange : note.date, "MMM d · p")}
        </Typography>
      </Box>
    </motion.div>
  );
};

export default Note;
