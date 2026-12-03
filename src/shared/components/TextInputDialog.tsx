import { FormEvent, useId } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from "@mui/material";

type TextInputDialogProps = {
  open: boolean;
  title: string;
  label: string;
  value: string;
  confirmLabel?: string;
  onChange: (value: string) => void;
  onClose: () => void;
  onConfirm: () => void;
};

const TextInputDialog = ({
  open,
  title,
  label,
  value,
  confirmLabel = "Save",
  onChange,
  onClose,
  onConfirm,
}: TextInputDialogProps) => {
  const titleId = useId();
  const isDisabled = !value.trim();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isDisabled) {
      onConfirm();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      aria-labelledby={titleId}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle id={titleId}>{title}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            margin="dense"
            label={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button type="button" onClick={onClose} sx={{ minHeight: 44 }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isDisabled}
            sx={{ minHeight: 44 }}
          >
            {confirmLabel}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default TextInputDialog;
