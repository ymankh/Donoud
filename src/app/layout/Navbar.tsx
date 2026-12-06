import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  CloseRounded,
  NotificationsRounded,
  SearchRounded,
} from "@mui/icons-material";
import { toast } from "react-toastify";
import { useFilter } from "@/shared/hooks/useFilter";
import { useActiveVisualEgg } from "@/shared/hooks/useActiveVisualEgg";
import { getUrlVisualEggOverride } from "@/shared/utils/visualEasterEggs";
import { MascotIcon } from "@/shared/components/visualEggs/MascotIcon";
import { RamadanFanoos } from "@/shared/components/visualEggs/RamadanFanoos";
import { FullMoonBadge } from "@/shared/components/visualEggs/FullMoonBadge";
import { SwanFlight } from "@/shared/components/visualEggs/SwanFlight";
import {
  clearMessageHistory,
  engagementUpdateEvent,
  getMessageHistory,
  restoreMessageHistory,
  type MessageHistoryEntry,
  unlockEasterEgg,
} from "@/shared/utils/engagementTracker";
import { showUndoToast } from "@/shared/utils/undoToast";
import { playWolfHowlSound } from "@/shared/utils/sounds";
import {
  AppBar,
  Toolbar,
  Typography,
  InputBase,
  Box,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  ButtonBase,
  IconButton,
  Button,
  List,
  ListItem,
  ListItemText,
  Stack,
  Chip,
} from "@mui/material";
import { styled, alpha } from "@mui/material/styles";
import { format } from "date-fns";
import { m3Tokens } from "@/app/theme/m3Expressive";

const Search = styled("div")(({ theme }) => ({
  position: "relative",
  display: "flex",
  alignItems: "center",
  borderRadius: 9999,
  backgroundColor: m3Tokens.surfaceContainerHigh,
  paddingLeft: theme.spacing(1.5),
  paddingRight: theme.spacing(0.75),
  flex: 1,
  minWidth: 0,
  minHeight: 44,
  maxWidth: 280,
  transition: "background-color 180ms ease, box-shadow 180ms ease",
  "&:hover": {
    backgroundColor: m3Tokens.surfaceContainerHighest,
  },
  "&:focus-within": {
    backgroundColor: m3Tokens.surfaceContainerHighest,
    boxShadow: `0 0 0 2px ${alpha(m3Tokens.primary, 0.55)}`,
  },
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: m3Tokens.onSurface,
  width: "100%",
  fontSize: "0.9rem",
  "& .MuiInputBase-input": {
    padding: theme.spacing(0.9, 0.6),
    width: "100%",
    // Hide Chrome's native clear button; we render our own.
    "&::-webkit-search-cancel-button": {
      display: "none",
      WebkitAppearance: "none",
    },
    "&::placeholder": {
      color: m3Tokens.onSurfaceVariant,
      opacity: 0.78,
    },
  },
}));

const sentences = [
  "Excuse me. That's a swan. 🦢",
  "Kindly unhand the waterfowl. 🛑",
  "You are in breach of pond etiquette. 📜",
  "*Hiss.* That was the polite one. 💢",
  "This incident will go in your pond file. 📝",
  "Your tapping privileges are under review. ⚖️",
  "You are hereby summoned to small ponds court. 🏛️",
  "The swan has retained a goose. 🚨",
  "A strongly worded feather is in the mail. 🪶",
  "Fine. You win. The swan respects persistence. 🏳️",
];

