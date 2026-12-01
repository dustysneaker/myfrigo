// ==================== DOM 元素（我的冰箱相關） ====================
const foodListEl = document.getElementById("food-list");
const emptyStateEl = document.getElementById("empty-state");
const emptyStateTextEl = document.getElementById("empty-state-text");
const openAddBtn = document.getElementById("open-add-btn");

const statUsedEl = document.getElementById("stat-used");
const statExpiringEl = document.getElementById("stat-expiring");
const statTotalEl = document.getElementById("stat-total");
const statTotalPriceEl = document.getElementById("stat-total-price");
const statDiscardedPriceEl = document.getElementById("stat-discarded-price");

const statBtnUsed = document.getElementById("stat-btn-used");
const statBtnExpiring = document.getElementById("stat-btn-expiring");
const statBtnTotal = document.getElementById("stat-btn-total");
const filterChip = document.getElementById("filter-chip");
const filterChipText = document.getElementById("filter-chip-text");
const openFridgeFilterBtn = document.getElementById("open-fridge-filter-btn");
const fridgeFilterBanner = document.getElementById("fridge-filter-banner");
const fridgeFilterBannerText = document.getElementById("fridge-filter-banner-text");
const fridgeClearFilterBtn = document.getElementById("fridge-clear-filter-btn");
const sortSelect = document.getElementById("sort-select");

// 冰箱類別篩選彈窗
const fridgeFilterModal = document.getElementById("fridge-filter-modal");
const closeFridgeFilterModalBtn = document.getElementById("close-fridge-filter-modal-btn");
const fridgeFilterSelectedCountEl = document.getElementById("fridge-filter-selected-count");
const fridgeFilterResetBtn = document.getElementById("fridge-filter-reset-btn");
const fridgeFilterOptionsEl = document.getElementById("fridge-filter-options");
const fridgeFilterCancelBtn = document.getElementById("fridge-filter-cancel-btn");
const fridgeFilterApplyBtn = document.getElementById("fridge-filter-apply-btn");

// 新增冰箱食材頁面
const cancelAddBtn = document.getElementById("cancel-add-btn");
const addForm = document.getElementById("add-form");
const addNameInput = document.getElementById("add-name");
const addCategoryBtns = document.querySelectorAll("#add-category-grid .pill-option");
const addStorageBtns = document.querySelectorAll("#add-storage-grid .pill-option");
const addQtyMinusBtn = document.getElementById("add-qty-minus");
const addQtyPlusBtn = document.getElementById("add-qty-plus");
const addQtyValueEl = document.getElementById("add-qty-value");
const addPriceInput = document.getElementById("add-price");
const addExpiryInput = document.getElementById("add-expiry");
const addExpiryHintEl = document.getElementById("add-expiry-hint");
const addErrorEl = document.getElementById("add-error");

// 食材詳情頁面
const backDetailBtn = document.getElementById("back-detail-btn");
const detailNameInput = document.getElementById("detail-name");
const detailCategoryBtns = document.querySelectorAll("#detail-category-grid .pill-option");
const detailStorageBtns = document.querySelectorAll("#detail-storage-grid .pill-option");
const detailQtyMinusBtn = document.getElementById("detail-qty-minus");
const detailQtyPlusBtn = document.getElementById("detail-qty-plus");
const detailQtyValueEl = document.getElementById("detail-qty-value");
const detailPriceInput = document.getElementById("detail-price");
const detailExpiryInput = document.getElementById("detail-expiry");
const remainingDisplayEl = document.getElementById("remaining-display");
const remainingSlider = document.getElementById("remaining-slider");
const sliderTicksEl = document.getElementById("slider-ticks");
const zeroHintEl = document.getElementById("zero-hint");
const detailErrorEl = document.getElementById("detail-error");
const discardBtn = document.getElementById("discard-btn");
const doneBtn = document.getElementById("done-btn");

