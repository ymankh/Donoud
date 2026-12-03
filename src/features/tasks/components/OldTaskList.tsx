import { useMemo } from "react";
import ListItem from "./ListItem";
import { motion } from "framer-motion";
import { format } from "date-fns";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Stack,
  Chip,
} from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import { Task } from "../models/TasksModel";
import { m3Tokens } from "@/app/theme/m3Expressive";

const container = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      delayChildren: 0.04,
      staggerChildren: 0.04,
    },
  },
};

const OldTaskList = ({
  tasks,
  eventKey: _eventKey,
}: {
  tasks: Task[];
  eventKey: string;
}) => {
  const sortedTasks = useMemo(
    () => [...tasks].sort((a, b) => Number(a.done) - Number(b.done)),
    [tasks]
  );

  const doneCount = sortedTasks.filter((task) => task.done).length;

  return (
    <Accordion sx={{ mb: 1.5 }}>
      <AccordionSummary
        expandIcon={<ExpandMoreRoundedIcon sx={{ color: m3Tokens.onSurfaceVariant }} />}
        sx={{ px: 2.5, py: 0.6, minHeight: 56 }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Typography variant="subtitle1" component="span" sx={{ fontWeight: 700 }}>
            {format(sortedTasks[0].date, "EEEE, d MMM")}
          </Typography>
          <Chip
            size="small"
            aria-label={`${doneCount} of ${sortedTasks.length} done`}
            label={`${doneCount}/${sortedTasks.length}`}
            color={doneCount === sortedTasks.length ? "success" : "default"}
            sx={{
              height: 24,
              fontSize: "0.72rem",
              fontVariantNumeric: "tabular-nums",
            }}
          />
        </Stack>
      </AccordionSummary>
      <AccordionDetails sx={{ px: { xs: 1.5, sm: 2.25 }, pb: 2, pt: 0.5 }}>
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
            gap: 8,
          }}
        >
          {sortedTasks.map((task) => (
            <ListItem key={task.id} task={task} />
          ))}
        </motion.ul>
      </AccordionDetails>
    </Accordion>
  );
};

export default OldTaskList;
