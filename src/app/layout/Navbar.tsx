import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { GiSwan } from "react-icons/gi";
import {
  CloseRounded,
  NotificationsRounded,
  SearchRounded,
} from "@mui/icons-material";
import { toast } from "react-toastify";
import { useFilter } from "@/shared/hooks/useFilter";
import {
  clearMessageHistory,
  engagementUpdateEvent,
  getMessageHistory,
  restoreMessageHistory,
  type MessageHistoryEntry,
  unlockEasterEgg,
} from "@/shared/utils/engagementTracker";
import { showUndoToast } from "@/shared/utils/undoToast";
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
  "Cease interfering with the swan's territory! 🛑",
  "Quit disturbing the swan's serene environment! ❌",
  "Desist from agitating the swan! 🚫",
  "Halt provoking the swan's tranquility! 🛑",
  "Refrain from bothering the graceful swan! 🦢",
  "Stop irritating the elegant swan! 😡",
  "Cease disrupting the swan's peaceful demeanor! 🚫",
  "Quit bothering the majestic swan! 🛑",
  "Desist from disturbing the swan's graceful glide! ❌",
  "Halt interfering with the serene presence of the swan! 🦢",
];

const Navbar = () => {
  const { pathname } = useLocation();
  const isEditor = pathname.startsWith("/notes/note/");
  const hideFilter = pathname.startsWith("/tasks/stats") || isEditor;
  const searchLabel = pathname.startsWith("/tasks")
    ? "Search tasks"
    : "Search notes";
  const [clicksCounter, setClicksCounter] = useState(0);
  const [searchFocused, setSearchFocused] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [messageHistory, setMessageHistory] = useState<MessageHistoryEntry[]>(
    []
  );
  const holdTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(
    null
  );
  const { filter, setFilter } = useFilter();

  const getRandomIndex = () => {
    return sentences[Math.floor(Math.random() * sentences.length)];
  };

  const onClick = () => {
    setClicksCounter((prevCounter) =>
      prevCounter + 1 <= 3 ? prevCounter + 1 : 0
    );
    if (clicksCounter >= 3) {
      const message = getRandomIndex();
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
        const message = "You found the swan's secret long-press. 🦢";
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

  if (isEditor) return null;

  return (
    <AppBar position="sticky" color="default" elevation={0}>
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
            aria-label="DoNoud swan"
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
              backgroundColor: m3Tokens.primaryContainer,
              color: m3Tokens.onPrimaryContainer,
              transition:
                "transform 180ms cubic-bezier(0.2, 0, 0, 1), border-radius 180ms ease",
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
            <GiSwan aria-hidden />
          </ButtonBase>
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
