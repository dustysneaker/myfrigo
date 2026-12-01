let foods = loadJSON(STORAGE_KEY, []).map((item) => ({
  ...item,
  storage: item.storage || "冷藏",
  quantity: typeof item.quantity === "number" ? item.quantity : 1,
  remaining: typeof item.remaining === "number"
    ? item.remaining
    : (typeof item.quantity === "number" ? item.quantity : 1)
}));

let stats = loadStats();
let shoppingItems = loadJSON(SHOPPING_KEY, []);
let locations = loadJSON(LOCATIONS_KEY, []);
let recipes = loadJSON(RECIPES_KEY, []).map((r) => ({
  ...r,
  completedCount: typeof r.completedCount === "number" ? r.completedCount : 0
}));
let schedules = loadJSON(SCHEDULE_KEY, []);

// 跨頁面共用狀態
let activeTab = "fridge"; // 'fridge' | 'shopping' | 'recipe' | 'schedule'
let selectedScheduleDate = formatDateYYYYMMDD(new Date());
let currentRecipeDetailId = null;
let currentScheduleEntryId = null;
let recipeDetailReturnTab = "recipe";

function loadStats() {
  const currentMonth = getCurrentMonthKey();
  const parsed = loadJSON(STATS_KEY, null);
  if (!parsed) {
    return { monthKey: currentMonth, usedItems: [], discardedTotal: 0 };
  }
  const isSameMonth = parsed.monthKey === currentMonth;
  return {
    monthKey: currentMonth,
    usedItems: isSameMonth && Array.isArray(parsed.usedItems) ? parsed.usedItems : [],
    discardedTotal: typeof parsed.discardedTotal === "number" ? parsed.discardedTotal : 0
  };
}

function ensureCurrentMonthStats() {
  const currentMonth = getCurrentMonthKey();
  if (stats.monthKey !== currentMonth) {
    stats.monthKey = currentMonth;
    stats.usedItems = [];
    saveJSON(STATS_KEY, stats);
  }
}

function recordUsedItem(itemObj) {
  ensureCurrentMonthStats();
  const idx = stats.usedItems.findIndex((u) => u.id === itemObj.id);
  const snapshot = {
    id: itemObj.id,
    name: itemObj.name,
    category: itemObj.category,
    storage: itemObj.storage || "冷藏",
    quantity: itemObj.quantity,
    remaining: itemObj.remaining,
    expiry: itemObj.expiry,
    price: itemObj.price
  };
  if (idx !== -1) {
    stats.usedItems[idx] = snapshot;
  } else {
    stats.usedItems.push(snapshot);
  }
  saveJSON(STATS_KEY, stats);
}
