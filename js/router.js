const mainView = document.getElementById("main-view");
const shoppingView = document.getElementById("shopping-view");
const recipeView = document.getElementById("recipe-view");
const scheduleView = document.getElementById("schedule-view");
const addView = document.getElementById("add-view");
const addShoppingView = document.getElementById("add-shopping-view");
const addRecipeView = document.getElementById("add-recipe-view");
const recipeDetailView = document.getElementById("recipe-detail-view");
const detailView = document.getElementById("detail-view");

const bottomTabs = document.getElementById("bottom-tabs");
const tabFridgeBtn = document.getElementById("tab-fridge");
const tabShoppingBtn = document.getElementById("tab-shopping");
const tabRecipeBtn = document.getElementById("tab-recipe");
const tabScheduleBtn = document.getElementById("tab-schedule");

function switchView(targetView, showBottomBar = false) {
  [
    mainView,
    shoppingView,
    recipeView,
    scheduleView,
    addView,
    addShoppingView,
    addRecipeView,
    recipeDetailView,
    detailView
  ].forEach((v) => v.classList.remove("active"));

  targetView.classList.add("active");
  bottomTabs.classList.toggle("hidden", !showBottomBar);

  window.scrollTo({ top: 0, behavior: "instant" });
}

function switchTab(tabName) {
  activeTab = tabName;
  tabFridgeBtn.classList.toggle("active", tabName === "fridge");
  tabShoppingBtn.classList.toggle("active", tabName === "shopping");
  tabRecipeBtn.classList.toggle("active", tabName === "recipe");
  tabScheduleBtn.classList.toggle("active", tabName === "schedule");

  if (tabName === "fridge") {
    switchView(mainView, true);
    renderMainView();
  } else if (tabName === "shopping") {
    switchView(shoppingView, true);
    renderShoppingView();
  } else if (tabName === "recipe") {
    switchView(recipeView, true);
    renderRecipeView();
  } else {
    switchView(scheduleView, true);
    renderScheduleView();
  }
}

tabFridgeBtn.addEventListener("click", () => switchTab("fridge"));
tabShoppingBtn.addEventListener("click", () => switchTab("shopping"));
tabRecipeBtn.addEventListener("click", () => switchTab("recipe"));
tabScheduleBtn.addEventListener("click", () => switchTab("schedule"));
