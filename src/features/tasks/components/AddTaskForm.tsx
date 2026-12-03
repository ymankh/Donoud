import { ChangeEvent, FormEvent, useState } from "react";
import { Bounce, toast } from "react-toastify";
import { TaskCategory, taskCategories } from "../models/TasksModel";
import {
  getBestTaskMatch,
  getSentenceForTask,
} from "../utils/sentencesGenerator";
import { useTasks } from "../hooks/useTasks";
import { Box, Chip, IconButton, InputBase, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { AddRounded, CheckRounded } from "@mui/icons-material";
import { unlockEasterEgg } from "@/shared/utils/engagementTracker";
import { m3Tokens } from "@/app/theme/m3Expressive";

const EMOJI_COMBO_KEY = "easter-emoji-combo-count";
const LEGEND_UNLOCK_KEY = "easter-100th-task-unlocked";
const MAGIC_WORDS = ["moonlight", "stardust", "ضوء القمر", "نجمتي"] as const;
const FRIDAY_PRAYER_KEY = "easter-friday-prayer-toast";
const FRIDAY_PRAYER_WORDS = [
  "pray",
  "prayer",
  "صلاة",
  "دعاء",
  "quran",
  "قرآن",
] as const;
const LUCKY_SEVEN_MINUTES = new Set([7, 17, 27, 37, 47, 57]);
const AUTHOR_EASTER_EGGS = [
  {
    id: "tolkien",
    triggers: ["tolkien", "j.r.r. tolkien", "hobbit", "middle earth"],
    message:
      "You invoked Tolkien mode. One task may seem small, but even the smallest step can shift the map of your entire day. Keep walking your road with courage and consistency. 📜🧭",
  },
  {
    id: "dostoevsky",
    triggers: ["dostoevsky", "crime and punishment", "karamazov"],
    message:
      "Dostoevsky easter egg unlocked. Deep work begins when you face the hard task instead of escaping it; finish this one honestly, and the next decision becomes lighter. 🕯️📘",
  },
  {
    id: "orwell",
    triggers: ["orwell", "1984", "animal farm", "george orwell"],
    message:
      "Orwell signal detected. Clear words create clear thought, so write your next task in plain language and execute it exactly. Precision is power. 📝⚙️",
  },
  {
    id: "agatha",
    triggers: ["agatha", "agatha christie", "poirot", "marple"],
    message:
      "Agatha Christie mystery unlocked. Treat your backlog like clues: sort by evidence, remove noise, and solve one item at a time until the story closes cleanly. 🔍🗂️",
  },
  {
    id: "mahfouz",
    triggers: ["mahfouz", "naguib mahfouz", "محفوظ", "نجيب محفوظ"],
    message:
      "Naguib Mahfouz easter egg found. Great days are built in ordinary streets and small routines, so honor this simple task and let it become part of a bigger life story. 🌇📚",
  },
] as const;
const emojiStartRegex = /^\s*(?:[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}])/u;
const hasLettersRegex = /\p{L}/u;
const nonAlphaNumericRegex = /[^\p{L}\p{N}]/gu;

const MIN_TASK_LENGTH = 5;

