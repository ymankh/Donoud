import { Box, Button, Typography } from "@mui/material";
import { toast } from "react-toastify";
import { m3Tokens } from "@/app/theme/m3Expressive";

const UNDO_WINDOW_MS = 5000;

/**
 * Shows an M3-style snackbar with an "Undo" action.
 * Uses the plain `toast()` call so undo prompts stay out of the message history.
 */
export const showUndoToast = (message: string, onUndo: () => void) => {
  let undone = false;
  const id = toast(
    ({ closeToast }) => (
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, width: "100%" }}>
        <Typography variant="body2" sx={{ flex: 1, fontWeight: 600 }}>
          {message}
        </Typography>
        <Button
          size="small"
          onClick={() => {
            if (undone) return;
            undone = true;
            onUndo();
            closeToast?.();
          }}
          sx={{
            minHeight: 44,
            minWidth: 44,
            px: 1.5,
            color: m3Tokens.primary,
            fontWeight: 800,
            flexShrink: 0,
          }}
        >
          Undo
        </Button>
      </Box>
    ),
    {
      autoClose: UNDO_WINDOW_MS,
      closeButton: false,
      hideProgressBar: true,
      position: "bottom-center",
    }
  );
  return id;
};