// ==================== 冰箱頁面狀態變數 ====================
let currentFilter = "all"; // 'all' | 'used' | 'expiring'
let currentSort = "expiry-asc";
let fridgeCategoryFilter = [];
let modalDraftFridgeCategories = [];

let addCategory = "";
let addStorage = "";
let addQuantity = 1;
let addExpiryManuallyEdited = false;
let pendingShoppingItemId = null;
let addReturnTab = "fridge";

let editingId = null;
let detailCategory = "";
let detailStorage = "";
let detailQuantity = 1;
let detailRemaining = 1;

// ==================== 邏輯函式 ====================
function applyDefaultExpiryIfNeeded() {
  if (!addCategory || !addStorage) return;
  if (addExpiryManuallyEdited && addExpiryInput.value !== "") return;

  const rule = defaultExpiryRules[addCategory]?.[addStorage];
  if (!rule) return;

  addExpiryInput.value = calculateExpiryDate(rule);
  addExpiryHintEl.textContent = rule.label;
  addExpiryHintEl.style.display = "inline";
  addErrorEl.style.display = "none";
}

function getSortedList(list) {
  const copy = [...list];
  copy.sort((a, b) => {
    switch (currentSort) {
      case "expiry-desc":
        return b.expiry.localeCompare(a.expiry);
      case "name":
        return a.name.localeCompare(b.name, "zh-Hant");
      case "storage": {
        const diff = (storageOrder[a.storage] || 99) - (storageOrder[b.storage] || 99);
        return diff !== 0 ? diff : a.expiry.localeCompare(b.expiry);
      }
      case "category": {
        const diff = (categoryOrder[a.category] || 99) - (categoryOrder[b.category] || 99);
        return diff !== 0 ? diff : a.expiry.localeCompare(b.expiry);
      }
      case "expiry-asc":
      default:
        return a.expiry.localeCompare(b.expiry);
    }
  });
  return copy;
}

