export type MessageType = "success" | "info" | "warning" | "error";

export interface MessageHistoryEntry {
  id: string;
  message: string;
  type: MessageType;
  source: string;
  createdAt: string;
}

export interface AchievementMeta {
  key: string;
  title: string;
  description: string;
}

export interface EasterEggMeta {
  key: string;
  title: string;
  description: string;
  unlockHint: string;
}

export interface AchievementUnlockEntry {
  key: string;
  unlockedAt: string;
  source: string;
}

const MESSAGE_HISTORY_KEY = "donoud-message-history";
const ACHIEVEMENT_HISTORY_KEY = "donoud-achievement-history";
const EASTER_EGG_HISTORY_KEY = "donoud-easter-egg-history";
const ENGAGEMENT_UPDATE_EVENT = "donoud-engagement-updated";
const MAX_MESSAGE_HISTORY = 120;

export const achievementCatalog: AchievementMeta[] = [
  {
    key: "daily-completion",
    title: "Task Finisher",
    description: "Complete all tasks in one day.",
  },
  {
    key: "speedrun",
    title: "Morning Speedrun",
    description: "Complete all tasks before 12:00 PM.",
  },
  {
    key: "streak-7",
    title: "Perfect Week",
    description: "Reach a 7-day completion streak.",
  },
  {
    key: "early-bird",
    title: "Early Bird",
    description: "Complete all tasks before 9:00 AM.",
  },
  {
    key: "night-closer",
    title: "Night Closer",
    description: "Complete all tasks after 10:00 PM.",
  },
  {
    key: "streak-30",
    title: "Unstoppable Month",
    description: "Reach a 30-day completion streak.",
  },
  {
    key: "comeback-kid",
    title: "Comeback Kid",
    description: "Complete all tasks after missing at least 2 days.",
  },
  {
    key: "category-master",
    title: "Category Master",
    description: "Complete at least one task in every category in one day.",
  },
  {
    key: "triple-finish",
    title: "Triple Finish",
    description: "Complete all tasks 3 days in a row.",
  },
];

