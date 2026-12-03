import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { TaskStatsPage, TasksPage } from "@/features/tasks";
import { NotesPage, NoteEditPage, notesRoutes } from "@/features/notes";
import { NotFound } from "@/shared/components/NotFound";
import { useFilter } from "@/shared/hooks/useFilter";

/** Search is scoped to a section: clear it when moving between Tasks and Notes. */
const useScopedSearch = () => {
  const { pathname } = useLocation();
  const { setFilter } = useFilter();
  const section = pathname.split("/")[1] ?? "";
  useEffect(() => {
    setFilter("");
  }, [section, setFilter]);
};

const AppRoutes = () => {
  useScopedSearch();
  // No `key` on <Routes>: pages of the same type (e.g. Folders ↔ All notes) stay mounted so
  // shared-layout indicators can animate between them; other pages remount as usual.
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/tasks" replace />} />
      <Route path="/tasks" element={<TasksPage />} />
      <Route path="/tasks/stats" element={<TaskStatsPage />} />
      <Route path={notesRoutes.root} element={<NotesPage mode="root" />} />
      <Route path={notesRoutes.all} element={<NotesPage mode="all-notes" />} />
      <Route
        path={notesRoutes.folderPattern}
        element={<NotesPage mode="folder" />}
      />
      <Route path={notesRoutes.notePattern} element={<NoteEditPage />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