function renderMainView() {
  ensureCurrentMonthStats();
  foodListEl.innerHTML = "";

  const totalPrice = foods.reduce((sum, item) => {
    return sum + (typeof item.price === "number" ? item.price : 0);
  }, 0);

  const expiringItems = foods.filter((item) => {
    const days = getDaysUntilExpiry(item.expiry);
    return days >= 0 && days <= 3;
  });

  statUsedEl.textContent = String(stats.usedItems.length);
  statExpiringEl.textContent = String(expiringItems.length);
  statTotalEl.textContent = String(foods.length);
  statTotalPriceEl.textContent = `$${totalPrice.toLocaleString()}`;
  statDiscardedPriceEl.textContent = `$${stats.discardedTotal.toLocaleString()}`;

  statBtnUsed.classList.toggle("active-used", currentFilter === "used");
  statBtnExpiring.classList.toggle("active-expiring", currentFilter === "expiring");

  filterChip.classList.remove("used", "expiring");
  if (currentFilter === "used") {
    filterChip.style.display = "inline-flex";
    filterChip.classList.add("used");
    filterChipText.textContent = "本月已使用";
  } else if (currentFilter === "expiring") {
    filterChip.style.display = "inline-flex";
    filterChip.classList.add("expiring");
    filterChipText.textContent = "快到期";
  } else {
    filterChip.style.display = "none";
  }

  const hasCategoryFilter = fridgeCategoryFilter.length > 0;
  openFridgeFilterBtn.classList.toggle("active", hasCategoryFilter);
  if (hasCategoryFilter) {
    fridgeFilterBanner.classList.add("show");
    fridgeFilterBannerText.textContent = `篩選類別：${fridgeCategoryFilter.join("、")}`;
  } else {
    fridgeFilterBanner.classList.remove("show");
  }

  let rawList = foods;
  if (currentFilter === "expiring") {
    rawList = expiringItems;
  } else if (currentFilter === "used") {
    rawList = stats.usedItems;
  }

  if (hasCategoryFilter) {
    rawList = rawList.filter((item) => fridgeCategoryFilter.includes(item.category));
  }

  const displayList = getSortedList(rawList);

  if (displayList.length === 0) {
    emptyStateEl.style.display = "block";
    if (hasCategoryFilter) {
      emptyStateTextEl.innerHTML = "沒有符合篩選類別的食材";
    } else if (currentFilter === "used") {
      emptyStateTextEl.innerHTML = "本月尚未有已使用的食材紀錄";
    } else if (currentFilter === "expiring") {
      emptyStateTextEl.innerHTML = "目前沒有 3 天內快到期的食材";
    } else {
      emptyStateTextEl.innerHTML = '冰箱目前是空的<br />點擊下方 <strong>+</strong> 按鈕新增食材';
    }
    return;
  }

  emptyStateEl.style.display = "none";

  displayList.forEach((item) => {
    const stillInFridge = foods.some((f) => f.id === item.id);
    const card = document.createElement("div");
    card.className = "food-card";

    if (stillInFridge) {
      card.addEventListener("click", () => openDetailView(item.id));
    } else {
      card.classList.add("readonly");
    }

    const mainBlock = document.createElement("div");
    mainBlock.className = "food-main";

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

    const storageEl = document.createElement("span");
    storageEl.className = "badge badge-storage";
    storageEl.textContent = `${storageIcons[item.storage] || ""} ${item.storage}`;

    const qtyEl = document.createElement("span");
    qtyEl.className = "badge badge-qty";
    const remHTML = createFractionHTML(item.remaining);
    if (item.remaining <= 0) {
      qtyEl.textContent = `原數量 ${item.quantity}`;
    } else if (item.remaining < item.quantity) {
      qtyEl.innerHTML = `剩 ${remHTML} / ${item.quantity}`;
    } else {
      qtyEl.innerHTML = `數量 ${remHTML}`;
    }

    header.appendChild(nameEl);
    header.appendChild(storageEl);
    header.appendChild(qtyEl);

    const expiryRow = document.createElement("div");
    expiryRow.className = "food-expiry";
    expiryRow.textContent = `期限：${item.expiry}`;

    info.appendChild(header);
    info.appendChild(expiryRow);

    mainBlock.appendChild(iconEl);
    mainBlock.appendChild(info);

    const right = document.createElement("div");
    right.className = "food-right";

    const statusTag = document.createElement("span");
    if (!stillInFridge || item.remaining <= 0) {
      statusTag.className = "status-tag status-used";
      statusTag.textContent = "已用完";
      right.appendChild(statusTag);
    } else {
      const daysLeft = getDaysUntilExpiry(item.expiry);
      const statusInfo = getStatusInfo(daysLeft);
      statusTag.className = `status-tag ${statusInfo.className}`;
      statusTag.textContent = statusInfo.text;
      right.appendChild(statusTag);

      const chevron = document.createElement("span");
      chevron.className = "chevron";
      chevron.textContent = "›";
      right.appendChild(chevron);
    }

    card.appendChild(mainBlock);
    card.appendChild(right);
    foodListEl.appendChild(card);
  });
}

// 統計按鈕與排序監聽
statBtnUsed.addEventListener("click", () => {
  currentFilter = currentFilter === "used" ? "all" : "used";
  renderMainView();
});

statBtnExpiring.addEventListener("click", () => {
  currentFilter = currentFilter === "expiring" ? "all" : "expiring";
  renderMainView();
});

statBtnTotal.addEventListener("click", () => {
  currentFilter = "all";
  renderMainView();
});

filterChip.addEventListener("click", () => {
  currentFilter = "all";
  renderMainView();
});

sortSelect.addEventListener("change", (e) => {
  currentSort = e.target.value;
  renderMainView();
});

