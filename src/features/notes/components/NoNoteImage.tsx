import { EditNoteRounded } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { m3Tokens } from "@/app/theme/m3Expressive";

const NoNoteImage = () => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        py: 5,
        px: 3,
        mx: "auto",
        mt: 2.5,
        maxWidth: 420,
        borderRadius: "28px",
        backgroundColor: m3Tokens.surfaceContainerLow,
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: "relative",
          width: 84,
          height: 84,
          display: "grid",
          placeItems: "center",
          mb: 2.25,
        }}
      >
        <Box
          sx={{
            position: "absolute",
            inset: 0,
            borderRadius: "28px",
            transform: "rotate(10deg)",
            backgroundColor: alpha(m3Tokens.primaryContainer, 0.42),
          }}
        />
        <Box
          sx={{
            position: "relative",
            width: 64,
            height: 64,
            borderRadius: "22px",
            backgroundColor: m3Tokens.primaryContainer,
            color: m3Tokens.onPrimaryContainer,
            display: "grid",
            placeItems: "center",
          }}
        >
          <EditNoteRounded sx={{ fontSize: 32 }} />
        </Box>
      </Box>
      <Typography variant="h6" component="h2" sx={{ mb: 0.75, fontWeight: 800 }}>
        Your canvas is clear
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 300 }}>
        Use the + button to capture a note or organize with a new folder.
      </Typography>
    </Box>
  );
};

export default NoNoteImage;
