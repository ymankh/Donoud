import EditTaskModal from "./EditTaskModal";

/** Always mounted so MUI's Dialog can run its exit transition; `open` lives in the dialog. */
const ModalComponent = () => <EditTaskModal />;

export default ModalComponent;