// 冰箱類別篩選彈窗
function renderFridgeFilterOptions() {
  fridgeFilterSelectedCountEl.textContent = `已選擇 ${modalDraftFridgeCategories.length} 類`;
  fridgeFilterOptionsEl.innerHTML = "";

  allCategories.forEach((cat) => {
    const isSelected = modalDraftFridgeCategories.includes(cat);
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = `filter-ing-pill ${isSelected ? "selected" : ""}`;
    pill.innerHTML = `<span>${categoryIcons[cat] || "🍽️"}</span><span>${cat}</span>`;
    pill.addEventListener("click", () => {
      if (modalDraftFridgeCategories.includes(cat)) {
        modalDraftFridgeCategories = modalDraftFridgeCategories.filter((c) => c !== cat);
      } else {
        modalDraftFridgeCategories.push(cat);
      }
      renderFridgeFilterOptions();
    });
    fridgeFilterOptionsEl.appendChild(pill);
  });
}

openFridgeFilterBtn.addEventListener("click", () => {
  modalDraftFridgeCategories = [...fridgeCategoryFilter];
  renderFridgeFilterOptions();
  fridgeFilterModal.classList.add("active");
});

closeFridgeFilterModalBtn.addEventListener("click", () => {
  fridgeFilterModal.classList.remove("active");
});

fridgeFilterCancelBtn.addEventListener("click", () => {
  fridgeFilterModal.classList.remove("active");
});

fridgeFilterResetBtn.addEventListener("click", () => {
  modalDraftFridgeCategories = [];
  renderFridgeFilterOptions();
});

fridgeFilterApplyBtn.addEventListener("click", () => {
  fridgeCategoryFilter = [...modalDraftFridgeCategories];
  fridgeFilterModal.classList.remove("active");
  renderMainView();
});

fridgeClearFilterBtn.addEventListener("click", () => {
  fridgeCategoryFilter = [];
  renderMainView();
});

// 新增冰箱食材頁面
function showAddView() {
  addForm.reset();
  addCategory = "";
  addStorage = "";
  addQuantity = 1;
  addExpiryManuallyEdited = false;
  pendingShoppingItemId = null;
  addReturnTab = "fridge";
  addQtyValueEl.textContent = "1";
  addExpiryHintEl.textContent = "";
  addExpiryHintEl.style.display = "none";
  addCategoryBtns.forEach((b) => b.classList.remove("selected"));
  addStorageBtns.forEach((b) => b.classList.remove("selected"));
  addErrorEl.style.display = "none";

  switchView(addView, false);
  addNameInput.focus();
}

function openAddViewFromShopping(shoppingItem) {
  addForm.reset();
  addCategory = shoppingItem.category;
  addStorage = "";
  addQuantity = 1;
  addExpiryManuallyEdited = false;
  pendingShoppingItemId = shoppingItem.id;
  addReturnTab = "shopping";
  addQtyValueEl.textContent = "1";
  addExpiryHintEl.textContent = "";
  addExpiryHintEl.style.display = "none";

  addNameInput.value = shoppingItem.name;
  addCategoryBtns.forEach((b) => {
    b.classList.toggle("selected", b.dataset.category === addCategory);
  });
  addStorageBtns.forEach((b) => b.classList.remove("selected"));
  addErrorEl.style.display = "none";

  switchView(addView, false);
}

addCategoryBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    addCategoryBtns.forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    addCategory = btn.dataset.category;
    addErrorEl.style.display = "none";
    applyDefaultExpiryIfNeeded();
  });
});

addStorageBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    addStorageBtns.forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    addStorage = btn.dataset.storage;
    addErrorEl.style.display = "none";
    applyDefaultExpiryIfNeeded();
  });
});

addExpiryInput.addEventListener("input", () => {
  if (addExpiryInput.value === "") {
    addExpiryManuallyEdited = false;
    applyDefaultExpiryIfNeeded();
  } else {
    addExpiryManuallyEdited = true;
    addExpiryHintEl.style.display = "none";
  }
});

addQtyMinusBtn.addEventListener("click", () => {
  if (addQuantity > 1) {
    addQuantity -= 1;
    addQtyValueEl.textContent = String(addQuantity);
  }
});

