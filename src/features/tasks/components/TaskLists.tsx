import OldTaskList from "./OldTaskList";
import TaskList from "./TaskList";
import { Container, Box, Chip, Stack, Typography } from "@mui/material";
import { Task } from "../models/TasksModel";
import { useTasks } from "../hooks/useTasks";
import { useFilter } from "@/shared/hooks/useFilter";
import { m3Layout, m3Tokens } from "@/app/theme/m3Expressive";

const TaskLists = () => {
  const { filter } = useFilter();
  const { tasks: allTasks } = useTasks();
  const today = new Date().toDateString();
  const tasks: Task[] = [];
  // Group tasks by date
  const oldTasks = allTasks.reduce(
    (acc: { [key: string]: Task[] }, task: Task) => {
      if (isTaskFiltered(task, filter)) return acc;

      // Get the date string
      const dateKey = task.date.toDateString();

      if (dateKey === today) {
        tasks.push(task);
        return acc;
      }
      if (!acc[dateKey]) {
        acc[dateKey] = [task];
        return acc;
      }
      acc[dateKey].push(task);

      return acc;
    },
    {}
  );

  const sortedOldEntries = Object.entries(oldTasks).sort(
    (a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime()
  );

  return (
    <>
      <TaskList tasks={tasks} />

      <Container maxWidth="md" sx={{ pt: 2, height: "100%", pb: m3Layout.pageBottomPadding }}>
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
          }}
        >
          <Box sx={{ width: "100%" }}>
            {sortedOldEntries.length > 0 && (
              <Stack
                direction="row"
                alignItems="center"
                spacing={1.25}
                sx={{ mb: 1.75, px: 0.75 }}
              >
                <Typography
                  variant="subtitle1"
                  component="h2"
                  sx={{ fontWeight: 800, color: m3Tokens.onSurface }}
                >
                  Previous Days
                </Typography>
                <Chip
                  size="small"
                  label={`${sortedOldEntries.length} ${sortedOldEntries.length === 1 ? "day" : "days"}`}
                  sx={{
                    height: 24,
                    fontSize: "0.72rem",
                    backgroundColor: m3Tokens.surfaceContainerHigh,
                    color: m3Tokens.onSurfaceVariant,
                    fontVariantNumeric: "tabular-nums",
                  }}
                />
              </Stack>
            )}
            {sortedOldEntries.map(([key, dayTasks]) => (
              <OldTaskList key={key} tasks={dayTasks} eventKey={key} />
            ))}
          </Box>
        </Box>
      </Container>
    </>
  );
};

export default TaskLists;

function isTaskFiltered(task: Task, filter: string) {
  filter = filter.toLocaleLowerCase();
  return !(
    task.task.toLocaleLowerCase().includes(filter) ||
    task.details?.toLocaleLowerCase().includes(filter) ||
    task.category?.toLocaleLowerCase().includes(filter)
  );
}
