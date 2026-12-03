import { motion } from "framer-motion";
import DeleteButton from "@/shared/components/DeleteButton";
import { formatDate } from "@/shared/utils/dates";
import { Task } from "../models/TasksModel";
import { playStrikeSound } from "@/shared/utils/sounds";
import { useTasks } from "../hooks/useTasks";
import { useModal } from "../hooks/useModal";
import { Box, Checkbox, Chip, Stack, Tooltip, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { ChecklistRounded, NotesRounded } from "@mui/icons-material";
import { m3Motion, m3Tokens } from "@/app/theme/m3Expressive";

// Springs on opacity settle slowly; fade quickly and let the spring drive position only.
const itemTransition = { ...m3Motion.spatialSpring, opacity: { duration: 0.18, ease: "easeOut" } } as const;

const item = {
  hidden: { y: 14, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: itemTransition },
};

const ListItem: React.FC<{ task: Task }> = ({
  task = {
    id: "",
    task: "",
    done: false,
    date: new Date(),
    category: "",
  },
}) => {
  const { modalOpen, open, close } = useModal();
  const { markTaskFinished, deleteTask, setEditedTask } = useTasks();

  const handleEditTask = () => {
    setEditedTask(task);
    if (modalOpen) close();
    else open();
  };

  const subTasks = task.subTasks ?? [];
  const subTaskTotal = subTasks.length;
  const subTaskDone = subTasks.filter((sub) => sub.done).length;
  const hasDetails = Boolean(task.details && task.details.trim().length > 0);

  const formattedDate = formatDate(task.date);
  const taskAriaLabel = [
    `Edit "${task.task}"`,
    formattedDate,
    task.category ? `category ${task.category}` : null,
    subTaskTotal > 0
      ? `${subTaskDone} of ${subTaskTotal} subtasks done`
      : null,
    hasDetails ? "has details" : null,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <motion.li
      variants={item}
      exit={{ opacity: 0, scale: 0.96 }}
      layout
      transition={itemTransition}
      style={{ listStyle: "none" }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          px: { xs: 1.25, sm: 1.75 },
          py: 1.15,
          borderRadius: "18px",
          backgroundColor: task.done ? m3Tokens.surfaceContainer : m3Tokens.surfaceContainerHigh,
          transition:
            "background-color 180ms ease, transform 180ms cubic-bezier(0.2, 0, 0, 1), border-radius 180ms ease",
          "&:hover": {
            backgroundColor: m3Tokens.surfaceContainerHighest,
          },
          "&:active": {
            borderRadius: "14px",
          },
        }}
      >
        <Checkbox
          checked={task.done}
          onChange={() => {
            markTaskFinished(task.id);
            if (!task.done) playStrikeSound();
          }}
          slotProps={{ input: { "aria-label": `Mark "${task.task}" as ${task.done ? "not done" : "done"}` } }}
          sx={{ p: 1.25 }}
        />
        <Box
          sx={{
            display: "flex",
            flexGrow: 1,
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.25,
            minWidth: 0,
            cursor: "pointer",
          }}
          onClick={handleEditTask}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              handleEditTask();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label={taskAriaLabel}
        >
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography
              variant="body1"
              sx={{
                fontWeight: 600,
                color: task.done ? m3Tokens.onSurfaceVariant : m3Tokens.onSurface,
                textDecoration: task.done ? "line-through" : "none",
                textDecorationThickness: "2px",
                textDecorationColor: alpha(m3Tokens.primary, 0.8),
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
                wordBreak: "break-word",
              }}
            >
              {task.task}
            </Typography>
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
              sx={{ mt: 0.35 }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontWeight: 500, fontVariantNumeric: "tabular-nums" }}
              >
                {formatDate(task.date)}
              </Typography>
              {task.category && (
                <Chip
                  size="small"
                  label={task.category}
                  sx={{
                    display: { xs: "inline-flex", sm: "none" },
                    backgroundColor: m3Tokens.secondaryContainer,
                    color: m3Tokens.onSecondaryContainer,
                    fontSize: "0.7rem",
                    height: 22,
                    flexShrink: 0,
                  }}
                />
              )}
              {hasDetails && (
                <Tooltip title="Has details">
                  <NotesRounded
                    sx={{ fontSize: 14, color: m3Tokens.onSurfaceVariant, opacity: 0.8 }}
                  />
                </Tooltip>
              )}
              {subTaskTotal > 0 && (
                <Box
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.4,
                    px: 0.85,
                    py: 0.15,
                    borderRadius: 9999,
                    backgroundColor:
                      subTaskDone === subTaskTotal
                        ? m3Tokens.successContainer
                        : m3Tokens.surfaceContainerHighest,
                    color:
                      subTaskDone === subTaskTotal
                        ? m3Tokens.success
                        : m3Tokens.onSurfaceVariant,
                  }}
                >
                  <ChecklistRounded sx={{ fontSize: 13 }} />
                  <Typography
                    variant="caption"
                    sx={{
                      fontSize: "0.7rem",
                      fontWeight: 700,
                      lineHeight: 1.1,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {subTaskDone}/{subTaskTotal}
                  </Typography>
                </Box>
              )}
            </Stack>
          </Box>
          {task.category && (
            <Chip
              size="small"
              label={task.category}
              sx={{
                display: { xs: "none", sm: "inline-flex" },
                backgroundColor: m3Tokens.secondaryContainer,
                color: m3Tokens.onSecondaryContainer,
                fontSize: "0.72rem",
                height: 26,
                flexShrink: 0,
              }}
            />
          )}
        </Box>
        <Box sx={{ flexShrink: 0 }}>
          <DeleteButton label={`Delete "${task.task}"`} onClick={() => deleteTask(task.id)} />
        </Box>
      </Box>
    </motion.li>
  );
};

export default ListItem;
