import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { AutoAwesomeRounded } from "@mui/icons-material";
import {
  easterEggCatalog,
  engagementUpdateEvent,
  getEasterEggHistory,
  type AchievementUnlockEntry,
} from "@/shared/utils/engagementTracker";
import { m3Tokens } from "@/app/theme/m3Expressive";

const EasterEggsModule: React.FC = () => {
  const [history, setHistory] = useState<AchievementUnlockEntry[]>([]);

  useEffect(() => {
    const reload = () => {
      setHistory(getEasterEggHistory());
    };
    reload();
    window.addEventListener("storage", reload);
    window.addEventListener(engagementUpdateEvent, reload);
    return () => {
      window.removeEventListener("storage", reload);
      window.removeEventListener(engagementUpdateEvent, reload);
    };
  }, []);

  const historyMap = useMemo(() => {
    return new Map(history.map((entry) => [entry.key, entry]));
  }, [history]);

  const discovered = easterEggCatalog.filter((egg) => historyMap.has(egg.key));
  const progressValue =
    easterEggCatalog.length === 0
      ? 0
      : (discovered.length / easterEggCatalog.length) * 100;

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent sx={{ p: { xs: 2.25, md: 3.25 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h5" component="h2">
            Easter Eggs
          </Typography>
          <Chip
            color={discovered.length > 0 ? "primary" : "default"}
            label={`${discovered.length}/${easterEggCatalog.length} discovered`}
            sx={{ fontVariantNumeric: "tabular-nums" }}
          />
        </Stack>

        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ mt: 1.25, display: "block", fontWeight: 600 }}
        >
          Only discovered easter eggs are shown.
        </Typography>
        <LinearProgress
          variant="determinate"
          value={progressValue}
          aria-label="Easter eggs discovered"
          sx={{ mt: 0.65, height: 8 }}
        />

        <Divider sx={{ my: 2 }} />
        {discovered.length === 0 ? (
          <Box
            sx={{
              textAlign: "center",
              py: 3,
              px: 2,
              borderRadius: "20px",
              backgroundColor: m3Tokens.surfaceContainer,
            }}
          >
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
              No easter eggs discovered yet. Keep exploring DoNoud!
            </Typography>
          </Box>
        ) : (
          <List dense sx={{ py: 0, display: "flex", flexDirection: "column", gap: 1 }}>
            {discovered.map((egg) => {
              const unlocked = historyMap.get(egg.key);
              return (
                <ListItem
                  key={egg.key}
                  sx={{
                    px: 1.75,
                    py: 1.15,
                    gap: 1.5,
                    borderRadius: "20px",
                    backgroundColor: alpha(m3Tokens.primaryContainer, 0.36),
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: "14px",
                      flexShrink: 0,
                      display: "grid",
                      placeItems: "center",
                      backgroundColor: m3Tokens.primaryContainer,
                      color: m3Tokens.onPrimaryContainer,
                    }}
                  >
                    <AutoAwesomeRounded fontSize="small" />
                  </Box>
                  <ListItemText
                    primary={
                      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          {egg.title}
                        </Typography>
                        <Chip
                          size="small"
                          label="Discovered"
                          color="primary"
                          sx={{ height: 22, fontSize: "0.7rem" }}
                        />
                      </Stack>
                    }
                    secondary={
                      unlocked
                        ? `${egg.description} • How to unlock: ${egg.unlockHint} • Discovered ${format(
                            new Date(unlocked.unlockedAt),
                            "PPp"
                          )}`
                        : `${egg.description} • How to unlock: ${egg.unlockHint}`
                    }
                    slotProps={{ secondary: { sx: { mt: 0.3 } } }}
                  />
                </ListItem>
              );
            })}
          </List>
        )}
      </CardContent>
    </Card>
  );
};

export default EasterEggsModule;
