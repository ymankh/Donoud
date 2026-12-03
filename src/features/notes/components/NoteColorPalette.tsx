import { FC, KeyboardEvent, useEffect, useRef } from "react";
import { Box, ButtonBase, Tooltip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { CheckRounded } from "@mui/icons-material";
import { StickyNoteColor, stickyNoteColors } from "../hooks/useNotes";
import { m3Tokens } from "@/app/theme/m3Expressive";

const colorKeys = Object.keys(stickyNoteColors) as StickyNoteColor[];
const COLUMNS = 5;

/** Swatch grid for choosing a note colour (radio-group semantics, arrow-key navigation). */
const NoteColorPalette: FC<{
  value: StickyNoteColor;
  onChange: (color: StickyNoteColor) => void;
}> = ({ value, onChange }) => {
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([]);
  const selectedKey = value in stickyNoteColors ? value : "wheat";
  const selectedIndex = colorKeys.indexOf(selectedKey);
  const initialIndexRef = useRef(selectedIndex);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      buttonsRef.current[initialIndexRef.current]?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  const focusIndex = (index: number) => {
    const next = (index + colorKeys.length) % colorKeys.length;
    buttonsRef.current[next]?.focus();
    onChange(colorKeys[next]);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step =
      event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowLeft"
          ? -1
          : event.key === "ArrowDown"
            ? COLUMNS
            : event.key === "ArrowUp"
              ? -COLUMNS
              : 0;
    if (!step) return;
    event.preventDefault();
    focusIndex(selectedIndex + step);
  };

  return (
    <Box sx={{ p: 2, width: 280 }}>
      <Typography
        id="note-color-label"
        variant="caption"
        sx={{ display: "block", mb: 1.5, fontWeight: 800, color: m3Tokens.onSurfaceVariant }}
      >
        Note color · {stickyNoteColors[selectedKey].label}
      </Typography>
      <Box
        role="radiogroup"
        aria-labelledby="note-color-label"
        onKeyDown={onKeyDown}
        sx={{ display: "grid", gridTemplateColumns: `repeat(${COLUMNS}, 1fr)`, gap: 1 }}
      >
        {colorKeys.map((key, index) => {
          const swatch = stickyNoteColors[key];
          const isSelected = key === selectedKey;
          return (
            <Tooltip key={key} title={swatch.label} disableInteractive>
              <ButtonBase
                ref={(element) => {
                  buttonsRef.current[index] = element;
                }}
                role="radio"
                aria-checked={isSelected}
                aria-label={swatch.label}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onChange(key)}
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: isSelected ? "14px" : "50%",
                  backgroundColor: swatch.note,
                  border: `3px solid ${isSelected ? swatch.accent : alpha(swatch.accent, 0.45)}`,
                  color: swatch.accent,
                  transition: "border-radius 220ms cubic-bezier(0.2, 0, 0, 1), border-color 150ms ease",
                  "&:hover": { borderColor: swatch.accent },
                  "&.Mui-focusVisible": {
                    outline: `2px solid ${m3Tokens.primary}`,
                    outlineOffset: 2,
                  },
                }}
              >
                {isSelected ? (
                  <CheckRounded sx={{ fontSize: 22 }} />
                ) : (
                  <Box
                    aria-hidden
                    sx={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: swatch.accent }}
                  />
                )}
              </ButtonBase>
            </Tooltip>
          );
        })}
      </Box>
    </Box>
  );
};

export default NoteColorPalette;
