import { FC } from "react";
import { taskCategories, TaskCategory } from "../models/TasksModel";
import {
  FormControl,
  MenuItem,
  Select,
  SelectChangeEvent,
  Typography,
} from "@mui/material";
import { m3Tokens } from "@/app/theme/m3Expressive";

const SelectCategory: FC<{
  handelSelect: (value: TaskCategory) => void;
  selectedTaskCategory: TaskCategory;
  id?: string;
}> = ({ handelSelect, selectedTaskCategory, id = "task-category-select" }) => {
  return (
    <FormControl fullWidth size="small">
      <Select
        id={id}
        // Name the combobox "Category" (plus its value) instead of the value alone.
        inputProps={{ "aria-label": "Category" }}
        SelectDisplayProps={{ "aria-label": `Category: ${selectedTaskCategory || "none"}` } as object}
        value={selectedTaskCategory}
        onChange={(event: SelectChangeEvent) =>
          handelSelect(event.target.value as TaskCategory)
        }
        displayEmpty
        renderValue={(value) =>
          value ? (
            value
          ) : (
            <Typography
              component="span"
              variant="body2"
              sx={{ color: m3Tokens.onSurfaceVariant, opacity: 0.85 }}
            >
              Category
            </Typography>
          )
        }
      >
        <MenuItem value="">
          <Typography
            component="span"
            variant="body2"
            sx={{ color: m3Tokens.onSurfaceVariant, fontStyle: "italic" }}
          >
            No category
          </Typography>
        </MenuItem>
        {taskCategories.map((category) => (
          <MenuItem key={category} value={category}>
            {category}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
};

export default SelectCategory;
