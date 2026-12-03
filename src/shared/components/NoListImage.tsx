import { TaskAltRounded } from "@mui/icons-material";
import { Box, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { m3Tokens } from "@/app/theme/m3Expressive";

const NoListImage = () => {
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
        maxWidth: 420,
        borderRadius: "28px",
        backgroundColor: m3Tokens.surfaceContainer,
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
            transform: "rotate(-8deg)",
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
          <TaskAltRounded sx={{ fontSize: 32 }} />
        </Box>
      </Box>
      <Typography variant="h6" component="h2" sx={{ mb: 0.75, fontWeight: 800 }}>
        Your day is wide open
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 300 }}>
        Add your first task above to start building momentum for today.
      </Typography>
    </Box>
  );
};

export default NoListImage;