const Navbar = () => {
  const { pathname } = useLocation();
  const isEditor = pathname.startsWith("/notes/note/");
  const hideFilter = pathname.startsWith("/tasks/stats") || isEditor;
  const searchLabel = pathname.startsWith("/tasks")
    ? "Search tasks"
    : "Search notes";
  const [clicksCounter, setClicksCounter] = useState(0);
  const swanWarningIndexRef = useRef(0);
  const swanBadgeRef = useRef<HTMLButtonElement>(null);
  const [flightReplay, setFlightReplay] = useState(0);
  const [wolfHowling, setWolfHowling] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const { activeEgg } = useActiveVisualEgg();
  const canReplayFlight = activeEgg === "swan-flight" && getUrlVisualEggOverride() === "swan-flight";
  const [historyOpen, setHistoryOpen] = useState(false);
  const [messageHistory, setMessageHistory] = useState<MessageHistoryEntry[]>(
    []
  );
  const holdTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(
    null
  );
  const { filter, setFilter } = useFilter();

  const getNextSwanWarning = () => {
    const index = swanWarningIndexRef.current;
    swanWarningIndexRef.current = (index + 1) % sentences.length;
    return sentences[index];
  };

  const triggerWolfHowl = () => {
    setWolfHowling(true);
    playWolfHowlSound();
    globalThis.setTimeout(() => setWolfHowling(false), 1200);
  };

  const onClick = () => {
    if (canReplayFlight) {
      setFlightReplay((count) => count + 1);
      return;
    }

    if (activeEgg === "full-moon-wolf") {
      triggerWolfHowl();
    }

    setClicksCounter((prevCounter) =>
      prevCounter + 1 <= 3 ? prevCounter + 1 : 0
    );
    if (clicksCounter >= 3) {
      const message = getNextSwanWarning();
      toast.warning(message);
      unlockEasterEgg("swan-guardian", "navbar:swan-click");
    }
  };

  const onSwanHoldStart = () => {
    if (holdTimerRef.current) {
      globalThis.clearTimeout(holdTimerRef.current);
    }
    holdTimerRef.current = globalThis.setTimeout(() => {
      const sessionKey = "swan-long-press-toast";
      if (!sessionStorage.getItem(sessionKey)) {
        const message = "Shh… the swan trusts you with the pond keys now. 🗝️🦢";
        toast.info(message);
        unlockEasterEgg("swan-long-press", "navbar:swan-long-press");
        sessionStorage.setItem(sessionKey, "true");
      }
    }, 3000);
  };

  const onSwanHoldEnd = () => {
    if (holdTimerRef.current) {
      globalThis.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  useEffect(() => {
    const reload = () => {
      setMessageHistory(getMessageHistory());
    };
    reload();
    window.addEventListener("storage", reload);
    window.addEventListener(engagementUpdateEvent, reload);

    const intervalId = setInterval(() => {
      setClicksCounter((prevCounter) =>
        prevCounter - 1 >= 0 ? prevCounter - 1 : 0
      );
    }, 1000);

    return () => {
      window.removeEventListener("storage", reload);
      window.removeEventListener(engagementUpdateEvent, reload);
      clearInterval(intervalId);
      onSwanHoldEnd();
    };
  }, []);

  useEffect(() => {
    const query = filter.trim().toLocaleLowerCase();
    if (!query) return;
    if (query === "swan" || query === "donoud" || query === "بجعة") {
      if (unlockEasterEgg("mirror-mirror", "navbar:search")) {
        toast.info("Looking for me? I'm right up there. 👆🦢");
      }
    } else if (query === "lost feather" || query === "ريشة ضائعة") {
      if (unlockEasterEgg("lost-feather", "navbar:search")) {
        toast.info("Found it. The swan was sitting on it. 🪶");
      }
    }
  }, [filter]);

  if (isEditor) return null;

  return (
    <AppBar
      position="sticky"
      color="default"
      elevation={0}
      sx={
        activeEgg === "full-moon-wolf"
          ? {
              backgroundColor: alpha("#1B2138", 0.88),
              borderBottom: `1px solid ${alpha("#A9C2FF", 0.18)}`,
            }
          : activeEgg === "ramadan-fanoos"
          ? {
              borderBottom: `1px solid ${alpha("#F5D06B", 0.22)}`,
            }
          : activeEgg === "black-swan"
          ? {
              backgroundColor: alpha("#140E18", 0.92),
              borderBottom: `1px solid ${alpha("#FF4D6D", 0.24)}`,
            }
          : undefined
      }
    >
      <Toolbar
        sx={{
          justifyContent: "space-between",
          minHeight: { xs: 62, sm: 68 },
          px: { xs: 1.5, sm: 3 },
          gap: { xs: 1, sm: 1.5 },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1.1,
            flexShrink: 0,
          }}
        >
          <ButtonBase
            ref={swanBadgeRef}
            aria-label={
              activeEgg === "full-moon-wolf"
                ? "DoNoud full moon wolf"
                : activeEgg === "midnight-owl"
                ? "DoNoud midnight owl"
                : activeEgg === "black-swan"
                ? "DoNoud black swan"
                : canReplayFlight
                ? "Replay Swan Flight"
                : "DoNoud swan"
            }
            onClick={onClick}
            onMouseDown={onSwanHoldStart}
            onMouseUp={onSwanHoldEnd}
            onMouseLeave={onSwanHoldEnd}
            onTouchStart={onSwanHoldStart}
            onTouchEnd={onSwanHoldEnd}
            sx={{
              width: 38,
              height: 38,
              borderRadius: "14px",
              display: "grid",
              placeItems: "center",
              fontSize: 22,
              position: "relative",
              // 38px visual, 44px hit area.
              "&::after": { content: '""', position: "absolute", inset: -3 },
              background:
                activeEgg === "black-swan"
                  ? "linear-gradient(135deg, #FFF0F3 0%, #F2BBC9 100%)"
                  : undefined,
              backgroundColor:
                activeEgg === "full-moon-wolf"
                  ? "#23305C"
                  : activeEgg === "midnight-owl"
                  ? "#2C2142"
                  : activeEgg === "black-swan"
                  ? "#FFF0F3"
                  : m3Tokens.primaryContainer,
              color:
                activeEgg === "full-moon-wolf"
                  ? "#EDF3FF"
                  : activeEgg === "black-swan"
                  ? "#0D0810"
                  : m3Tokens.onPrimaryContainer,
              boxShadow:
                activeEgg === "full-moon-wolf"
                  ? "0 0 18px 2px rgba(185, 208, 255, 0.42)"
                  : activeEgg === "black-swan"
                  ? "0 0 18px 2px rgba(255, 77, 109, 0.45), inset 0 0 0 1.5px rgba(190, 24, 68, 0.55)"
                  : "none",
              transition:
                "transform 180ms cubic-bezier(0.2, 0, 0, 1), border-radius 180ms ease, background-color 220ms ease",
              "&:hover": {
                transform: "scale(1.06)",
                borderRadius: "18px",
              },
              "&:active": {
                transform: "scale(0.94)",
                borderRadius: "11px",
              },
            }}
          >
            <MascotIcon activeEgg={activeEgg} howling={wolfHowling} />
          </ButtonBase>
          {activeEgg === "swan-flight" && (
            <SwanFlight key={flightReplay} perch={swanBadgeRef} />
          )}
          <Typography
            variant="h6"
            component="span"
            sx={{
              display:
                !hideFilter && (searchFocused || Boolean(filter))
                  ? { xs: "none", sm: "inline" }
                  : "inline",
              fontWeight: 800,
              letterSpacing: "-0.025em",
              color: m3Tokens.onSurface,
              fontSize: { xs: "1.08rem", sm: "1.2rem" },
            }}
          >
            DoNoud
          </Typography>
          {activeEgg === "ramadan-fanoos" && <RamadanFanoos />}
          {activeEgg === "full-moon-wolf" && (
            <FullMoonBadge howling={wolfHowling} onHowl={triggerWolfHowl} />
          )}
        </Box>

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          justifyContent="flex-end"
          sx={{ flex: 1, minWidth: 0 }}
        >
          {!hideFilter && (
            <Search>
              <SearchRounded
                sx={{
                  fontSize: 19,
                  color: m3Tokens.onSurfaceVariant,
                  mr: 0.4,
                  flexShrink: 0,
                }}
              />
              <StyledInputBase
                placeholder={searchLabel}
                inputProps={{ "aria-label": searchLabel, type: "search" }}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                onChange={(e) => setFilter(e.target.value)}
                value={filter}
              />
              {filter && (
                <IconButton
                  size="small"
                  aria-label="Clear search"
                  onClick={() => setFilter("")}
                  sx={{
                    width: 44,
                    height: 44,
                    m: -0.75,
                    color: m3Tokens.onSurfaceVariant,
                  }}
                >
                  <CloseRounded sx={{ fontSize: 18 }} />
                </IconButton>
              )}
            </Search>
          )}
          <IconButton
            color="inherit"
            aria-label={
              messageHistory.length > 0
                ? `Notifications, ${messageHistory.length} ${
                    messageHistory.length === 1 ? "message" : "messages"
                  }`
                : "Notifications"
            }
            onClick={() => setHistoryOpen(true)}
            sx={{
              width: 44,
              height: 44,
              flexShrink: 0,
              backgroundColor: m3Tokens.surfaceContainerHigh,
              color: m3Tokens.onSurface,
              "&:hover": {
                backgroundColor: m3Tokens.surfaceContainerHighest,
              },
            }}
          >
            <Badge
              color="primary"
              badgeContent={
                messageHistory.length > 99 ? "99+" : messageHistory.length
              }
              sx={{
                "& .MuiBadge-badge": {
                  fontWeight: 800,
                  fontSize: "0.68rem",
                  fontVariantNumeric: "tabular-nums",
                },
              }}
            >
              <NotificationsRounded fontSize="small" />
            </Badge>
          </IconButton>
        </Stack>
      </Toolbar>

      <Dialog
        fullWidth
        maxWidth="sm"
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        aria-labelledby="notifications-dialog-title"
      >
        <DialogTitle id="notifications-dialog-title">Notifications</DialogTitle>
        <DialogContent
          dividers
          sx={{ borderColor: alpha(m3Tokens.onSurface, 0.08) }}
        >
          {messageHistory.length === 0 ? (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ py: 3, textAlign: "center" }}
            >
              No notifications yet.
            </Typography>
          ) : (
            <List
              dense
              sx={{ py: 0.5, display: "flex", flexDirection: "column", gap: 1 }}
            >
              {messageHistory.slice(0, 80).map((entry) => (
                <ListItem
                  key={entry.id}
                  sx={{
                    px: 1.75,
                    py: 1.1,
                    borderRadius: "16px",
                    backgroundColor: m3Tokens.surfaceContainer,
                  }}
                >
                  <ListItemText
                    primary={
                      <Stack
                        direction="row"
                        spacing={1.25}
                        alignItems="flex-start"
                      >
                        <Chip
                          size="small"
                          label={entry.type}
                          color={
                            entry.type === "success"
                              ? "success"
                              : entry.type === "warning"
                              ? "warning"
                              : entry.type === "error"
                              ? "error"
                              : "primary"
                          }
                          sx={{
                            flexShrink: 0,
                            mt: "1px",
                            textTransform: "capitalize",
                          }}
                        />
                        <Typography
                          variant="body2"
                          sx={{ fontWeight: 500, flex: 1, minWidth: 0 }}
                        >
                          {entry.message}
                        </Typography>
                      </Stack>
                    }
                    secondary={format(new Date(entry.createdAt), "PPp")}
                    slotProps={{ secondary: { sx: { mt: 0.5 } } }}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setHistoryOpen(false)}
            sx={{ minHeight: 44 }}
          >
            Close
          </Button>
          <Button
            variant="contained"
            color="error"
            disabled={messageHistory.length === 0}
            sx={{ minHeight: 44 }}
            onClick={() => {
              const snapshot = [...messageHistory];
              clearMessageHistory();
              setMessageHistory([]);
              setHistoryOpen(false);
              showUndoToast("Notifications cleared", () => {
                restoreMessageHistory(snapshot);
              });
            }}
          >
            Clear
          </Button>
        </DialogActions>
      </Dialog>
    </AppBar>
  );
};

export default Navbar;
