import { FC } from "react";
import { PushPinOutlined, PushPinRounded } from "@mui/icons-material";
import { IconButton, Tooltip } from "@mui/material";
import { alpha } from "@mui/material/styles";

const PinNoteButton: FC<{
  onClick: () => void;
  active: boolean;
  color: string;
}> = ({ onClick, active, color }) => {
  const label = active ? "Unpin note" : "Pin note";
  return (
    <Tooltip title={label}>
      <IconButton
        onClick={onClick}
        aria-label={label}
        aria-pressed={active}
        sx={{
          width: 44,
          height: 44,
          color,
          opacity: 1,
          backgroundColor: active ? alpha(color, 0.16) : "transparent",
          "&:hover": {
            backgroundColor: alpha(color, 0.2),
          },
        }}
      >
        {active ? (
          <PushPinRounded sx={{ fontSize: 20, transform: "rotate(24deg)" }} />
        ) : (
          <PushPinOutlined sx={{ fontSize: 20 }} />
        )}
      </IconButton>
    </Tooltip>
  );
};

export default PinNoteButton;
