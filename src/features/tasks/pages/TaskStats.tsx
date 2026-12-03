import { AnimatePresence, motion } from "framer-motion";
import { Container } from "@mui/material";
import { useTasks } from "../hooks/useTasks";
import TaskStatisticsSummaryModule from "../components/TaskStatisticsSummaryModule";
import AchievementTrackerModule from "../components/AchievementTrackerModule";
import EasterEggsModule from "../components/EasterEggsModule";
import { m3Layout, m3Motion } from "@/app/theme/m3Expressive";

const TaskStats = () => {
  const { tasks } = useTasks();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="task-stats-container"
        {...m3Motion.pageTransition}
      >
        <Container maxWidth="md" sx={{ pt: 2.5, pb: m3Layout.pageBottomPadding }}>
          <TaskStatisticsSummaryModule tasks={tasks} />
          <AchievementTrackerModule />
          <EasterEggsModule />
        </Container>
      </motion.div>
    </AnimatePresence>
  );
};

export default TaskStats;
