// ==================== DOM 元素（購物清單與補貨彈窗） ====================
const shoppingListEl = document.getElementById("shopping-list");
const shoppingEmptyEl = document.getElementById("shopping-empty-state");
const openAddShoppingBtn = document.getElementById("open-add-shopping-btn");
const shoppingSortSelect = document.getElementById("shopping-sort-select");

const cancelShoppingAddBtn = document.getElementById("cancel-shopping-add-btn");
const shoppingFormTitle = document.getElementById("shopping-form-title");
const shoppingSubmitBtn = document.getElementById("shopping-submit-btn");
const addShoppingForm = document.getElementById("add-shopping-form");
const shoppingCategoryBtns = document.querySelectorAll("#shopping-category-grid .pill-option");
const shoppingNameInput = document.getElementById("shopping-name");
const shoppingLocationSelect = document.getElementById("shopping-location");
const toggleNewLocationBtn = document.getElementById("toggle-new-location-btn");
const newLocationBox = document.getElementById("new-location-box");
const newLocationInput = document.getElementById("new-location-input");
const confirmNewLocationBtn = document.getElementById("confirm-new-location-btn");
const shoppingAddErrorEl = document.getElementById("shopping-add-error");

// 詢問是否加入購物清單彈窗
const restockModal = document.getElementById("restock-modal");
const modalDesc = document.getElementById("modal-desc");
const modalNoBtn = document.getElementById("modal-no-btn");
const modalYesBtn = document.getElementById("modal-yes-btn");

// ==================== 購物清單狀態變數 ====================
let shoppingSort = "location"; // 'location' | 'category'
let shoppingCategory = "";
let shoppingReturnContext = "shopping";
let editingShoppingId = null;
let modalContext = null;

// ==================== 邏輯函式 ====================
function renderShoppingView() {
  shoppingListEl.innerHTML = "";

  if (shoppingItems.length === 0) {
    shoppingEmptyEl.style.display = "block";
    return;
  }

  shoppingEmptyEl.style.display = "none";

  const sorted = [...shoppingItems].sort((a, b) => {
    if (shoppingSort === "category") {
      const catDiff = (categoryOrder[a.category] || 99) - (categoryOrder[b.category] || 99);
      return catDiff !== 0 ? catDiff : a.name.localeCompare(b.name, "zh-Hant");
    }

    const aHasLoc = Boolean(a.location && a.location.trim());
    const bHasLoc = Boolean(b.location && b.location.trim());
    if (aHasLoc && !bHasLoc) return -1;
    if (!aHasLoc && bHasLoc) return 1;
    if (!aHasLoc && !bHasLoc) {
      return a.name.localeCompare(b.name, "zh-Hant");
    }
    const locCompare = a.location.localeCompare(b.location, "zh-Hant");
    return locCompare !== 0 ? locCompare : a.name.localeCompare(b.name, "zh-Hant");
  });

  sorted.forEach((item) => {
    const card = document.createElement("div");
    card.className = "food-card shopping-card";
    card.addEventListener("click", () => {
      openEditShoppingView(item);
    });

    const mainBlock = document.createElement("div");
    mainBlock.className = "food-main";

    const checkbox = document.createElement("button");
    checkbox.type = "button";
    checkbox.className = "shopping-checkbox";
    checkbox.setAttribute("aria-label", `買入 ${item.name} 並登錄至冰箱`);
    checkbox.addEventListener("click", (e) => {
      e.stopPropagation();
      openAddViewFromShopping(item);
    });

    const iconEl = document.createElement("div");
    iconEl.className = "food-icon";
    iconEl.textContent = categoryIcons[item.category] || "🍽️";
    iconEl.title = item.category;

    const info = document.createElement("div");
    info.className = "food-info";

    const header = document.createElement("div");
    header.className = "food-header";

    const nameEl = document.createElement("span");
    nameEl.className = "food-name";
    nameEl.textContent = item.name;
    header.appendChild(nameEl);

    if (item.location && item.location.trim()) {
      const locEl = document.createElement("span");
      locEl.className = "badge badge-location";
      locEl.textContent = `📍 ${item.location}`;
      header.appendChild(locEl);
    }

    info.appendChild(header);

    mainBlock.appendChild(checkbox);
    mainBlock.appendChild(iconEl);
    mainBlock.appendChild(info);

    const right = document.createElement("div");
    right.className = "food-right";

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "shopping-delete-btn";
    delBtn.title = "從購物清單移除";
    delBtn.textContent = "✕";
    delBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      shoppingItems = shoppingItems.filter((s) => s.id !== item.id);
      saveJSON(SHOPPING_KEY, shoppingItems);
      renderShoppingView();
    });

    right.appendChild(delBtn);

    card.appendChild(mainBlock);
    card.appendChild(right);
    shoppingListEl.appendChild(card);
  });
}

shoppingSortSelect.addEventListener("change", (e) => {
  shoppingSort = e.target.value;
  renderShoppingView();
});