const AddTaskForm = () => {
  const [task, setTask] = useState("");
  const [selectedTaskCategory, setSelectedTaskCategory] =
    useState<TaskCategory>("" as TaskCategory);
  const { addTask, tasks } = useTasks();

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setTask(e.target.value);
  };

  const trimmed = task.trim();
  const canSubmit = trimmed.length >= MIN_TASK_LENGTH;
  // Inline hint instead of an error toast; only once the user has started typing.
  const showLengthHint = trimmed.length > 0 && !canSubmit;

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Enter bypasses the disabled button, so validate here too.
    if (!canSubmit) return;

    const showToast = (sentence: string) => {
      toast.success(sentence, {
        transition: Bounce,
      });
    };

    const handleTask = (task: string) => {
      const taskName = getBestTaskMatch(task);
      if (taskName) {
        showToast(getSentenceForTask(taskName));
      }
    };

    const handleEasterEggs = (taskText: string, totalTasksAfterAdd: number) => {
      if (
        totalTasksAfterAdd === 100 &&
        !localStorage.getItem(LEGEND_UNLOCK_KEY)
      ) {
        toast.success("Legend mode unlocked: 100 tasks reached. 🏆");
        localStorage.setItem(LEGEND_UNLOCK_KEY, "true");
      }

      if (emojiStartRegex.test(taskText)) {
        const nextCombo =
          Number(sessionStorage.getItem(EMOJI_COMBO_KEY) || "0") + 1;
        if (nextCombo >= 3) {
          toast.success("Emoji combo unlocked. Pure vibes. ✨");
          sessionStorage.removeItem(EMOJI_COMBO_KEY);
        } else {
          sessionStorage.setItem(EMOJI_COMBO_KEY, String(nextCombo));
        }
      } else {
        sessionStorage.removeItem(EMOJI_COMBO_KEY);
      }

      const lowered = taskText.toLocaleLowerCase();
      const trimmedTask = taskText.trim();
      const foundMagicWord = MAGIC_WORDS.find((word) =>
        lowered.includes(word.toLocaleLowerCase())
      );
      if (foundMagicWord) {
        const magicKey = `easter-magic-word-${foundMagicWord.toLocaleLowerCase()}`;
        if (!sessionStorage.getItem(magicKey)) {
          toast.info("Secret keyword found. The stars noticed. ✨");
          sessionStorage.setItem(magicKey, "true");
        }
      }

      const now = new Date();
      const normalized = lowered.replace(nonAlphaNumericRegex, "");
      const reversed = normalized.split("").reverse().join("");

      if (
        normalized.length > 1 &&
        normalized === reversed &&
        unlockEasterEgg("palindrome-task", "tasks:add-palindrome")
      ) {
        toast.info("Palindrome detected. Mirror words unlocked. 🪞");
      }

      if (
        trimmedTask.length > 0 &&
        hasLettersRegex.test(trimmedTask) &&
        trimmedTask === trimmedTask.toLocaleUpperCase() &&
        unlockEasterEgg("caps-lock-prophecy", "tasks:add-caps")
      ) {
        toast.info("Caps lock prophecy unlocked. 📣");
      }

      if (
        trimmedTask.length === 5 &&
        unlockEasterEgg("tiny-task", "tasks:add-tiny")
      ) {
        toast.success("Tiny task unlocked: exactly five characters. 🤏");
      }

      const minutes = now.getMinutes();
      if (
        now.getHours() === 5 &&
        minutes <= 15 &&
        unlockEasterEgg("sunrise-entry", "tasks:add-sunrise")
      ) {
        toast.info("Sunrise entry unlocked. ☀️");
      }

      if (
        now.getHours() === 0 &&
        minutes <= 10 &&
        unlockEasterEgg("moonwalker-entry", "tasks:add-moonwalker")
      ) {
        toast.info("Moonwalker entry unlocked. 🌙");
      }

      if (
        LUCKY_SEVEN_MINUTES.has(minutes) &&
        unlockEasterEgg("lucky-seven", "tasks:add-lucky-seven")
      ) {
        toast.info("Lucky seven unlocked. 🎰");
      }

      const isFriday = now.getDay() === 5;
      if (isFriday) {
        const hasPrayerWord = FRIDAY_PRAYER_WORDS.some((word) =>
          lowered.includes(word.toLocaleLowerCase())
        );
        const fridayKey = `${FRIDAY_PRAYER_KEY}-${now.getFullYear()}-${
          now.getMonth() + 1
        }-${now.getDate()}`;
        if (hasPrayerWord && !sessionStorage.getItem(fridayKey)) {
          toast.success("Jumu'ah special unlocked. ✨");
          sessionStorage.setItem(fridayKey, "true");
        }
      }

      const foundAuthor = AUTHOR_EASTER_EGGS.find((author) =>
        author.triggers.some((trigger) =>
          lowered.includes(trigger.toLocaleLowerCase())
        )
      );
      if (foundAuthor) {
        toast.info(foundAuthor.message, {
          autoClose: 9000,
        });
      }
    };

    handleTask(trimmed);
    handleEasterEggs(trimmed, tasks.length + 1);
    addTask(trimmed, selectedTaskCategory);
    setTask("");
    setSelectedTaskCategory("");
  };

  return (
    <Box
      component="form"
      onSubmit={onSubmit}
      aria-label="Add a task"
      sx={{
        p: 1,
        borderRadius: "28px",
        backgroundColor: m3Tokens.surfaceContainerLow,
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1,
          pl: 2.5,
          pr: "6px",
          py: "6px",
          borderRadius: 9999,
          backgroundColor: m3Tokens.surfaceContainerHigh,
          transition: "box-shadow 160ms ease",
          "&:focus-within": {
            boxShadow: `0 0 0 2px ${alpha(m3Tokens.primary, 0.6)}`,
          },
        }}
      >
        <InputBase
          fullWidth
          id="Task"
          placeholder="Add a task…"
          value={task}
          onChange={onChange}
          inputProps={{
            "aria-label": "Task name",
            "aria-describedby": showLengthHint ? "task-length-hint" : undefined,
            "aria-invalid": showLengthHint || undefined,
            enterKeyHint: "done",
            autoComplete: "off",
          }}
          sx={{ fontSize: "1rem", color: m3Tokens.onSurface }}
        />
        <IconButton
          type="submit"
          aria-label="Add task"
          disabled={!canSubmit}
          sx={{
            // Concentric with the pill: a circle inset by the pill's 6px padding.
            width: 44,
            height: 44,
            flexShrink: 0,
            borderRadius: "50%",
            backgroundColor: m3Tokens.primary,
            color: m3Tokens.onPrimary,
            transition:
              "transform 160ms cubic-bezier(0.2, 0, 0, 1), background-color 150ms ease",
            "&:hover": { backgroundColor: m3Tokens.onPrimaryContainer },
            "&:active": { transform: "scale(0.92)" },
            "&.Mui-disabled": {
              backgroundColor: alpha(m3Tokens.onSurface, 0.1),
              color: alpha(m3Tokens.onSurface, 0.38),
            },
          }}
        >
          <AddRounded />
        </IconButton>
      </Box>

      {showLengthHint && (
        <Typography
          id="task-length-hint"
          variant="caption"
          role="status"
          sx={{
            display: "block",
            px: 2.5,
            pt: 0.75,
            color: m3Tokens.onSurfaceVariant,
            fontWeight: 600,
          }}
        >
          {MIN_TASK_LENGTH - trimmed.length} more character
          {MIN_TASK_LENGTH - trimmed.length === 1 ? "" : "s"} to add this task
        </Typography>
      )}

      <Box
        role="group"
        aria-label="Category (optional)"
        sx={{
          display: "flex",
          gap: 0.75,
          px: 1,
          pt: 1,
          pb: { xs: 0.75, sm: 0.25 },
          // Phones: swipeable row with an edge fade. Larger screens: wrap so every chip is reachable by mouse.
          flexWrap: { xs: "nowrap", sm: "wrap" },
          overflowX: { xs: "auto", sm: "visible" },
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
          maskImage: {
            xs: "linear-gradient(90deg, #000 88%, transparent)",
            sm: "none",
          },
          // Trailing space so the last chip can scroll fully clear of the fade.
          "&::after": { content: '""', flex: { xs: "0 0 32px", sm: "0 0 0" } },
        }}
      >
        {taskCategories.map((category) => {
          const isSelected = selectedTaskCategory === category;
          return (
            <Chip
              key={category}
              aria-pressed={isSelected}
              label={category}
              clickable
              onClick={() =>
                setSelectedTaskCategory(isSelected ? "" : category)
              }
              icon={isSelected ? <CheckRounded /> : undefined}
              sx={{
                flexShrink: 0,
                height: 36,
                position: "relative",
                // 36px chip, 44px hit area.
                "&::after": {
                  content: '""',
                  position: "absolute",
                  inset: "-4px 0",
                },
                borderRadius: "12px",
                fontWeight: 600,
                backgroundColor: isSelected
                  ? m3Tokens.secondaryContainer
                  : "transparent",
                color: isSelected
                  ? m3Tokens.onSecondaryContainer
                  : m3Tokens.onSurfaceVariant,
                border: `1px solid ${
                  isSelected ? "transparent" : m3Tokens.outline
                }`,
                "& .MuiChip-icon": { color: "inherit", fontSize: 18 },
                "&:hover": {
                  backgroundColor: isSelected
                    ? m3Tokens.secondaryContainer
                    : alpha(m3Tokens.onSurface, 0.08),
                },
              }}
            />
          );
        })}
      </Box>
    </Box>
  );
};

export default AddTaskForm;
