import ListItem from "./ListItem";
import AddTaskForm from "./AddTaskForm";
import NoListImage from "@/shared/components/NoListImage";
import { motion, useReducedMotion } from "framer-motion";
import { format } from "date-fns";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";
import { taskCategories, Task } from "../models/TasksModel";
import {
  Container,
  Typography,
  Box,
  Button,
  ButtonBase,
  LinearProgress,
  Stack,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { SearchOffRounded } from "@mui/icons-material";
import { useFilter } from "@/shared/hooks/useFilter";
import { unlockAchievement } from "@/shared/utils/engagementTracker";
import { m3Motion, m3Tokens, slideOnly } from "@/app/theme/m3Expressive";

const STREAK_COUNT_KEY = "easter-completion-streak-count";
const STREAK_LAST_DAY_KEY = "easter-completion-streak-last-day";
const STREAK_CELEBRATED_DAY_KEY = "easter-completion-streak-celebrated-day";

type TaskFilterMode = "all" | "active" | "done";

// Function to Get a Random Congrats Message
function congratsTasksFinished(): string {
  const sentences = [
    "Congratulations on completing all your tasks for today! 🎉",
    "Well done on checking off everything on your to-do list today! 🌟",
    "Hats off to you for finishing all your tasks today! 👒",
    "Congratulations on a productive day! All tasks completed! 🚀",
    "You did it! All tasks for today are done! Congratulations! 🥳",
    "Way to go! You've conquered all your tasks for today! 🏆",
    "Congratulations on accomplishing everything you set out to do today! 🎉",
    "Fantastic job! You've successfully completed all your tasks for today! 🌟",
    "Mission accomplished! You've finished all your tasks for today! 🎯",
    "You've nailed it! All tasks completed! Congratulations! 💼",
  ];
  return sentences[Math.floor(Math.random() * sentences.length)];
}

const toDayDate = (day: string): Date => new Date(`${day}T00:00:00`);
const isYesterday = (lastDay: string, currentDay: string): boolean => {
  const msPerDay = 24 * 60 * 60 * 1000;
  const diff = toDayDate(currentDay).getTime() - toDayDate(lastDay).getTime();
  return diff === msPerDay;
};
const dayDiff = (lastDay: string, currentDay: string): number => {
  const msPerDay = 24 * 60 * 60 * 1000;
  const diff = toDayDate(currentDay).getTime() - toDayDate(lastDay).getTime();
  return Math.round(diff / msPerDay);
};
const hasAllCategoriesCompleted = (tasks: Task[]): boolean => {
  const usedCategories = new Set(
    tasks.map((task) => task.category).filter(Boolean)
  );
  return taskCategories.every((category) => usedCategories.has(category));
};

// Motion Variants
const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.02,
      staggerChildren: 0.03,
    },
  },
};