function renderLocationOptions(selectedValue = "") {
  shoppingLocationSelect.innerHTML = "";

  const placeholderOpt = document.createElement("option");
  placeholderOpt.value = "";
  placeholderOpt.textContent = locations.length === 0
    ? "不指定地點（可點右側自行新增）"
    : "不指定地點（或選擇地點）";
  shoppingLocationSelect.appendChild(placeholderOpt);

  const allLocations = [...locations];
  if (selectedValue && !allLocations.includes(selectedValue)) {
    allLocations.push(selectedValue);
  }

  allLocations.forEach((loc) => {
    const opt = document.createElement("option");
    opt.value = loc;
    opt.textContent = loc;
    if (loc === selectedValue) {
      opt.selected = true;
    }
    shoppingLocationSelect.appendChild(opt);
  });
}

function openAddShoppingView(prefill = null, returnContext = "shopping") {
  addShoppingForm.reset();
  editingShoppingId = null;
  shoppingFormTitle.textContent = "新增購物清單";
  shoppingSubmitBtn.textContent = "增加至購物清單";

  shoppingCategory = prefill?.category || "";
  shoppingReturnContext = returnContext;

  shoppingCategoryBtns.forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.category === shoppingCategory);
  });

  shoppingNameInput.value = prefill?.name || "";
  renderLocationOptions(prefill?.location || "");
  newLocationBox.classList.remove("active");
  newLocationInput.value = "";
  shoppingAddErrorEl.style.display = "none";

  switchView(addShoppingView, false);
  if (!prefill?.name) {
    shoppingNameInput.focus();
  }
}

function openEditShoppingView(item) {
  addShoppingForm.reset();
  editingShoppingId = item.id;
  shoppingFormTitle.textContent = "修改購物清單";
  shoppingSubmitBtn.textContent = "儲存修改";

  shoppingCategory = item.category || "";
  shoppingReturnContext = "shopping";

  shoppingCategoryBtns.forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.category === shoppingCategory);
  });

  shoppingNameInput.value = item.name || "";
  renderLocationOptions(item.location || "");
  newLocationBox.classList.remove("active");
  newLocationInput.value = "";
  shoppingAddErrorEl.style.display = "none";

  switchView(addShoppingView, false);
}

openAddShoppingBtn.addEventListener("click", () => {
  openAddShoppingView(null, "shopping");
});

cancelShoppingAddBtn.addEventListener("click", () => {
  editingShoppingId = null;
  if (shoppingReturnContext === "recipe-detail") {
    switchView(recipeDetailView, false);
  } else if (shoppingReturnContext === "add-recipe") {
    switchView(addRecipeView, false);
  } else if (shoppingReturnContext === "fridge") {
    switchTab("fridge");
  } else {
    switchTab("shopping");
  }
});

shoppingCategoryBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    shoppingCategoryBtns.forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    shoppingCategory = btn.dataset.category;
    shoppingAddErrorEl.style.display = "none";
  });
});

toggleNewLocationBtn.addEventListener("click", () => {
  newLocationBox.classList.toggle("active");
  if (newLocationBox.classList.contains("active")) {
    newLocationInput.focus();
  }
});

function addCustomLocation() {
  const val = newLocationInput.value.trim();
  if (!val) return;
  if (!locations.includes(val)) {
    locations.push(val);
    saveJSON(LOCATIONS_KEY, locations);
  }
  renderLocationOptions(val);
  newLocationInput.value = "";
  newLocationBox.classList.remove("active");
}

confirmNewLocationBtn.addEventListener("click", addCustomLocation);
newLocationInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addCustomLocation();
  }
});

addShoppingForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = shoppingNameInput.value.trim();
  const location = shoppingLocationSelect.value.trim();

  if (!shoppingCategory || !name) {
    shoppingAddErrorEl.style.display = "block";
    return;
  }

  if (editingShoppingId) {
    const idx = shoppingItems.findIndex((s) => s.id === editingShoppingId);
    if (idx !== -1) {
      shoppingItems[idx] = {
        ...shoppingItems[idx],
        name,
        category: shoppingCategory,
        location
      };
    }
    saveJSON(SHOPPING_KEY, shoppingItems);
    editingShoppingId = null;
    switchTab("shopping");
    showToast("已更新購物清單");
    return;
  }

  shoppingItems.push({
    id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
    name,
    category: shoppingCategory,
    location
  });

  saveJSON(SHOPPING_KEY, shoppingItems);

  if (shoppingReturnContext === "add-recipe") {
    switchView(addRecipeView, false);
    showToast(`已將「${name}」加入購物清單`);
  } else if (shoppingReturnContext === "recipe-detail") {
    switchView(recipeDetailView, false);
    showToast(`已將「${name}」加入購物清單`);
  } else {
    switchTab("shopping");
  }
});

// 補貨詢問彈窗（冰箱用完/丟棄、食譜點擊食材共用）
function openRestockModal(name, category, source = "fridge") {
  modalContext = { name, category, source };
  modalDesc.textContent = `是否要將「${name}」加入購物清單？`;
  restockModal.classList.add("active");
}

function closeRestockModal() {
  restockModal.classList.remove("active");
}

modalNoBtn.addEventListener("click", () => {
  const src = modalContext?.source || "fridge";
  modalContext = null;
  closeRestockModal();
  if (src === "fridge") {
    switchTab("fridge");
  }
});

modalYesBtn.addEventListener("click", () => {
  const ctx = modalContext;
  modalContext = null;
  closeRestockModal();
  if (ctx) {
    openAddShoppingView({ name: ctx.name, category: ctx.category }, ctx.source);
  }
});
