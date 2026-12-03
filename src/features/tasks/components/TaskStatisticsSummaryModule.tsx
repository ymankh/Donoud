import { useMemo, useRef, useState } from "react";
import { format, startOfDay, subDays } from "date-fns";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Paper,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import { Task } from "../models/TasksModel";
import { m3Tokens } from "@/app/theme/m3Expressive";

interface Props {
  tasks: Task[];
}

const RING_SIZE = 104;
const RING_STROKE = 10;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const TaskStatisticsSummaryModule: React.FC<Props> = ({ tasks }) => {
  const todayMs = startOfDay(new Date()).getTime();

  const stats = useMemo(() => {
    const today = new Date(todayMs);
    const total = tasks.length;
    const completed = tasks.filter((task) => task.done).length;
    const pending = total - completed;
    // Unfinished tasks from earlier days (tasks have no due date, so this is not "overdue").
    const carriedOver = tasks.filter(
      (task) => !task.done && startOfDay(task.date).getTime() < todayMs
    ).length;
    const completionRate =
      total === 0 ? 0 : Math.round((completed / total) * 100);
    const avgPerDay7 =
      Math.round(
        (Array.from({ length: 7 }).reduce<number>((acc, _, index) => {
          const day = subDays(today, index).getTime();
          return (
            acc +
            tasks.filter((task) => startOfDay(task.date).getTime() === day)
              .length
          );
        }, 0) /
          7) *
          10
      ) / 10;

    return {
      total,
      completed,
      pending,
      carriedOver,
      completionRate,
      avgPerDay7,
    };
  }, [tasks, todayMs]);

  const categoryQualityChart = useMemo(() => {
    const byCategory = new Map<string, { total: number; done: number }>();
    tasks.forEach((task) => {
      const key = task.category || "Uncategorized";
      const existing = byCategory.get(key) || { total: 0, done: 0 };
      byCategory.set(key, {
        total: existing.total + 1,
        done: existing.done + (task.done ? 1 : 0),
      });
    });

    return Array.from(byCategory.entries())
      .map(([label, value]) => ({
        label,
        total: value.total,
        done: value.done,
        pending: value.total - value.done,
        completion:
          value.total === 0 ? 0 : Math.round((value.done / value.total) * 100),
      }))
      .sort((a, b) => b.total - a.total);
  }, [tasks]);

  const productivity14 = useMemo(() => {
    const today = new Date(todayMs);
    const last14 = Array.from({ length: 14 }).map((_, index) => {
      const day = subDays(today, 13 - index);
      const dayTasks = tasks.filter(
        (task) => startOfDay(task.date).getTime() === day.getTime()
      );
      const done = dayTasks.filter((task) => task.done).length;
      return {
        label: format(day, "d"),
        fullDate: format(day, "MMM d"),
        total: dayTasks.length,
        done,
      };
    });

    const maxScale = Math.max(
      ...last14.map((day) => Math.max(day.total, day.done)),
      1
    );
    const current7Done = last14
      .slice(7)
      .reduce((sum, day) => sum + day.done, 0);
    const previous7Done = last14
      .slice(0, 7)
      .reduce((sum, day) => sum + day.done, 0);
    // Only meaningful as a percentage when there is a previous week to compare against.
    const momentum =
      previous7Done === 0
        ? 0
        : Math.round(((current7Done - previous7Done) / previous7Done) * 100);

    return {
      days: last14.map((day) => ({
        ...day,
        totalHeight:
          day.total === 0
            ? 0
            : Math.max(Math.round((day.total / maxScale) * 100), 10),
        doneHeight:
          day.done === 0
            ? 0
            : Math.max(Math.round((day.done / maxScale) * 100), 10),
      })),
      momentum,
      current7Done,
      previous7Done,
    };
  }, [tasks, todayMs]);

  const hasRecentActivity = productivity14.days.some((day) => day.total > 0);
  const [showDailyTable, setShowDailyTable] = useState(false);
  const [focusedDayIndex, setFocusedDayIndex] = useState(
    productivity14.days.length - 1
  );
  const dayItemRefs = useRef<Array<HTMLDivElement | null>>([]);

  const focusDay = (nextIndex: number) => {
    const clamped = Math.max(
      0,
      Math.min(productivity14.days.length - 1, nextIndex)
    );
    setFocusedDayIndex(clamped);
    dayItemRefs.current[clamped]?.focus();
  };

  const ringOffset = RING_CIRCUMFERENCE * (1 - stats.completionRate / 100);

  return (
    <Card sx={{ mb: 2 }}>
      <CardContent sx={{ p: { xs: 2.25, md: 3.25 } }}>
        {/* Expressive Hero Banner with Circular Completion Ring */}
        <Box
          sx={{
            p: { xs: 2, sm: 2.5 },
            borderRadius: "24px",
            background: `linear-gradient(135deg, ${alpha(
              m3Tokens.primaryContainer,
              0.52
            )} 0%, ${m3Tokens.surfaceContainerHigh} 100%)`,
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            justifyContent: "space-between",
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={2.25} alignItems="center">
            <Box
              sx={{
                position: "relative",
                width: RING_SIZE,
                height: RING_SIZE,
                flexShrink: 0,
                display: "grid",
                placeItems: "center",
              }}
            >
              <svg
                width={RING_SIZE}
                height={RING_SIZE}
                viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
                style={{ transform: "rotate(-90deg)" }}
                aria-hidden="true"
              >
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  fill="none"
                  stroke={alpha(m3Tokens.onSurface, 0.12)}
                  strokeWidth={RING_STROKE}
                />
                <circle
                  cx={RING_SIZE / 2}
                  cy={RING_SIZE / 2}
                  r={RING_RADIUS}
                  fill="none"
                  stroke={
                    stats.completionRate === 100
                      ? m3Tokens.success
                      : m3Tokens.primary
                  }
                  strokeWidth={RING_STROKE}
                  strokeLinecap="round"
                  strokeDasharray={RING_CIRCUMFERENCE}
                  strokeDashoffset={ringOffset}
                  style={{
                    transition:
                      "stroke-dashoffset 480ms cubic-bezier(0.2, 0, 0, 1)",
                  }}
                />
              </svg>
              <Box sx={{ position: "absolute", textAlign: "center" }}>
                <Typography
                  variant="h5"
                  component="p"
                  sx={{
                    fontWeight: 800,
                    lineHeight: 1,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {stats.completionRate}%
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: "0.66rem", fontWeight: 700 }}
                >
                  done
                </Typography>
              </Box>
            </Box>

            <Box>
              <Typography
                variant="h4"
                component="h1"
                sx={{ mb: 0.4, fontSize: { xs: "1.75rem", sm: "2.125rem" } }}
              >
                Statistics
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                {stats.completed} of {stats.total} tasks completed
              </Typography>
            </Box>
          </Stack>

          {(productivity14.current7Done > 0 ||
            productivity14.previous7Done > 0) && (
            <Chip
              color={productivity14.momentum >= 0 ? "success" : "warning"}
              label={
                productivity14.previous7Done === 0
                  ? `${productivity14.current7Done} done this week`
                  : `${productivity14.momentum >= 0 ? "+" : ""}${
                      productivity14.momentum
                    }% vs last week`
              }
              sx={{
                fontVariantNumeric: "tabular-nums",
                alignSelf: { xs: "flex-start", sm: "center" },
              }}
            />
          )}
        </Box>

        {/* Tonal KPI Grid */}
        <Grid container spacing={1.25} sx={{ mt: 2 }}>
          {[
            {
              label: "Completed",
              value: stats.completed,
              accent: m3Tokens.success,
            },
            {
              label: "Pending",
              value: stats.pending,
              accent: m3Tokens.warning,
            },
            {
              label: "Carried over",
              value: stats.carriedOver,
              accent: m3Tokens.secondary,
            },
            {
              label: "Added / day (7d)",
              value: stats.avgPerDay7,
              accent: m3Tokens.primary,
            },
          ].map((item) => (
            <Grid size={{ xs: 6, sm: 3 }} key={item.label}>
              <Paper
                elevation={0}
                sx={{
                  p: 1.75,
                  borderRadius: "20px",
                  backgroundColor: m3Tokens.surfaceContainerHigh,
                }}
              >
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 600 }}
                >
                  {item.label}
                </Typography>
                <Typography
                  variant="h5"
                  component="p"
                  sx={{
                    mt: 0.4,
                    fontWeight: 800,
                    color: item.accent,
                    fontVariantNumeric: "tabular-nums",
                  }}
                >
                  {item.value}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>

        <Divider sx={{ my: 2.5 }} />

        {/* Categories: volume (bar length) and completion (filled part) in one view */}
        <Box>
          <Typography variant="subtitle2" component="h2" gutterBottom>
            Categories
          </Typography>
          {categoryQualityChart.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              Add tasks to see how each category is going.
            </Typography>
          ) : (
            <Stack spacing={1.5}>
              {categoryQualityChart.map((row) => (
                <Box key={row.label}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="baseline"
                  >
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {row.label}
                    </Typography>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        fontVariantNumeric: "tabular-nums",
                        fontWeight: 600,
                      }}
                    >
                      {row.done}/{row.total} done
                    </Typography>
                  </Stack>
                  <Box
                    role="img"
                    aria-label={`${row.label}: ${row.done} of ${row.total} done`}
                    sx={{
                      mt: 0.6,
                      height: 10,
                      // Equal-length tracks: the fill is the completion rate; counts are in the label.
                      width: "100%",
                      borderRadius: 9999,
                      backgroundColor: alpha(m3Tokens.primary, 0.22),
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        height: "100%",
                        width: `${row.completion}%`,
                        borderRadius: 9999,
                        backgroundColor:
                          row.completion === 100
                            ? m3Tokens.success
                            : m3Tokens.primary,
                        transition: "width 320ms cubic-bezier(0.2, 0, 0, 1)",
                      }}
                    />
                  </Box>
                </Box>
              ))}
            </Stack>
          )}
        </Box>

        <Divider sx={{ my: 2.5 }} />

        {/* 14-Day Productivity Trend (Single Tonal Chart Container) */}
        <Box sx={{ mt: 2.5 }}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            flexWrap="wrap"
            gap={1}
          >
            <Box>
              <Typography variant="subtitle2" component="h2">
                Last 14 days
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontVariantNumeric: "tabular-nums" }}
              >
                Done: {productivity14.current7Done} (last 7d) vs{" "}
                {productivity14.previous7Done} (prev 7d)
              </Typography>
            </Box>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Stack direction="row" spacing={0.6} alignItems="center">
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: 9999,
                    bgcolor: "info.main",
                    opacity: 0.65,
                  }}
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 600 }}
                >
                  Total
                </Typography>
              </Stack>
              <Stack direction="row" spacing={0.6} alignItems="center">
                <Box
                  sx={{
                    width: 8,
                    height: 8,
                    borderRadius: 9999,
                    bgcolor: "success.main",
                  }}
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontWeight: 600 }}
                >
                  Done
                </Typography>
              </Stack>
            </Stack>
          </Stack>

          <Box
            sx={{
              mt: 1.25,
              p: { xs: 1.5, sm: 2.25 },
              borderRadius: "22px",
              backgroundColor: m3Tokens.surfaceContainerHigh,
            }}
          >
            {!hasRecentActivity ? (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ py: 3, textAlign: "center" }}
              >
                No tasks in the last 14 days yet.
              </Typography>
            ) : (
              <Box
                role="list"
                aria-label="Tasks per day, last 14 days"
                sx={{
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  gap: { xs: 0.4, sm: 0.85 },
                }}
              >
                {productivity14.days.map((day, index) => (
                  <Tooltip
                    key={`${day.fullDate}-${index}`}
                    title={`${day.fullDate}: ${day.done}/${day.total} done`}
                    arrow
                  >
                    <Box
                      ref={(el: HTMLDivElement | null) => {
                        dayItemRefs.current[index] = el;
                      }}
                      role="listitem"
                      tabIndex={index === focusedDayIndex ? 0 : -1}
                      onFocus={() => setFocusedDayIndex(index)}
                      onKeyDown={(event) => {
                        if (event.key === "ArrowLeft") {
                          event.preventDefault();
                          focusDay(index - 1);
                        } else if (event.key === "ArrowRight") {
                          event.preventDefault();
                          focusDay(index + 1);
                        } else if (event.key === "Home") {
                          event.preventDefault();
                          focusDay(0);
                        } else if (event.key === "End") {
                          event.preventDefault();
                          focusDay(productivity14.days.length - 1);
                        }
                      }}
                      aria-label={`${day.fullDate}: ${day.done} of ${day.total} done`}
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        borderRadius: "10px",
                        "&:focus-visible": {
                          outline: `2px solid ${m3Tokens.primary}`,
                          outlineOffset: 2,
                        },
                      }}
                    >
                      <Box
                        sx={{
                          height: 88,
                          width: "100%",
                          display: "flex",
                          alignItems: "flex-end",
                          justifyContent: "center",
                          gap: "2px",
                          pb: 0.75,
                        }}
                      >
                        <Box
                          aria-hidden
                          sx={{
                            width: { xs: 5, sm: 7 },
                            height: `${day.totalHeight}%`,
                            minHeight: day.total > 0 ? 6 : 3,
                            bgcolor:
                              day.total > 0
                                ? alpha("#A9D4FF", 0.55)
                                : m3Tokens.surfaceContainerHighest,
                            borderRadius: 9999,
                          }}
                        />
                        <Box
                          aria-hidden
                          sx={{
                            width: { xs: 5, sm: 7 },
                            height: `${day.doneHeight}%`,
                            minHeight: day.done > 0 ? 6 : 3,
                            bgcolor:
                              day.done > 0
                                ? m3Tokens.success
                                : m3Tokens.surfaceContainerHighest,
                            borderRadius: 9999,
                          }}
                        />
                      </Box>
                      <Typography
                        aria-hidden
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          fontSize: { xs: "0.62rem", sm: "0.72rem" },
                          fontWeight: 600,
                          lineHeight: 1.1,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {day.label}
                      </Typography>
                    </Box>
                  </Tooltip>
                ))}
              </Box>
            )}
          </Box>

          {hasRecentActivity && (
            <>
              <Button
                size="small"
                onClick={() => setShowDailyTable((prev) => !prev)}
                aria-expanded={showDailyTable}
                aria-controls="daily-counts-table"
                sx={{ mt: 1, minHeight: 44, borderRadius: 9999 }}
              >
                {showDailyTable ? "Hide daily counts" : "View daily counts"}
              </Button>
              {showDailyTable && (
                <Box
                  id="daily-counts-table"
                  component="table"
                  sx={{
                    mt: 1,
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "0.85rem",
                    fontVariantNumeric: "tabular-nums",
                    "& th, & td": {
                      textAlign: "left",
                      py: 0.75,
                      px: 1,
                      borderBottom: `1px solid ${alpha(
                        m3Tokens.onSurface,
                        0.08
                      )}`,
                    },
                    "& th": {
                      color: m3Tokens.onSurfaceVariant,
                      fontWeight: 700,
                    },
                  }}
                >
                  <caption
                    style={{
                      position: "absolute",
                      width: 1,
                      height: 1,
                      overflow: "hidden",
                      clip: "rect(0 0 0 0)",
                    }}
                  >
                    Tasks per day over the last 14 days
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col">Total</th>
                      <th scope="col">Done</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...productivity14.days].reverse().map((day) => (
                      <tr key={day.fullDate}>
                        <td>{day.fullDate}</td>
                        <td>{day.total}</td>
                        <td>{day.done}</td>
                      </tr>
                    ))}
                  </tbody>
                </Box>
              )}
            </>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default TaskStatisticsSummaryModule;