const TaskList: React.FC<{
  tasks: Task[];
}> = ({ tasks = [] }) => {
  const { width, height } = useWindowSize();
  const [celebrating, setCelebrating] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [allTasksDone, setAllTasksDone] = useState(false);
  const [filterMode, setFilterMode] = useState<TaskFilterMode>("all");
  const prefersReducedMotion = useReducedMotion();
  const { filter, setFilter } = useFilter();
  const isSearching = filter.trim().length > 0;

  // Copy array before sorting so props are never mutated
  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => Number(a.done) - Number(b.done)),
    [tasks]
  );

  const visibleTasks = useMemo(() => {
    if (filterMode === "active") return sortedTasks.filter((t) => !t.done);
    if (filterMode === "done") return sortedTasks.filter((t) => t.done);
    return sortedTasks;
  }, [sortedTasks, filterMode]);

  useEffect(() => {
    if (!isMounted) {
      setIsMounted(true);
      if (tasks.length > 0) setAllTasksDone(!tasks.some((task) => !task.done));
      return;
    }

    if (
      tasks.length > 0 &&
      tasks.every((task) => task.done) &&
      !celebrating &&
      !allTasksDone
    ) {
      const completionMessage = congratsTasksFinished();
      toast.success(completionMessage);
      unlockAchievement("daily-completion", "tasks:all-done");
      const now = new Date();
      const dayKey = format(now, "yyyy-MM-dd");

      const speedrunKey = `easter-speedrun-${dayKey}`;
      if (now.getHours() < 12 && !sessionStorage.getItem(speedrunKey)) {
        const speedrunMessage =
          "Speedrun achieved: all tasks done before noon. ⚡";
        toast.success(speedrunMessage);
        unlockAchievement("speedrun", "tasks:speedrun");
        sessionStorage.setItem(speedrunKey, "true");
      }

      if (
        now.getHours() < 9 &&
        unlockAchievement("early-bird", "tasks:early-bird")
      ) {
        toast.success("Early bird unlocked: all tasks done before 9 AM. 🌅");
      }

      if (
        now.getHours() >= 22 &&
        unlockAchievement("night-closer", "tasks:night-closer")
      ) {
        toast.success("Night closer unlocked: late grind complete. 🌙");
      }

      if (
        hasAllCategoriesCompleted(tasks) &&
        unlockAchievement("category-master", "tasks:category-master")
      ) {
        toast.success(
          "Category master unlocked: every category completed today. 🧠"
        );
      }

      const lastStreakDay = localStorage.getItem(STREAK_LAST_DAY_KEY);
      if (
        lastStreakDay &&
        dayDiff(lastStreakDay, dayKey) >= 3 &&
        unlockAchievement("comeback-kid", "tasks:comeback-kid")
      ) {
        toast.success("Comeback kid unlocked: strong return after a break. 💪");
      }

      if (lastStreakDay !== dayKey) {
        const prevStreak = Number(
          localStorage.getItem(STREAK_COUNT_KEY) || "0"
        );
        const nextStreak =
          lastStreakDay && isYesterday(lastStreakDay, dayKey)
            ? prevStreak + 1
            : 1;

        localStorage.setItem(STREAK_COUNT_KEY, String(nextStreak));
        localStorage.setItem(STREAK_LAST_DAY_KEY, dayKey);

        if (
          nextStreak >= 3 &&
          unlockAchievement("triple-finish", "tasks:streak")
        ) {
          toast.success("Triple finish unlocked: 3-day completion streak. 🥉");
        }

        if (
          nextStreak >= 7 &&
          localStorage.getItem(STREAK_CELEBRATED_DAY_KEY) !== dayKey
        ) {
          const streakMessage = "Perfect streak: 7 days in a row. 🔥";
          toast.success(streakMessage);
          unlockAchievement("streak-7", "tasks:streak");
          localStorage.setItem(STREAK_CELEBRATED_DAY_KEY, dayKey);
        }

        if (
          nextStreak >= 30 &&
          unlockAchievement("streak-30", "tasks:streak")
        ) {
          toast.success(
            "Unstoppable month unlocked: 30-day streak achieved. 🗓️"
          );
        }
      }

      setCelebrating(true);
      setAllTasksDone(true);
      setTimeout(() => {
        setCelebrating(false);
      }, 10 * 1000);
    }
  }, [tasks, celebrating, allTasksDone, isMounted]);

  const completedCount = tasks.filter((t) => t.done).length;
  const activeCount = tasks.length - completedCount;
  const completionPercent =
    tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  return (
    <Box component="section" sx={{ pb: 1 }}>
      {celebrating && !prefersReducedMotion && (
        <Confetti
          numberOfPieces={800}
          recycle={false}
          run={celebrating}
          width={width}
          height={height}
        />
      )}
      <Container
        maxWidth="md"
        sx={{ pt: { xs: 2.5, md: 3.5 }, pb: 1.5, height: "100%" }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
          }}
        >
          <Box sx={{ width: "100%" }}>
            <Box>
              <Box>
                <Box sx={{ mb: 2, px: 0.5 }}>
                  <Typography variant="h4" component="h1">
                    Today&rsquo;s Tasks
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.4, fontWeight: 500 }}
                  >
                    {format(new Date(), "EEEE, d MMMM")}
                  </Typography>
                </Box>

                {tasks.length > 0 && (
                  <Stack
                    direction="row"
                    alignItems="center"
                    spacing={1.5}
                    sx={{ mb: 2.5, px: 0.5 }}
                  >
                    <LinearProgress
                      variant="determinate"
                      value={completionPercent}
                      color={completionPercent === 100 ? "success" : "primary"}
                      aria-label="Today's progress"
                      sx={{ height: 10, flex: 1 }}
                    />
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 800,
                        color:
                          completionPercent === 100
                            ? m3Tokens.success
                            : m3Tokens.onSurfaceVariant,
                        fontVariantNumeric: "tabular-nums",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {completedCount} of {tasks.length} done
                    </Typography>
                  </Stack>
                )}

                <AddTaskForm />

                {tasks.length > 0 && (
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 1,
                      mt: 2.25,
                      mb: 1.75,
                    }}
                  >
                    <Box
                      role="group"
                      aria-label="Filter today's tasks"
                      sx={{
                        display: "inline-flex",
                        p: 0.4,
                        borderRadius: 9999,
                        backgroundColor: m3Tokens.surfaceContainerHigh,
                        gap: 0.35,
                      }}
                    >
                      {(
                        [
                          { id: "all", label: `All (${tasks.length})` },
                          { id: "active", label: `Active (${activeCount})` },
                          { id: "done", label: `Done (${completedCount})` },
                        ] as const
                      ).map((tab) => {
                        const isSelected = filterMode === tab.id;
                        return (
                          <ButtonBase
                            key={tab.id}
                            onClick={() => setFilterMode(tab.id)}
                            aria-pressed={isSelected}
                            sx={{
                              position: "relative",
                              overflow: "hidden",
                              px: 1.75,
                              minHeight: 44,
                              borderRadius: 9999,
                              fontSize: "0.78rem",
                              fontWeight: 700,
                              fontVariantNumeric: "tabular-nums",
                              backgroundColor: "transparent",
                              color: isSelected
                                ? m3Tokens.onPrimaryContainer
                                : m3Tokens.onSurfaceVariant,
                              transition:
                                "background-color 160ms ease, color 160ms ease",
                              "&:hover": {
                                backgroundColor: isSelected
                                  ? "transparent"
                                  : alpha(m3Tokens.onSurface, 0.06),
                              },
                            }}
                          >
                            {isSelected && (
                              <motion.span
                                layoutId="task-filter-indicator"
                                {...slideOnly}
                                transition={m3Motion.expressiveSpring}
                                style={{
                                  position: "absolute",
                                  inset: 0,
                                  borderRadius: 9999,
                                  backgroundColor: m3Tokens.primaryContainer,
                                  zIndex: 0,
                                }}
                              />
                            )}
                            <Box
                              component="span"
                              sx={{ position: "relative", zIndex: 1 }}
                            >
                              {tab.label}
                            </Box>
                          </ButtonBase>
                        );
                      })}
                    </Box>
                  </Box>
                )}

                {tasks.length === 0 && <Box sx={{ mb: 2.25 }} />}

                {/* Empty states live outside the list so <ul> only ever contains <li>. */}
                {tasks.length === 0 ? (
                  isSearching ? (
                    <Stack
                      role="status"
                      alignItems="center"
                      spacing={1.5}
                      sx={{ py: 6, textAlign: "center" }}
                    >
                      <SearchOffRounded
                        sx={{ fontSize: 44, color: m3Tokens.onSurfaceVariant }}
                      />
                      <Typography
                        component="h2"
                        sx={{ fontWeight: 800, fontSize: "1.1rem" }}
                      >
                        No tasks match “{filter.trim()}”
                      </Typography>
                      <Button
                        variant="outlined"
                        onClick={() => setFilter("")}
                        sx={{ minHeight: 44, borderRadius: 9999 }}
                      >
                        Clear search
                      </Button>
                    </Stack>
                  ) : (
                    <NoListImage />
                  )
                ) : visibleTasks.length === 0 ? (
                  <Box
                    role="status"
                    sx={{
                      textAlign: "center",
                      py: 3.5,
                      px: 2,
                      borderRadius: "20px",
                      backgroundColor: m3Tokens.surfaceContainer,
                    }}
                  >
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontWeight: 600 }}
                    >
                      {filterMode === "active"
                        ? "All tasks are completed!"
                        : "No completed tasks yet."}
                    </Typography>
                  </Box>
                ) : (
                  <motion.ul
                    variants={container}
                    initial="hidden"
                    animate="visible"
                    style={{
                      listStyle: "none",
                      padding: 0,
                      margin: 0,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                    }}
                  >
                    {visibleTasks.map((task) => (
                      <ListItem key={task.id} task={task} />
                    ))}
                  </motion.ul>
                )}
              </Box>
            </Box>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default TaskList;
