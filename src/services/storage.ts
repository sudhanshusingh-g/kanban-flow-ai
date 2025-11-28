import type { BoardData } from "../types/types";
import { INITIAL_DATA } from "../constants/initialData";

const STORAGE_KEY = "kanban-flow-v1";

export const saveBoard = (data: BoardData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Error saving board data:", error);
  }
};

export const loadBoard = (): BoardData => {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) {
      return INITIAL_DATA;
    }
    return JSON.parse(serialized);
  } catch (error) {
    console.error("Error loading board data:", error);
    return INITIAL_DATA;
  }
};