export const easterEggCatalog: EasterEggMeta[] = [
  {
    key: "birthday-toast",
    title: "Birthday Breadcrumbs",
    description: "The swan bakes you a special birthday treat.",
    unlockHint: "Open the app on February 17.",
  },
  {
    key: "night-owl",
    title: "Swan in Pajamas",
    description: "You caught the swan up past midnight.",
    unlockHint: "Open the app between 12:00 AM and 12:04 AM.",
  },
  {
    key: "swan-guardian",
    title: "Pond Etiquette",
    description: "The swan files a formal complaint about being poked.",
    unlockHint: "Tap the swan icon repeatedly until it speaks up.",
  },
  {
    key: "swan-long-press",
    title: "Keys to the Pond",
    description: "The swan trusts you with its quiet secret.",
    unlockHint: "Press and hold the swan icon for 3 seconds.",
  },
  {
    key: "palindrome-task",
    title: "Mirror Words",
    description: "A task that reads the same forward and backward.",
    unlockHint: "Add a palindrome task title.",
  },
  {
    key: "caps-lock-prophecy",
    title: "Inside Voices",
    description: "The swan hears you loud and clear.",
    unlockHint: "Add a task written fully in UPPERCASE.",
  },
  {
    key: "tiny-task",
    title: "Under a Wing",
    description: "A compact five-character task.",
    unlockHint: "Add a task with exactly 5 characters.",
  },
  {
    key: "sunrise-entry",
    title: "Before the Sun",
    description: "An early dawn task while the pond is still waking up.",
    unlockHint: "Add a task between 5:00 AM and 5:15 AM.",
  },
  {
    key: "moonwalker-entry",
    title: "Smooth Criminal",
    description: "Adding tasks right at midnight.",
    unlockHint: "Add a task between 12:00 AM and 12:10 AM.",
  },
  {
    key: "lucky-seven",
    title: "Lucky Seven",
    description: "Logged at a lucky minute ending in 7.",
    unlockHint: "Add a task at minute :07, :17, :27, :37, :47, or :57.",
  },
  {
    key: "legend-100",
    title: "The Good Plates",
    description: "Reached 100 tasks in DoNoud.",
    unlockHint: "Add your 100th task.",
  },
  {
    key: "emoji-combo",
    title: "Fluent in Emoji",
    description: "Three emoji-first tasks in a row.",
    unlockHint: "Start 3 consecutive tasks with an emoji.",
  },
  {
    key: "magic-word",
    title: "Starlight Signal",
    description: "A secret celestial keyword caught the stars' attention.",
    unlockHint: "Mention moonlight, stardust, ضوء القمر, or نجمتي in a task.",
  },
  {
    key: "jumuah-special",
    title: "Jumu'ah Mubarak",
    description: "A peaceful Friday reminder.",
    unlockHint: "Add a prayer or Quran task on a Friday.",
  },
  {
    key: "literary-muse",
    title: "Literary Muse",
    description: "A classic author dropped into your to-do list.",
    unlockHint: "Mention Tolkien, Dostoevsky, Orwell, Agatha Christie, or Naguib Mahfouz.",
  },
  {
    key: "procrastinator",
    title: "Scheduled Procrastination",
    description: "You put doing nothing on the schedule.",
    unlockHint: "Add a task about procrastinating or doing nothing.",
  },
  {
    key: "last-duck-in-line",
    title: "Ducks in a Row",
    description: "Every subtask checked off on a multi-step task.",
    unlockHint: "Finish the last subtask on a task with at least 3 subtasks.",
  },
  {
    key: "matryoshka",
    title: "That's a Saga",
    description: "A single task carrying 10 or more subtasks.",
    unlockHint: "Add 10 subtasks to one task.",
  },
  {
    key: "mirror-mirror",
    title: "Looking for Me?",
    description: "You searched for the mascot right under your nose.",
    unlockHint: "Search for swan, donoud, or بجعة.",
  },
  {
    key: "lost-feather",
    title: "Lost Feather",
    description: "You tracked down something the swan dropped.",
    unlockHint: "Search for lost feather or ريشة ضائعة.",
  },
  {
    key: "ugly-duckling",
    title: "Origin Story",
    description: "It was a swan all along.",
    unlockHint: "Title a note 'ugly duckling' or 'البطة القبيحة'.",
  },
  {
    key: "postcard-from-the-pond",
    title: "Postcard from the Pond",
    description: "You wrote a blockquote letter directly to the swan.",
    unlockHint: "Start a note with '> Dear Swan,' and a message.",
  },
  {
    key: "folder-in-disguise",
    title: "Folder in Disguise",
    description: "A bold name for a folder in hiding.",
    unlockHint: "Name a folder 'Untitled Folder'.",
  },
  {
    key: "folder-labyrinth",
    title: "Breadcrumbs Required",
    description: "Nested folders four levels deep.",
    unlockHint: "Create a folder 4 levels deep.",
  },
  {
    key: "sticky-rainbow",
    title: "Sticky Rainbow",
    description: "A colorful collection of notes in one place.",
    unlockHint: "Use 5 or more distinct note colors in one folder.",
  },
  {
    key: "pin-hoarder",
    title: "Pin Hoarder",
    description: "If everything is pinned, is anything pinned?",
    unlockHint: "Pin 5 or more notes at the same time.",
  },
  {
    key: "change-of-heart",
    title: "Change of Heart",
    description: "Second thoughts count too.",
    unlockHint: "Press Undo 3 times within 60 seconds.",
  },
  {
    key: "egg-about-eggs",
    title: "Egg About Eggs",
    description: "You came to count eggs and left with another.",
    unlockHint: "Visit Stats when exactly 7 easter eggs are discovered.",
  },
  {
    key: "full-moon-wolf",
    title: "Moonstruck Swan",
    description: "Under a full moon, the swan reveals a wolfish silhouette.",
    unlockHint: "Once a month, the swan forgets who it is.",
  },
  {
    key: "ramadan-fanoos",
    title: "Lanterns of Ramadan",
    description: "A glowing crescent and swaying fanoos illuminate the top bar.",
    unlockHint: "A lantern waits for the ninth moon.",
  },
  {
    key: "eid-lights",
    title: "Eid Lights",
    description: "Festive lights and fireworks celebrate across the app bar.",
    unlockHint: "After the lantern, the sky celebrates.",
  },
  {
    key: "midnight-owl",
    title: "Midnight Owl",
    description: "The swan trades shifts with a curious owl after midnight.",
    unlockHint: "The swan keeps a night shift.",
  },
  {
    key: "black-swan",
    title: "Black Swan",
    description: "Statistically improbable—an obsidian swan with crimson sheen.",
    unlockHint: "Search for 'black swan' or 'بجعة سوداء'.",
  },
  {
    key: "solstice-aurora",
    title: "Solstice Aurora",
    description: "Northern lights shimmer across the top of the app.",
    unlockHint: "Twice a year, the sky changes its mind.",
  },
  {
    key: "swan-flight",
    title: "Swan Takes Flight",
    description: "A paper swan loops across the page in a trail of light.",
    unlockHint: "Open or write a note containing the word origami.",
  },
  {
    key: "meteor-catcher",
    title: "Meteor Catcher",
    description: "Shooting stars streak overhead—catch 3 mid-flight.",
    unlockHint: "Some wishes must be caught during a meteor shower.",
  },
  {
    key: "let-it-snow",
    title: "Snow Day",
    description: "Gentle snow falls across the app with frosted card caps.",
    unlockHint: "Search for 'let it snow' or 'ثلج'.",
  },
  {
    key: "starlight",
    title: "Connect the Stars",
    description: "A glowing 5-star constellation appears beneath the search bar.",
    unlockHint: "Search for 'starlight' or 'ضوء النجوم'.",
  },
];

