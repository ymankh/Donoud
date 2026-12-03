import { useEffect, useRef, useState } from "react";
import SelectCategory from "./SelectCategory";
import { TaskCategory } from "../models/TasksModel";
import { useTasks } from "../hooks/useTasks";
import { useModal } from "../hooks/useModal";
import {
  Box,
  TextField,
  Button,
  Typography,
  Stack,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Checkbox,
  IconButton,
} from "@mui/material";
import { DeleteOutlineRounded } from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import { v4 as uuidv4 } from "uuid";
import { toast } from "react-toastify";
import { m3Tokens } from "@/app/theme/m3Expressive";
import { unlockEasterEgg } from "@/shared/utils/engagementTracker";

const EditTaskModal = () => {
  const { modalOpen, close } = useModal();
  const { saveEditedTask, editedTask, setEditedTask } = useTasks();
  const [newSubTask, setNewSubTask] = useState("");
  const titleInputRef = useRef<HTMLInputElement>(null);
  const titleIsValid = !editedTask || Boolean(editedTask.task.trim());

  useEffect(() => {
    if (!modalOpen) return;
    const frame = requestAnimationFrame(() => {
      titleInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [modalOpen]);
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!titleIsValid) return;
    saveEditedTask();
    close();
  };

  // Close when the tasks page unmounts (e.g. navigating to Notes) so it never lingers.
  useEffect(() => () => close(), [close]);

  const addSubTask = () => {
    const title = newSubTask.trim();
    if (!title || !editedTask) return;
    const nextSubTasks = [
      ...(editedTask.subTasks ?? []),
      { id: uuidv4(), title, done: false },
    ];
    setEditedTask({ ...editedTask, subTasks: nextSubTasks });
    setNewSubTask("");
    if (
      nextSubTasks.length >= 10 &&
      unlockEasterEgg("matryoshka", "tasks:subtasks")
    ) {
      toast.info("That's not a task, that's a saga. 🪆");
    }
  };

  const toggleSubTask = (subTaskId: string) => {
    if (!editedTask) return;
    const nextSubTasks = (editedTask.subTasks ?? []).map((subTask) =>
      subTask.id === subTaskId ? { ...subTask, done: !subTask.done } : subTask
    );
    setEditedTask({ ...editedTask, subTasks: nextSubTasks });
    if (
      nextSubTasks.length >= 3 &&
      nextSubTasks.every((subTask) => subTask.done) &&
      unlockEasterEgg("last-duck-in-line", "tasks:subtasks")
    ) {
      toast.success("All your ducks are in a row. The swan counted. 🦆");
    }
  };

  const removeSubTask = (subTaskId: string) => {
    if (!editedTask) return;
    const nextSubTasks = (editedTask.subTasks ?? []).filter(
      (subTask) => subTask.id !== subTaskId
    );
    setEditedTask({ ...editedTask, subTasks: nextSubTasks });
  };

  return (
    <Dialog
      open={modalOpen}
      onClose={close}
      fullWidth
      maxWidth="md"
      aria-labelledby="edit-task-title"
    >
      {/* Flex column so DialogContent scrolls and the actions stay visible. */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          overflow: "hidden",
        }}
      >
        <DialogTitle id="edit-task-title">Edit task</DialogTitle>
        <DialogContent
          sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 1 }}
        >
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
            <Typography
              component="label"
              htmlFor="taskContent"
              variant="subtitle2"
              color="text.secondary"
              sx={{ width: "100%" }}
            >
              The task
            </Typography>
            <Box sx={{ flex: "1 1 320px" }}>
              <TextField
                fullWidth
                autoFocus
                inputRef={titleInputRef}
                size="small"
                id="taskContent"
                placeholder="e.g., Water the plants..."
                required
                error={!titleIsValid}
                helperText={titleIsValid ? undefined : "A task needs a title"}
                value={editedTask?.task ?? ""}
                onChange={(e) => {
                  if (!editedTask) return;
                  setEditedTask({ ...editedTask, task: e.target.value });
                }}
                sx={{ "& .MuiInputBase-root": { minHeight: 44 } }}
              />
            </Box>
            <Box
              sx={{
                flex: "1 1 180px",
                "& .MuiInputBase-root": { minHeight: 44 },
              }}
            >
              <SelectCategory
                id="edit-task-category"
                selectedTaskCategory={editedTask?.category ?? ""}
                handelSelect={(value: TaskCategory) => {
                  if (!editedTask) return;
                  setEditedTask({ ...editedTask, category: value });
                }}
              />
            </Box>
          </Box>

          <Box>
            <Typography
              component="label"
              htmlFor="taskDetails"
              variant="subtitle2"
              color="text.secondary"
              sx={{ display: "block", mb: 1 }}
            >
              Details
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              id="taskDetails"
              placeholder="Add notes, links, or context..."
              value={editedTask?.details ?? ""}
              onChange={(e) => {
                if (!editedTask) return;
                setEditedTask({ ...editedTask, details: e.target.value });
              }}
            />
          </Box>

          <Box>
            <Typography
              component="label"
              htmlFor="newSubTask"
              variant="subtitle2"
              color="text.secondary"
              sx={{ display: "block", mb: 1 }}
            >
              Sub tasks
            </Typography>
            <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
              <TextField
                fullWidth
                size="small"
                id="newSubTask"
                placeholder="Add sub task..."
                value={newSubTask}
                onChange={(e) => setNewSubTask(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addSubTask();
                  }
                }}
                sx={{ "& .MuiInputBase-root": { minHeight: 44 } }}
              />
              <Button
                type="button"
                variant="outlined"
                onClick={addSubTask}
                disabled={!newSubTask.trim()}
                sx={{ minHeight: 44 }}
              >
                Add
              </Button>
            </Stack>
            <Stack spacing={0.85} sx={{ mt: 1.25 }}>
              {(editedTask?.subTasks ?? []).map((subTask) => (
                <Box
                  key={subTask.id}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderRadius: "14px",
                    backgroundColor: m3Tokens.surfaceContainer,
                    px: 1.25,
                    py: 0.45,
                  }}
                >
                  <Box
                    sx={{ display: "flex", alignItems: "center", minWidth: 0 }}
                  >
                    <Checkbox
                      checked={subTask.done}
                      onChange={() => toggleSubTask(subTask.id)}
                      slotProps={{
                        input: {
                          "aria-label": `Mark "${subTask.title}" as ${
                            subTask.done ? "not done" : "done"
                          }`,
                        },
                      }}
                    />
                    <Typography
                      variant="body2"
                      sx={{
                        textDecoration: subTask.done ? "line-through" : "none",
                        opacity: subTask.done ? 0.7 : 1,
                        whiteSpace: "normal",
                        wordBreak: "break-word",
                      }}
                    >
                      {subTask.title}
                    </Typography>
                  </Box>
                  <IconButton
                    aria-label={`Remove sub task "${subTask.title}"`}
                    onClick={() => removeSubTask(subTask.id)}
                    sx={{
                      width: 44,
                      height: 44,
                      flexShrink: 0,
                      color: m3Tokens.onSurfaceVariant,
                      "&:hover": {
                        color: m3Tokens.error,
                        backgroundColor: alpha(m3Tokens.error, 0.14),
                      },
                    }}
                  >
                    <DeleteOutlineRounded fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Stack>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, pt: 1 }}>
          <Stack
            direction={{ xs: "column-reverse", sm: "row" }}
            spacing={1.25}
            sx={{ width: "100%" }}
          >
            <Button
              onClick={close}
              variant="outlined"
              sx={{ flex: 1, minHeight: 44 }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={!titleIsValid}
              sx={{ flex: 2, minHeight: 44 }}
            >
              Save
            </Button>
          </Stack>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default EditTaskModal;
