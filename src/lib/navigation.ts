export type ViewState = "HOME" | "PROJECTS" | "ABOUT" | "EXPERIENCE" | "CONTACT";

export type DirectionKey =
  | "arrowup"
  | "arrowdown"
  | "arrowleft"
  | "arrowright"
  | "w"
  | "a"
  | "s"
  | "d";

/** HOME: up/W → Projects, down/S → About, left/A → Experience, right/D → Contact */
const HOME_DIRECTION_MAP: Record<string, ViewState> = {
  arrowup: "PROJECTS",
  w: "PROJECTS",
  arrowdown: "ABOUT",
  s: "ABOUT",
  arrowleft: "EXPERIENCE",
  a: "EXPERIENCE",
  arrowright: "CONTACT",
  d: "CONTACT",
};

const RETURN_HOME_MAP: Partial<Record<ViewState, readonly string[]>> = {
  PROJECTS: ["arrowdown", "s"],
  ABOUT: ["arrowup", "w"],
  EXPERIENCE: ["arrowright", "d"],
  CONTACT: ["arrowleft", "a"],
};

export function resolveViewFromInput(current: ViewState, key: string): ViewState {
  const normalized = key.toLowerCase();

  if (current === "HOME") {
    return HOME_DIRECTION_MAP[normalized] ?? current;
  }

  if (normalized === "escape" || normalized === "backspace") {
    return "HOME";
  }

  const returnKeys = RETURN_HOME_MAP[current];
  if (returnKeys?.includes(normalized)) {
    return "HOME";
  }

  return current;
}

/**
 * Physical 3D cube drag:
 * - Drag right (+dx) rotates cube right -> reveals left face (EXPERIENCE) or returns CONTACT -> HOME
 * - Drag left  (-dx) rotates cube left  -> reveals right face (CONTACT) or returns EXPERIENCE -> HOME
 * - Drag down  (+dy) pitches cube down  -> reveals top face (PROJECTS) or returns ABOUT -> HOME
 * - Drag up    (-dy) pitches cube up    -> reveals bottom face (ABOUT) or returns PROJECTS -> HOME
 */
export function resolveViewFromDrag(current: ViewState, dx: number, dy: number): ViewState {
  if (Math.abs(dx) >= Math.abs(dy)) {
    if (dx > 0) {
      if (current === "HOME") return "EXPERIENCE";
      if (current === "CONTACT") return "HOME";
      return current;
    }
    if (current === "HOME") return "CONTACT";
    if (current === "EXPERIENCE") return "HOME";
    return current;
  }

  if (dy > 0) {
    if (current === "HOME") return "PROJECTS";
    if (current === "ABOUT") return "HOME";
    return current;
  }
  if (current === "HOME") return "ABOUT";
  if (current === "PROJECTS") return "HOME";
  return current;
}

export function canDragInDirection(current: ViewState, dx: number, dy: number): boolean {
  return resolveViewFromDrag(current, dx, dy) !== current;
}

export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select" || tag === "button") {
    return true;
  }
  return target.isContentEditable;
}

export const SECTION_LABELS: Record<Exclude<ViewState, "HOME">, string> = {
  PROJECTS: "Projects",
  ABOUT: "About",
  EXPERIENCE: "Experience",
  CONTACT: "Contact",
};
