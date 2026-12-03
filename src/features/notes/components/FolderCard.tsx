import {
  CheckRounded,
  ChevronRightRounded,
  DeleteOutlineRounded,
  DriveFileMoveRounded,
  DriveFileRenameOutlineRounded,
  FolderRounded,
  MoreVertRounded,
} from "@mui/icons-material";
import {
  Box,
  ButtonBase,
  IconButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { m3Motion, m3Tokens } from "@/app/theme/m3Expressive";

interface FolderCardProps {
  id: string;
  name: string;
  itemCount?: number;
  onOpen: () => void;
  selectionMode?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
  onLongPressSelect?: (id: string) => void;
  onRename?: (id: string) => void;
  onMove?: (id: string) => void;
  onDelete?: (id: string) => void;
}

const LONG_PRESS_MS = 450;

export default function FolderCard({
  id,
  name,
  itemCount,
  onOpen,
  selectionMode = false,
  selected = false,
  onToggleSelect,
  onLongPressSelect,
  onRename,
  onMove,
  onDelete,
}: FolderCardProps) {
  const longPressTimerRef = useRef<ReturnType<
    typeof globalThis.setTimeout
  > | null>(null);
  const longPressTriggeredRef = useRef(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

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
      onLongPressSelect?.(id);
    }, LONG_PRESS_MS);
  };

  useEffect(() => clearPressTimer, []);

  const activate = () => {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    if (selectionMode) {
      onToggleSelect?.(id);
      return;
    }
    onOpen();
  };

  const itemCountLabel =
    itemCount === undefined
      ? "Open folder"
      : itemCount === 0
      ? "Empty"
      : `${itemCount} ${itemCount === 1 ? "item" : "items"}`;

  const runMenuAction = (action?: (id: string) => void) => () => {
    setMenuAnchor(null);
    action?.(id);
  };

  const hasMenu = !selectionMode && Boolean(onRename || onMove || onDelete);

  return (
    <motion.div
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.985 }}
      transition={m3Motion.spatialSpring}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 72,
        borderRadius: 20,
        backgroundColor: selected
          ? alpha(m3Tokens.primaryContainer, 0.55)
          : m3Tokens.surfaceContainerHigh,
        border: selected
          ? `2px solid ${m3Tokens.primary}`
          : "2px solid transparent",
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "12px 4px 12px 12px",
        boxSizing: "border-box",
      }}
    >
      {/* Primary action: covers the whole card; content below is pointer-transparent. */}
      <ButtonBase
        aria-label={`${name}, folder, ${itemCountLabel}${
          selectionMode && selected ? ", selected" : ""
        }`}
        aria-pressed={selectionMode ? selected : undefined}
        onClick={activate}
        onMouseDown={handlePressStart}
        onMouseUp={clearPressTimer}
        onMouseLeave={clearPressTimer}
        onTouchStart={handlePressStart}
        onTouchEnd={clearPressTimer}
        onTouchMove={clearPressTimer}
        onContextMenu={(event) => {
          if (!hasMenu) return;
          event.preventDefault();
          setMenuAnchor(event.currentTarget);
        }}
        sx={{
          position: "absolute",
          inset: -2,
          borderRadius: "20px",
          zIndex: 0,
        }}
      />
      <Box
        aria-hidden
        sx={{
          position: "relative",
          pointerEvents: "none",
          width: 44,
          height: 44,
          borderRadius: "14px",
          flexShrink: 0,
          backgroundColor: m3Tokens.primaryContainer,
          color: m3Tokens.onPrimaryContainer,
          display: "grid",
          placeItems: "center",
          transition: "background-color 150ms ease",
        }}
      >
        <FolderRounded />
      </Box>
      <Box
        aria-hidden
        sx={{
          position: "relative",
          pointerEvents: "none",
          flex: 1,
          minWidth: 0,
        }}
      >
        <Typography
          component="h3"
          sx={{
            fontWeight: 700,
            fontSize: "0.95rem",
            lineHeight: 1.3,
            color: m3Tokens.onSurface,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            wordBreak: "break-word",
          }}
        >
          {name}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            display: "block",
            mt: 0.25,
            fontWeight: 600,
            color: m3Tokens.onSurfaceVariant,
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {itemCountLabel}
        </Typography>
      </Box>
      {hasMenu ? (
        <IconButton
          aria-label={`Folder options for ${name}`}
          aria-haspopup="menu"
          aria-expanded={Boolean(menuAnchor)}
          onClick={(event) => setMenuAnchor(event.currentTarget)}
          onMouseDown={(event) => event.stopPropagation()}
          onTouchStart={(event) => event.stopPropagation()}
          sx={{
            position: "relative",
            zIndex: 1,
            width: 44,
            height: 44,
            color: m3Tokens.onSurfaceVariant,
          }}
        >
          <MoreVertRounded />
        </IconButton>
      ) : selectionMode ? (
        <Box
          aria-hidden
          sx={{
            position: "relative",
            pointerEvents: "none",
            width: 22,
            height: 22,
            borderRadius: "50%",
            flexShrink: 0,
            mr: 1.25,
            display: "grid",
            placeItems: "center",
            backgroundColor: selected ? m3Tokens.primary : "transparent",
            border: selected ? "none" : `2px solid ${m3Tokens.outline}`,
            color: m3Tokens.onPrimary,
            transition: "background-color 150ms ease, border-color 150ms ease",
          }}
        >
          {selected && <CheckRounded sx={{ fontSize: 15 }} />}
        </Box>
      ) : (
        <ChevronRightRounded
          aria-hidden
          sx={{
            position: "relative",
            pointerEvents: "none",
            color: m3Tokens.onSurfaceVariant,
            flexShrink: 0,
            mr: 1,
          }}
        />
      )}

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
      >
        {onRename && (
          <MenuItem onClick={runMenuAction(onRename)} sx={{ minHeight: 48 }}>
            <ListItemIcon>
              <DriveFileRenameOutlineRounded fontSize="small" />
            </ListItemIcon>
            <ListItemText>Rename</ListItemText>
          </MenuItem>
        )}
        {onMove && (
          <MenuItem onClick={runMenuAction(onMove)} sx={{ minHeight: 48 }}>
            <ListItemIcon>
              <DriveFileMoveRounded fontSize="small" />
            </ListItemIcon>
            <ListItemText>Move</ListItemText>
          </MenuItem>
        )}
        {onDelete && (
          <MenuItem
            onClick={runMenuAction(onDelete)}
            sx={{ minHeight: 48, color: m3Tokens.error }}
          >
            <ListItemIcon sx={{ color: "inherit" }}>
              <DeleteOutlineRounded fontSize="small" />
            </ListItemIcon>
            <ListItemText>Delete</ListItemText>
          </MenuItem>
        )}
      </Menu>
    </motion.div>
  );
}
