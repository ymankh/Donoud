import ModalComponent from "../components/ModalComponent";
import TaskLists from "../components/TaskLists";
import { motion, AnimatePresence } from "framer-motion";
import { m3Motion } from "@/app/theme/m3Expressive";

const Tasks = () => {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="tasks-container"
        {...m3Motion.pageTransition}
      >
        <TaskLists />
        <ModalComponent />
      </motion.div>
    </AnimatePresence>
  );
};

export default Tasks;
