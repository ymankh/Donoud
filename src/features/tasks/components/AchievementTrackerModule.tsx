import { useEffect, useMemo, useState } from "react";
import { format } from "date-fns";
import {
  Box,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Stack,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { EmojiEventsRounded, LockRounded } from "@mui/icons-material";
import {
  achievementCatalog,
  engagementUpdateEvent,
  getAchievementHistory,
  type AchievementUnlockEntry,
} from "@/shared/utils/engagementTracker";
import { m3Tokens } from "@/app/theme/m3Expressive";

const AchievementTrackerModule: React.FC = () => {
  const [achievementHistory, setAchievementHistory] = useState<
    AchievementUnlockEntry[]
  >([]);

  useEffect(() => {
    const reload = () => {
      setAchievementHistory(getAchievementHistory());
    };
    reload();
    window.addEventListener("storage", reload);
    window.addEventListener(engagementUpdateEvent, reload);
    return () => {
      window.removeEventListener("storage", reload);
      window.removeEventListener(engagementUpdateEvent, reload);
    };
  }, []);

  const achievementUnlockMap = useMemo(() => {
    return new Map(achievementHistory.map((entry) => [entry.key, entry]));
  }, [achievementHistory]);

  const unlockedCount = achievementCatalog.filter((item) =>
    achievementUnlockMap.has(item.key)
  ).length;
  const progressValue =
    achievementCatalog.length === 0
      ? 0
      : (unlockedCount / achievementCatalog.length) * 100;

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent sx={{ p: { xs: 2.25, md: 3.25 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h5" component="h2">
            Achievements
          </Typography>
          <Chip
            color={unlockedCount > 0 ? "success" : "default"}
            label={`${unlockedCount}/${achievementCatalog.length} unlocked`}
            sx={{ fontVariantNumeric: "tabular-nums" }}
          />
        </Stack>

        <Box sx={{ mt: 1.5, mb: 2 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            Progress
          </Typography>
          <LinearProgress
            variant="determinate"
            value={progressValue}
          aria-label="Achievements progress"
            color="success"
            sx={{ mt: 0.6, height: 8 }}
          />
        </Box>

        <List dense sx={{ py: 0, display: "flex", flexDirection: "column", gap: 1 }}>
          {achievementCatalog.map((item) => {
            const unlocked = achievementUnlockMap.get(item.key);
            return (
              <ListItem
                key={item.key}
                sx={{
                  px: 1.75,
                  py: 1.15,
                  gap: 1.5,
                  borderRadius: "20px",
                  backgroundColor: unlocked
                    ? alpha(m3Tokens.successContainer, 0.5)
                    : m3Tokens.surfaceContainerHigh,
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
                    backgroundColor: unlocked
                      ? m3Tokens.successContainer
                      : m3Tokens.surfaceContainerHighest,
                    color: unlocked ? m3Tokens.success : m3Tokens.onSurfaceVariant,
                  }}
                >
                  {unlocked ? (
                    <EmojiEventsRounded fontSize="small" />
                  ) : (
                    <LockRounded fontSize="small" />
                  )}
                </Box>
                <ListItemText
                  primary={
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>
                        {item.title}
                      </Typography>
                      {unlocked && (
                        <Chip
                          size="small"
                          label="Unlocked"
                          color="success"
                          sx={{ height: 22, fontSize: "0.7rem" }}
                        />
                      )}
                    </Stack>
                  }
                  secondary={
                    unlocked
                      ? `${item.description} • ${format(
                          new Date(unlocked.unlockedAt),
                          "PPp"
                        )}`
                      : item.description
                  }
                  slotProps={{ secondary: { sx: { mt: 0.3 } } }}
                />
              </ListItem>
            );
          })}
        </List>
      </CardContent>
    </Card>
  );
};

export default AchievementTrackerModule;