addQtyPlusBtn.addEventListener("click", () => {
  addQuantity += 1;
  addQtyValueEl.textContent = String(addQuantity);
});

openAddBtn.addEventListener("click", showAddView);
cancelAddBtn.addEventListener("click", () => {
  pendingShoppingItemId = null;
  switchTab(addReturnTab);
});

addForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = addNameInput.value.trim();
  const expiry = addExpiryInput.value;
  const priceRaw = addPriceInput.value.trim();
  const hasPrice = priceRaw !== "";
  const priceNum = hasPrice ? Number(priceRaw) : null;

  if (!name || !addCategory || !addStorage || !expiry || (hasPrice && (isNaN(priceNum) || priceNum < 0))) {
    addErrorEl.style.display = "block";
    return;
  }

  foods.push({
    id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
    name,
    category: addCategory,
    storage: addStorage,
    quantity: addQuantity,
    remaining: addQuantity,
    expiry,
    price: priceNum
  });

  saveJSON(STORAGE_KEY, foods);

  if (pendingShoppingItemId) {
    shoppingItems = shoppingItems.filter((s) => s.id !== pendingShoppingItemId);
    saveJSON(SHOPPING_KEY, shoppingItems);
    pendingShoppingItemId = null;
  }

  currentFilter = "all";
  switchTab("fridge");
});

// 食材詳情與剩餘拉桿
function openDetailView(id) {
  const item = foods.find((f) => f.id === id);
  if (!item) return;

  editingId = id;
  detailNameInput.value = item.name;
  detailCategory = item.category;
  detailStorage = item.storage || "冷藏";
  detailQuantity = item.quantity || 1;
  detailRemaining = typeof item.remaining === "number" ? item.remaining : detailQuantity;
  detailPriceInput.value = typeof item.price === "number" ? item.price : "";
  detailExpiryInput.value = item.expiry;
  detailErrorEl.style.display = "none";

  detailCategoryBtns.forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.category === detailCategory);
  });

  detailStorageBtns.forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.storage === detailStorage);
  });

  detailQtyValueEl.textContent = String(detailQuantity);
  updateSliderUI();

  switchView(detailView, false);
}

function handleQuantityReachedZero() {
  const index = foods.findIndex((f) => f.id === editingId);
  if (index === -1) return;

  const name = detailNameInput.value.trim() || foods[index].name;
  const expiry = detailExpiryInput.value || foods[index].expiry;
  const priceRaw = detailPriceInput.value.trim();
  const priceNum = priceRaw !== "" && !isNaN(priceRaw) && Number(priceRaw) >= 0
    ? Number(priceRaw)
    : foods[index].price;

  const finishedItem = {
    ...foods[index],
    name,
    category: detailCategory,
    storage: detailStorage,
    quantity: detailQuantity,
    remaining: 0,
    expiry,
    price: priceNum
  };

  recordUsedItem(finishedItem);
  foods = foods.filter((f) => f.id !== editingId);
  saveJSON(STORAGE_KEY, foods);
  editingId = null;

  openRestockModal(finishedItem.name, finishedItem.category, "fridge");
}

function updateSliderUI() {
  remainingSlider.min = "0";
  remainingSlider.max = String(detailQuantity);
  remainingSlider.step = "0.5";
  remainingSlider.value = String(detailRemaining);

  const percent = detailQuantity > 0 ? (detailRemaining / detailQuantity) * 100 : 0;
  remainingSlider.style.background = `linear-gradient(to right, var(--primary) 0%, var(--primary) ${percent}%, #e5e7eb ${percent}%, #e5e7eb 100%)`;

  remainingDisplayEl.innerHTML = createFractionHTML(detailRemaining);
  const isZero = detailRemaining <= 0;
  remainingDisplayEl.classList.toggle("zero", isZero);
  zeroHintEl.style.display = isZero ? "block" : "none";

  sliderTicksEl.innerHTML = "";
  const stepIncrement = detailQuantity <= 4 ? 0.5 : 1;
  for (let val = 0; val <= detailQuantity + 0.001; val += stepIncrement) {
    const tickVal = Math.round(val * 2) / 2;
    const tickEl = document.createElement("span");
    tickEl.className = "tick-label";
    if (Math.abs(tickVal - detailRemaining) < 0.01) {
      tickEl.classList.add("active");
    }
    tickEl.innerHTML = createFractionHTML(tickVal);
    tickEl.addEventListener("click", () => {
      detailRemaining = tickVal;
      updateSliderUI();
      if (detailRemaining <= 0) {
        handleQuantityReachedZero();
      }
    });
    sliderTicksEl.appendChild(tickEl);
  }
}

detailCategoryBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    detailCategoryBtns.forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    detailCategory = btn.dataset.category;
    detailErrorEl.style.display = "none";
  });
});

detailStorageBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    detailStorageBtns.forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    detailStorage = btn.dataset.storage;
    detailErrorEl.style.display = "none";
  });
});

detailQtyMinusBtn.addEventListener("click", () => {
  if (detailQuantity > 1) {
    const wasFull = Math.abs(detailRemaining - detailQuantity) < 0.01;
    detailQuantity -= 1;
    if (wasFull || detailRemaining > detailQuantity) {
      detailRemaining = detailQuantity;
    }
    detailQtyValueEl.textContent = String(detailQuantity);
    updateSliderUI();
  }
});

detailQtyPlusBtn.addEventListener("click", () => {
  const wasFull = Math.abs(detailRemaining - detailQuantity) < 0.01;
  detailQuantity += 1;
  if (wasFull) {
    detailRemaining = detailQuantity;
  }
  detailQtyValueEl.textContent = String(detailQuantity);
  updateSliderUI();
});

remainingSlider.addEventListener("input", (e) => {
  detailRemaining = Number(e.target.value);
  updateSliderUI();
});

remainingSlider.addEventListener("change", () => {
  if (detailRemaining <= 0) {
    handleQuantityReachedZero();
  }
});

backDetailBtn.addEventListener("click", () => {
  switchTab("fridge");
});

discardBtn.addEventListener("click", () => {
  const targetItem = foods.find((f) => f.id === editingId);
  if (!targetItem) return;

  const itemName = detailNameInput.value.trim() || targetItem.name;
  const itemCategory = detailCategory || targetItem.category;

  if (typeof targetItem.price === "number" && targetItem.price > 0) {
    stats.discardedTotal += targetItem.price;
    saveJSON(STATS_KEY, stats);
  }

  foods = foods.filter((f) => f.id !== editingId);
  saveJSON(STORAGE_KEY, foods);
  editingId = null;

  openRestockModal(itemName, itemCategory, "fridge");
});

doneBtn.addEventListener("click", () => {
  if (detailRemaining <= 0) {
    handleQuantityReachedZero();
    return;
  }

  const index = foods.findIndex((f) => f.id === editingId);
  if (index === -1) return;

  const name = detailNameInput.value.trim();
  const expiry = detailExpiryInput.value;
  const priceRaw = detailPriceInput.value.trim();
  const hasPrice = priceRaw !== "";
  const priceNum = hasPrice ? Number(priceRaw) : null;

  if (!name || !detailCategory || !detailStorage || !expiry || (hasPrice && (isNaN(priceNum) || priceNum < 0))) {
    detailErrorEl.style.display = "block";
    return;
  }

  const originalRemaining = foods[index].remaining;
  const didUseFood = detailRemaining < originalRemaining;

  const updatedItem = {
    ...foods[index],
    name,
    category: detailCategory,
    storage: detailStorage,
    quantity: detailQuantity,
    remaining: detailRemaining,
    expiry,
    price: priceNum
  };

  foods[index] = updatedItem;

  if (didUseFood || stats.usedItems.some((u) => u.id === editingId)) {
    recordUsedItem(updatedItem);
  }

  saveJSON(STORAGE_KEY, foods);
  switchTab("fridge");
});
