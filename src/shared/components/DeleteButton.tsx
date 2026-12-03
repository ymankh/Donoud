import { FC } from "react";
import { DeleteOutlineRounded } from "@mui/icons-material";
import { IconButton } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { m3Tokens } from "@/app/theme/m3Expressive";

const DeleteButton: FC<{ onClick: () => void; label?: string }> = ({
  onClick,
  label = "Delete",
}) => {
  return (
    <IconButton
      onClick={onClick}
      aria-label={label}
      sx={{
        ml: "auto",
        width: 44,
        height: 44,
        color: m3Tokens.onSurfaceVariant,
        "&:hover": {
          color: m3Tokens.error,
          backgroundColor: alpha(m3Tokens.error, 0.14),
        },
      }}
    >
      <DeleteOutlineRounded fontSize="small" />
    </IconButton>
  );
};

export default DeleteButton;
