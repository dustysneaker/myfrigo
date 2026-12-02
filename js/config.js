const STORAGE_KEY = "fridge_inventory_items_v1";
const STATS_KEY = "fridge_inventory_stats_v1";
const SHOPPING_KEY = "fridge_shopping_list_v1";
const LOCATIONS_KEY = "fridge_shopping_locations_v2";
const RECIPES_KEY = "fridge_recipes_v1";
const SCHEDULE_KEY = "fridge_meal_schedule_v1";

const allCategories = ["肉類", "主食", "蔬菜", "蛋奶", "飲料", "零食", "調味", "水果", "豆類", "海鮮"];

const categoryIcons = {
  "肉類": "🥩",
  "主食": "🍚",
  "蔬菜": "🥬",
  "蛋奶": "🥚",
  "飲料": "🥤",
  "零食": "🍪",
  "調味": "🧂",
  "水果": "🍎",
  "豆類": "🫘",
  "海鮮": "🐟"
};

const storageIcons = {
  "冷藏": "❄️",
  "冷凍": "🧊",
  "常溫": "🌡️"
};

const categoryOrder = {
  "肉類": 1,
  "主食": 2,
  "蔬菜": 3,
  "蛋奶": 4,
  "飲料": 5,
  "零食": 6,
  "調味": 7,
  "水果": 8,
  "豆類": 9,
  "海鮮": 10
};

const storageOrder = {
  "冷藏": 1,
  "冷凍": 2,
  "常溫": 3
};

const mealMeta = [
  { key: "早餐", badgeClass: "meal-badge-breakfast" },
  { key: "午餐", badgeClass: "meal-badge-lunch" },
  { key: "晚餐", badgeClass: "meal-badge-dinner" }
];

const weekdayShortNames = ["日", "一", "二", "三", "四", "五", "六"];
const weekdayFullNames = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

const defaultExpiryRules = {
  "肉類": {
    "冷藏": { days: 7, label: "預設：7 天後" },
    "冷凍": { months: 1, label: "預設：1 個月後" },
    "常溫": { days: 0, label: "預設：當天" }
  },
  "蛋奶": {
    "冷藏": { days: 7, label: "預設：7 天後" },
    "冷凍": { months: 1, label: "預設：1 個月後" },
    "常溫": { days: 0, label: "預設：當天" }
  },
  "蔬菜": {
    "冷藏": { days: 7, label: "預設：7 天後" },
    "冷凍": { months: 1, label: "預設：1 個月後" },
    "常溫": { days: 3, label: "預設：3 天後" }
  },
  "主食": {
    "冷藏": { months: 1, label: "預設：1 個月後" },
    "冷凍": { months: 3, label: "預設：3 個月後" },
    "常溫": { days: 14, label: "預設：14 天後" }
  },
  "零食": {
    "冷藏": { months: 2, label: "預設：2 個月後" },
    "冷凍": { months: 3, label: "預設：3 個月後" },
    "常溫": { months: 1, label: "預設：1 個月後" }
  },
  "調味": {
    "冷藏": { months: 2, label: "預設：2 個月後" },
    "冷凍": { months: 3, label: "預設：3 個月後" },
    "常溫": { months: 1, label: "預設：1 個月後" }
  },
  "飲料": {
    "冷藏": { days: 14, label: "預設：兩週後" },
    "冷凍": { months: 1, label: "預設：1 個月後" },
    "常溫": { days: 0, label: "預設：當天" }
  },
  "水果": {
    "冷藏": { days: 7, label: "預設：7 天後" },
    "冷凍": { months: 1, label: "預設：1 個月後" },
    "常溫": { days: 3, label: "預設：3 天後" }
  },
  "海鮮": {
    "冷藏": { days: 7, label: "預設：7 天後" },
    "冷凍": { months: 1, label: "預設：1 個月後" },
    "常溫": { days: 0, label: "預設：當天" }
  }
};