const createId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;

const readFromStorage = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed;
  } catch {
    return fallback;
  }
};

const writeToStorage = (key: string, value: unknown) => {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event(ENGAGEMENT_UPDATE_EVENT));
};

export const recordMessageHistory = (input: {
  message: string;
  type: MessageType;
  source: string;
}) => {
  const history = readFromStorage<MessageHistoryEntry[]>(MESSAGE_HISTORY_KEY, []);
  const next: MessageHistoryEntry = {
    id: createId(),
    message: input.message,
    type: input.type,
    source: input.source,
    createdAt: new Date().toISOString(),
  };
  const trimmed = [next, ...history].slice(0, MAX_MESSAGE_HISTORY);
  writeToStorage(MESSAGE_HISTORY_KEY, trimmed);
};

const unlockFromCatalog = (
  key: string,
  source: string,
  storageKey: string,
  catalog: Array<{ key: string }>
) => {
  const existsInCatalog = catalog.some((item) => item.key === key);
  if (!existsInCatalog) return false;

  const history = readFromStorage<AchievementUnlockEntry[]>(storageKey, []);
  if (history.some((item) => item.key === key)) {
    return false;
  }
  const next: AchievementUnlockEntry = {
    key,
    unlockedAt: new Date().toISOString(),
    source,
  };
  writeToStorage(storageKey, [next, ...history]);
  return true;
};

export const unlockAchievement = (key: string, source: string): boolean =>
  unlockFromCatalog(key, source, ACHIEVEMENT_HISTORY_KEY, achievementCatalog);

export const unlockEasterEgg = (key: string, source: string): boolean =>
  unlockFromCatalog(key, source, EASTER_EGG_HISTORY_KEY, easterEggCatalog);

export const getMessageHistory = () =>
  readFromStorage<MessageHistoryEntry[]>(MESSAGE_HISTORY_KEY, []);

export const clearMessageHistory = () => {
  writeToStorage(MESSAGE_HISTORY_KEY, []);
};

export const restoreMessageHistory = (entries: MessageHistoryEntry[]) => {
  writeToStorage(MESSAGE_HISTORY_KEY, entries.slice(0, MAX_MESSAGE_HISTORY));
};

export const getAchievementHistory = () =>
  readFromStorage<AchievementUnlockEntry[]>(ACHIEVEMENT_HISTORY_KEY, []);

export const getEasterEggHistory = () =>
  readFromStorage<AchievementUnlockEntry[]>(EASTER_EGG_HISTORY_KEY, []);

export const engagementUpdateEvent = ENGAGEMENT_UPDATE_EVENT;
