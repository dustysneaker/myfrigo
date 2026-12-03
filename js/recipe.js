// ==================== DOM 元素（食譜頁面相關） ====================
const recipeListEl = document.getElementById("recipe-list");
const recipeEmptyEl = document.getElementById("recipe-empty-state");
const recipeEmptyTextEl = document.getElementById("recipe-empty-text");
const openAddRecipeBtn = document.getElementById("open-add-recipe-btn");
const recipeSortSelect = document.getElementById("recipe-sort-select");
const openRecipeFilterBtn = document.getElementById("open-recipe-filter-btn");
const recipeFilterBanner = document.getElementById("recipe-filter-banner");
const recipeFilterBannerText = document.getElementById("recipe-filter-banner-text");
const recipeClearFilterBtn = document.getElementById("recipe-clear-filter-btn");

// 食譜食材篩選彈窗
const recipeFilterModal = document.getElementById("recipe-filter-modal");
const closeFilterModalBtn = document.getElementById("close-filter-modal-btn");
const recipeFilterSearchInput = document.getElementById("recipe-filter-search");
const filterSelectedCountEl = document.getElementById("filter-selected-count");
const filterResetSelectionBtn = document.getElementById("filter-reset-selection-btn");
const filterIngredientsPoolEl = document.getElementById("filter-ingredients-pool");
const filterIncludeBtn = document.getElementById("filter-include-btn");
const filterExcludeBtn = document.getElementById("filter-exclude-btn");

// 新增 / 編輯食譜表單
const cancelRecipeAddBtn = document.getElementById("cancel-recipe-add-btn");
const recipeFormTitle = document.getElementById("recipe-form-title");
const addRecipeForm = document.getElementById("add-recipe-form");
const recipePhotoPreview = document.getElementById("recipe-photo-preview");
const recipePhotoInput = document.getElementById("recipe-photo-input");
const clearRecipePhotoBtn = document.getElementById("clear-recipe-photo-btn");
const recipeNameInput = document.getElementById("recipe-name");

const recipeHourMinusBtn = document.getElementById("recipe-hour-minus");
const recipeHourPlusBtn = document.getElementById("recipe-hour-plus");
const recipeHourValueEl = document.getElementById("recipe-hour-value");
const recipeMinMinusBtn = document.getElementById("recipe-min-minus");
const recipeMinPlusBtn = document.getElementById("recipe-min-plus");
const recipeMinValueEl = document.getElementById("recipe-min-value");

const recipeIngredientsListEl = document.getElementById("recipe-ingredients-list");
const recipeIngNameInput = document.getElementById("recipe-ing-name");
const recipeAddIngBtn = document.getElementById("recipe-add-ing-btn");
const recipeIngQtyMinusBtn = document.getElementById("recipe-ing-qty-minus");
const recipeIngQtyPlusBtn = document.getElementById("recipe-ing-qty-plus");
const recipeIngQtyValueEl = document.getElementById("recipe-ing-qty-value");
const recipeIngCategoryBtns = document.querySelectorAll("#recipe-ing-category-grid .pill-option");
const recipeIngErrorEl = document.getElementById("recipe-ing-error");

const recipeSeasoningsListEl = document.getElementById("recipe-seasonings-list");
const recipeSeasoningNameInput = document.getElementById("recipe-seasoning-name");
const recipeAddSeasoningBtn = document.getElementById("recipe-add-seasoning-btn");
const recipeSeasoningErrorEl = document.getElementById("recipe-seasoning-error");

const recipePrepListEl = document.getElementById("recipe-prep-list");
const recipeAddPrepBtn = document.getElementById("recipe-add-prep-btn");
const recipeStepListEl = document.getElementById("recipe-step-list");
const recipeAddStepBtn = document.getElementById("recipe-add-step-btn");
const recipeFormErrorEl = document.getElementById("recipe-form-error");

// 食譜詳情頁
const backRecipeDetailBtn = document.getElementById("back-recipe-detail-btn");
const editRecipeBtn = document.getElementById("edit-recipe-btn");
const deleteRecipeBtn = document.getElementById("delete-recipe-btn");
const recipeDetailIconEl = document.getElementById("recipe-detail-icon");
const recipeDetailNameEl = document.getElementById("recipe-detail-name");
const recipeDetailTimeEl = document.getElementById("recipe-detail-time");
const recipeDetailDoneBadgeEl = document.getElementById("recipe-detail-done-badge");
const recipeDetailIngredientsEl = document.getElementById("recipe-detail-ingredients");
const recipeDetailSeasoningsEl = document.getElementById("recipe-detail-seasonings");
const recipeDetailPrepEl = document.getElementById("recipe-detail-prep");
const recipeDetailStepsEl = document.getElementById("recipe-detail-steps");
const openAddToScheduleBtn = document.getElementById("open-add-to-schedule-btn");
const scheduleDetailActionsEl = document.getElementById("schedule-detail-actions");

// ==================== 食譜狀態變數 ====================
let recipeSort = "name";
let recipeFilterState = {
  mode: "none",
  ingredients: []
};
let modalDraftFilterSelection = [];

let editingRecipeId = null;
let recipeFormReturnTab = "recipe";
let draftRecipePhoto = "";
let draftTimeHours = 0;
let draftTimeMinutes = 0;
let draftIngCategory = "";
let draftIngQuantity = 1;
let draftIngredients = [];
let draftSeasonings = [];
let draftPrepSteps = [""];
let draftCookSteps = [""];

// ==================== 食譜主列表與篩選排序 ====================
function createRecipeIconElement(photoData) {
  const box = document.createElement("div");
  box.className = "food-icon";
  if (photoData) {
    const img = document.createElement("img");
    img.src = photoData;
    img.alt = "食譜照片";
    box.appendChild(img);
  } else {
    box.textContent = "🥗";
  }
  return box;
}

function getFilteredAndSortedRecipes() {
  let list = [...recipes];

  if (recipeFilterState.mode !== "none" && recipeFilterState.ingredients.length > 0) {
    const targetNames = recipeFilterState.ingredients;
    list = list.filter((recipe) => {
      const ingNames = (recipe.ingredients || []).map((i) => i.name.trim());
      if (recipeFilterState.mode === "include") {
        return targetNames.every((t) => ingNames.includes(t));
      } else {
        return !targetNames.some((t) => ingNames.includes(t));
      }
    });
  }

  list.sort((a, b) => {
    switch (recipeSort) {
      case "time-asc": {
        const diff = getRecipeTotalMinutes(a) - getRecipeTotalMinutes(b);
        return diff !== 0 ? diff : a.name.localeCompare(b.name, "zh-Hant");
      }
      case "time-desc": {
        const diff = getRecipeTotalMinutes(b) - getRecipeTotalMinutes(a);
        return diff !== 0 ? diff : a.name.localeCompare(b.name, "zh-Hant");
      }
      case "ing-asc": {
        const diff = (a.ingredients?.length || 0) - (b.ingredients?.length || 0);
        return diff !== 0 ? diff : a.name.localeCompare(b.name, "zh-Hant");
      }
      case "ing-desc": {
        const diff = (b.ingredients?.length || 0) - (a.ingredients?.length || 0);
        return diff !== 0 ? diff : a.name.localeCompare(b.name, "zh-Hant");
      }
      case "done-asc": {
        const diff = (a.completedCount || 0) - (b.completedCount || 0);
        return diff !== 0 ? diff : a.name.localeCompare(b.name, "zh-Hant");
      }
      case "done-desc": {
        const diff = (b.completedCount || 0) - (a.completedCount || 0);
        return diff !== 0 ? diff : a.name.localeCompare(b.name, "zh-Hant");
      }
      case "name":
      default:
        return a.name.localeCompare(b.name, "zh-Hant");
    }
  });

  return list;
}

function renderRecipeView() {
  recipeListEl.innerHTML = "";

  const isFiltering = recipeFilterState.mode !== "none" && recipeFilterState.ingredients.length > 0;
  openRecipeFilterBtn.classList.toggle("active", isFiltering);

  if (isFiltering) {
    recipeFilterBanner.classList.add("show");
    const modeLabel = recipeFilterState.mode === "include" ? "包括" : "不包括";
    recipeFilterBannerText.textContent = `篩選（${modeLabel}）：${recipeFilterState.ingredients.join("、")}`;
  } else {
    recipeFilterBanner.classList.remove("show");
  }

  const displayRecipes = getFilteredAndSortedRecipes();

  if (displayRecipes.length === 0) {
    recipeEmptyEl.style.display = "block";
    recipeEmptyTextEl.innerHTML = isFiltering
      ? "沒有符合目前篩選條件的食譜"
      : '目前還沒有食譜<br />點擊下方 <strong>+</strong> 按鈕建立食譜';
    return;
  }

  recipeEmptyEl.style.display = "none";

  displayRecipes.forEach((recipe) => {
    const card = document.createElement("div");
    card.className = "food-card";
    card.addEventListener("click", () => openRecipeDetailView(recipe.id, "recipe", null));

    const mainBlock = document.createElement("div");
    mainBlock.className = "food-main";

    const iconEl = createRecipeIconElement(recipe.photo);

    const info = document.createElement("div");
    info.className = "food-info";

    const headerRow = document.createElement("div");
    headerRow.className = "food-header";

    const nameEl = document.createElement("span");
    nameEl.className = "food-name";
    nameEl.textContent = recipe.name;
    headerRow.appendChild(nameEl);

    const doneCount = typeof recipe.completedCount === "number" ? recipe.completedCount : 0;
    if (doneCount > 0) {
      const doneBadge = document.createElement("span");
      doneBadge.className = "badge badge-done-count";
      doneBadge.textContent = `已做${doneCount}次`;
      headerRow.appendChild(doneBadge);
    }

    const metaRow = document.createElement("div");
    metaRow.className = "food-expiry";

    const timeBadge = document.createElement("span");
    timeBadge.className = "badge badge-time";
    timeBadge.textContent = `⏱️ ${formatRecipeTime(recipe)}`;

    const ingCount = recipe.ingredients ? recipe.ingredients.length : 0;
    const ingBadge = document.createElement("span");
    ingBadge.className = "badge badge-ing-count";
    ingBadge.textContent = `🥬 ${ingCount} 種食材`;

    metaRow.appendChild(timeBadge);
    metaRow.appendChild(ingBadge);

    info.appendChild(headerRow);
    info.appendChild(metaRow);

    mainBlock.appendChild(iconEl);
    mainBlock.appendChild(info);

    const right = document.createElement("div");
    right.className = "food-right";
    const chevron = document.createElement("span");
    chevron.className = "chevron";
    chevron.textContent = "›";
    right.appendChild(chevron);

    card.appendChild(mainBlock);
    card.appendChild(right);
    recipeListEl.appendChild(card);
  });
}

recipeSortSelect.addEventListener("change", (e) => {
  recipeSort = e.target.value;
  renderRecipeView();
});

recipeClearFilterBtn.addEventListener("click", () => {
  recipeFilterState = { mode: "none", ingredients: [] };
  renderRecipeView();
});

// ==================== 食譜食材篩選彈窗 ====================
function getAllUniqueRecipeIngredients() {
  const map = new Map();
  recipes.forEach((r) => {
    (r.ingredients || []).forEach((ing) => {
      const cleanName = ing.name.trim();
      if (cleanName && !map.has(cleanName)) {
        map.set(cleanName, ing.category);
      }
    });
  });
  return Array.from(map.entries())
    .map(([name, category]) => ({ name, category }))
    .sort((a, b) => a.name.localeCompare(b.name, "zh-Hant"));
}

function renderFilterPool() {
  const keyword = recipeFilterSearchInput.value.trim().toLowerCase();
  const allIngs = getAllUniqueRecipeIngredients();
  const filteredIngs = keyword
    ? allIngs.filter((item) => item.name.toLowerCase().includes(keyword))
    : allIngs;

  filterSelectedCountEl.textContent = `已選擇 ${modalDraftFilterSelection.length} 項`;
  filterIngredientsPoolEl.innerHTML = "";

  if (allIngs.length === 0) {
    filterIngredientsPoolEl.innerHTML = `<span class="empty-inline-text">目前食譜中尚未建立任何食材</span>`;
    return;
  }

  if (filteredIngs.length === 0) {
    filterIngredientsPoolEl.innerHTML = `<span class="empty-inline-text">找不到符合「${keyword}」的食材</span>`;
    return;
  }

  filteredIngs.forEach((item) => {
    const isSelected = modalDraftFilterSelection.includes(item.name);
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = `filter-ing-pill ${isSelected ? "selected" : ""}`;

    const iconSpan = document.createElement("span");
    iconSpan.textContent = categoryIcons[item.category] || "🍽️";

    const textSpan = document.createElement("span");
    textSpan.textContent = item.name;

    pill.appendChild(iconSpan);
    pill.appendChild(textSpan);

    pill.addEventListener("click", () => {
      if (modalDraftFilterSelection.includes(item.name)) {
        modalDraftFilterSelection = modalDraftFilterSelection.filter((n) => n !== item.name);
      } else {
        modalDraftFilterSelection.push(item.name);
      }
      renderFilterPool();
    });

    filterIngredientsPoolEl.appendChild(pill);
  });
}

openRecipeFilterBtn.addEventListener("click", () => {
  modalDraftFilterSelection = [...recipeFilterState.ingredients];
  recipeFilterSearchInput.value = "";
  renderFilterPool();
  recipeFilterModal.classList.add("active");
  recipeFilterSearchInput.focus();
});

closeFilterModalBtn.addEventListener("click", () => {
  recipeFilterModal.classList.remove("active");
});

recipeFilterSearchInput.addEventListener("input", renderFilterPool);

filterResetSelectionBtn.addEventListener("click", () => {
  modalDraftFilterSelection = [];
  renderFilterPool();
});

filterIncludeBtn.addEventListener("click", () => {
  if (modalDraftFilterSelection.length === 0) {
    recipeFilterState = { mode: "none", ingredients: [] };
  } else {
    recipeFilterState = { mode: "include", ingredients: [...modalDraftFilterSelection] };
  }
  recipeFilterModal.classList.remove("active");
  renderRecipeView();
});

filterExcludeBtn.addEventListener("click", () => {
  if (modalDraftFilterSelection.length === 0) {
    recipeFilterState = { mode: "none", ingredients: [] };
  } else {
    recipeFilterState = { mode: "exclude", ingredients: [...modalDraftFilterSelection] };
  }
  recipeFilterModal.classList.remove("active");
  renderRecipeView();
});

// ==================== 新增 / 編輯食譜邏輯 ====================
function renderRecipePhotoPreview() {
  recipePhotoPreview.innerHTML = "";
  if (draftRecipePhoto) {
    const img = document.createElement("img");
    img.src = draftRecipePhoto;
    img.alt = "食譜預覽圖";
    recipePhotoPreview.appendChild(img);
    clearRecipePhotoBtn.style.display = "inline-block";
  } else {
    recipePhotoPreview.textContent = "🥗";
    clearRecipePhotoBtn.style.display = "none";
  }
}

function renderRecipeTimeSteppers() {
  recipeHourValueEl.textContent = `${draftTimeHours} 小時`;
  recipeMinValueEl.textContent = `${draftTimeMinutes} 分`;
}

function renderRecipeIngQuantity() {
  recipeIngQtyValueEl.innerHTML = createFractionHTML(draftIngQuantity);
}

function renderRecipeDraftChips(container, items, isIngredient, onRemove) {
  container.innerHTML = "";
  items.forEach((item, idx) => {
    const chip = document.createElement("div");
    chip.className = "item-chip";
    chip.title = "點擊詢問是否加入購物清單";
    chip.addEventListener("click", () => {
      openRestockModal(item.name, item.category, "add-recipe");
    });

    const icon = document.createElement("span");
    icon.textContent = categoryIcons[item.category] || "🍽️";

    const label = document.createElement("span");
    label.textContent = item.name;

    chip.appendChild(icon);
    chip.appendChild(label);

    if (isIngredient) {
      const qtySpan = document.createElement("span");
      qtySpan.className = "chip-qty";
      const qtyVal = typeof item.quantity === "number" ? item.quantity : 1;
      qtySpan.innerHTML = `× ${createFractionHTML(qtyVal)}`;
      chip.appendChild(qtySpan);
    }

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "chip-remove";
    removeBtn.textContent = "✕";
    removeBtn.setAttribute("aria-label", `移除 ${item.name}`);
    removeBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      onRemove(idx);
    });

    chip.appendChild(removeBtn);
    container.appendChild(chip);
  });
}

function renderNumberedRows(container, listArray, placeholderText) {
  container.innerHTML = "";
  listArray.forEach((val, idx) => {
    const row = document.createElement("div");
    row.className = "numbered-row";

    const seq = document.createElement("span");
    seq.className = "seq-badge";
    seq.textContent = String(idx + 1);

    const input = document.createElement("input");
    input.type = "text";
    input.className = "text-input";
    input.placeholder = placeholderText;
    input.value = val;
    input.addEventListener("input", (e) => {
      listArray[idx] = e.target.value;
    });

    row.appendChild(seq);
    row.appendChild(input);

    if (listArray.length > 1) {
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "row-remove-btn";
      removeBtn.textContent = "✕";
      removeBtn.title = "刪除此項";
      removeBtn.addEventListener("click", () => {
        listArray.splice(idx, 1);
        renderNumberedRows(container, listArray, placeholderText);
      });
      row.appendChild(removeBtn);
    }

    container.appendChild(row);
  });
}

function openAddRecipeView(existingRecipe = null, returnTab = "recipe") {
  addRecipeForm.reset();
  editingRecipeId = existingRecipe ? existingRecipe.id : null;
  recipeFormReturnTab = returnTab;
  recipeFormTitle.textContent = existingRecipe ? "編輯食譜" : "新增食譜";

  draftRecipePhoto = existingRecipe?.photo || "";
  recipeNameInput.value = existingRecipe?.name || "";
  draftTimeHours = existingRecipe?.timeHours || 0;
  draftTimeMinutes = existingRecipe?.timeMinutes || 0;
  draftIngCategory = "";
  draftIngQuantity = 1;
  recipeIngNameInput.value = "";
  recipeSeasoningNameInput.value = "";
  recipeIngCategoryBtns.forEach((b) => b.classList.remove("selected"));

  draftIngredients = existingRecipe
    ? existingRecipe.ingredients.map((i) => ({ ...i, quantity: typeof i.quantity === "number" ? i.quantity : 1 }))
    : [];
  draftSeasonings = existingRecipe ? existingRecipe.seasonings.map((s) => ({ ...s })) : [];
  draftPrepSteps = existingRecipe && existingRecipe.prepSteps.length > 0 ? [...existingRecipe.prepSteps] : [""];
  draftCookSteps = existingRecipe && existingRecipe.cookSteps.length > 0 ? [...existingRecipe.cookSteps] : [""];

  recipeIngErrorEl.style.display = "none";
  recipeSeasoningErrorEl.style.display = "none";
  recipeFormErrorEl.style.display = "none";

  renderRecipePhotoPreview();
  renderRecipeTimeSteppers();
  renderRecipeIngQuantity();
  renderRecipeIngredients();
  renderRecipeSeasonings();
  renderNumberedRows(recipePrepListEl, draftPrepSteps, "例如：番茄切塊、蛋打散...");
  renderNumberedRows(recipeStepListEl, draftCookSteps, "例如：熱鍋下油，炒香蛋液...");

  switchView(addRecipeView, false);
  if (!existingRecipe) {
    recipeNameInput.focus();
  }
}

function renderRecipeIngredients() {
  renderRecipeDraftChips(recipeIngredientsListEl, draftIngredients, true, (idx) => {
    draftIngredients.splice(idx, 1);
    renderRecipeIngredients();
  });
}

function renderRecipeSeasonings() {
  renderRecipeDraftChips(recipeSeasoningsListEl, draftSeasonings, false, (idx) => {
    draftSeasonings.splice(idx, 1);
    renderRecipeSeasonings();
  });
}

openAddRecipeBtn.addEventListener("click", () => openAddRecipeView(null, "recipe"));

cancelRecipeAddBtn.addEventListener("click", () => {
  if (editingRecipeId) {
    openRecipeDetailView(editingRecipeId, recipeDetailReturnTab, currentScheduleEntryId);
  } else {
    switchTab(recipeFormReturnTab);
  }
});

// ==================== 食譜照片放大縮小裁切彈窗 ====================
const recipeCropModal = document.getElementById("recipe-crop-modal");
const closeCropModalBtn = document.getElementById("close-crop-modal-btn");
const cropStageEl = document.getElementById("crop-stage");
const cropPreviewImg = document.getElementById("crop-preview-img");
const cropZoomMinusBtn = document.getElementById("crop-zoom-minus");
const cropZoomSlider = document.getElementById("crop-zoom-slider");
const cropZoomPlusBtn = document.getElementById("crop-zoom-plus");
const cancelCropBtn = document.getElementById("cancel-crop-btn");
const confirmCropBtn = document.getElementById("confirm-crop-btn");

const CROP_STAGE_SIZE = 240;
const CROP_CIRCLE_SIZE = 200;
const CROP_EXPORT_SIZE = 200;

let cropImageObj = null;
let cropBaseScale = 1;
let cropZoom = 1;
let cropOffsetX = 0;
let cropOffsetY = 0;

let isMouseDragging = false;
let dragStartX = 0;
let dragStartY = 0;
let dragStartOffsetX = 0;
let dragStartOffsetY = 0;

let cropTouchMode = null; // 'pan' | 'pinch'
let pinchStartDist = 0;
let pinchStartZoom = 1;

function updateCropPreview() {
  if (!cropImageObj) return;

  const totalScale = cropBaseScale * cropZoom;
  const renderW = cropImageObj.naturalWidth * totalScale;
  const renderH = cropImageObj.naturalHeight * totalScale;

  const maxOffX = Math.max(0, (renderW - CROP_CIRCLE_SIZE) / 2);
  const maxOffY = Math.max(0, (renderH - CROP_CIRCLE_SIZE) / 2);

  cropOffsetX = Math.min(maxOffX, Math.max(-maxOffX, cropOffsetX));
  cropOffsetY = Math.min(maxOffY, Math.max(-maxOffY, cropOffsetY));

  const imgLeft = CROP_STAGE_SIZE / 2 + cropOffsetX - renderW / 2;
  const imgTop = CROP_STAGE_SIZE / 2 + cropOffsetY - renderH / 2;

  cropPreviewImg.style.width = `${renderW}px`;
  cropPreviewImg.style.height = `${renderH}px`;
  cropPreviewImg.style.left = `${imgLeft}px`;
  cropPreviewImg.style.top = `${imgTop}px`;

  cropZoomSlider.value = String(cropZoom);
  const pct = ((cropZoom - 1) / 2) * 100;
  cropZoomSlider.style.background = `linear-gradient(to right, var(--primary) 0%, var(--primary) ${pct}%, #e5e7eb ${pct}%, #e5e7eb 100%)`;
}

function setCropZoom(newZoom) {
  cropZoom = Math.min(3, Math.max(1, Math.round(newZoom * 100) / 100));
  updateCropPreview();
}

function openRecipeCropModal(imgObj) {
  cropImageObj = imgObj;
  cropBaseScale = CROP_CIRCLE_SIZE / Math.min(imgObj.naturalWidth, imgObj.naturalHeight);
  cropZoom = 1;
  cropOffsetX = 0;
  cropOffsetY = 0;
  cropPreviewImg.src = imgObj.src;
  updateCropPreview();
  recipeCropModal.classList.add("active");
}

function closeRecipeCropModal() {
  recipeCropModal.classList.remove("active");
  cropImageObj = null;
  isMouseDragging = false;
  cropTouchMode = null;
}

recipePhotoInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (ev) => {
    const img = new Image();
    img.onload = () => {
      openRecipeCropModal(img);
    };
    img.onerror = () => {
      showToast("照片讀取失敗，請換一張試試");
    };
    img.src = ev.target.result;
  };
  reader.onerror = () => {
    showToast("照片讀取失敗，請換一張試試");
  };
  reader.readAsDataURL(file);
});

// 滑鼠拖曳與滾輪縮放（電腦版）
cropStageEl.addEventListener("mousedown", (e) => {
  if (!cropImageObj) return;
  isMouseDragging = true;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  dragStartOffsetX = cropOffsetX;
  dragStartOffsetY = cropOffsetY;
});

window.addEventListener("mousemove", (e) => {
  if (!isMouseDragging) return;
  cropOffsetX = dragStartOffsetX + (e.clientX - dragStartX);
  cropOffsetY = dragStartOffsetY + (e.clientY - dragStartY);
  updateCropPreview();
});

window.addEventListener("mouseup", () => {
  isMouseDragging = false;
});

cropStageEl.addEventListener("wheel", (e) => {
  if (!cropImageObj) return;
  e.preventDefault();
  const delta = e.deltaY < 0 ? 0.1 : -0.1;
  setCropZoom(cropZoom + delta);
}, { passive: false });

// 單指拖曳與雙指捏合縮放（手機版）
cropStageEl.addEventListener("touchstart", (e) => {
  if (!cropImageObj) return;
  if (e.touches.length === 1) {
    cropTouchMode = "pan";
    dragStartX = e.touches[0].clientX;
    dragStartY = e.touches[0].clientY;
    dragStartOffsetX = cropOffsetX;
    dragStartOffsetY = cropOffsetY;
  } else if (e.touches.length === 2) {
    cropTouchMode = "pinch";
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    pinchStartDist = Math.hypot(dx, dy) || 1;
    pinchStartZoom = cropZoom;
  }
}, { passive: true });

cropStageEl.addEventListener("touchmove", (e) => {
  if (!cropImageObj) return;
  e.preventDefault();
  if (cropTouchMode === "pan" && e.touches.length === 1) {
    cropOffsetX = dragStartOffsetX + (e.touches[0].clientX - dragStartX);
    cropOffsetY = dragStartOffsetY + (e.touches[0].clientY - dragStartY);
    updateCropPreview();
  } else if (cropTouchMode === "pinch" && e.touches.length === 2) {
    const dx = e.touches[0].clientX - e.touches[1].clientX;
    const dy = e.touches[0].clientY - e.touches[1].clientY;
    const currentDist = Math.hypot(dx, dy);
    setCropZoom(pinchStartZoom * (currentDist / pinchStartDist));
  }
}, { passive: false });

cropStageEl.addEventListener("touchend", (e) => {
  if (e.touches.length === 1) {
    cropTouchMode = "pan";
    dragStartX = e.touches[0].clientX;
    dragStartY = e.touches[0].clientY;
    dragStartOffsetX = cropOffsetX;
    dragStartOffsetY = cropOffsetY;
  } else if (e.touches.length === 0) {
    cropTouchMode = null;
  }
});

// 拉桿與 − / + 按鈕控制縮放
cropZoomSlider.addEventListener("input", (e) => {
  setCropZoom(Number(e.target.value));
});

cropZoomMinusBtn.addEventListener("click", () => {
  setCropZoom(cropZoom - 0.2);
});

cropZoomPlusBtn.addEventListener("click", () => {
  setCropZoom(cropZoom + 0.2);
});

closeCropModalBtn.addEventListener("click", closeRecipeCropModal);
cancelCropBtn.addEventListener("click", closeRecipeCropModal);

confirmCropBtn.addEventListener("click", () => {
  if (!cropImageObj) return;

  const totalScale = cropBaseScale * cropZoom;
  const renderW = cropImageObj.naturalWidth * totalScale;
  const renderH = cropImageObj.naturalHeight * totalScale;

  const imgLeft = CROP_STAGE_SIZE / 2 + cropOffsetX - renderW / 2;
  const imgTop = CROP_STAGE_SIZE / 2 + cropOffsetY - renderH / 2;
  const boxLeft = (CROP_STAGE_SIZE - CROP_CIRCLE_SIZE) / 2;
  const boxTop = (CROP_STAGE_SIZE - CROP_CIRCLE_SIZE) / 2;

  const sx = (boxLeft - imgLeft) / totalScale;
  const sy = (boxTop - imgTop) / totalScale;
  const sSize = CROP_CIRCLE_SIZE / totalScale;

  const canvas = document.createElement("canvas");
  canvas.width = CROP_EXPORT_SIZE;
  canvas.height = CROP_EXPORT_SIZE;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(cropImageObj, sx, sy, sSize, sSize, 0, 0, CROP_EXPORT_SIZE, CROP_EXPORT_SIZE);

  draftRecipePhoto = canvas.toDataURL("image/jpeg", 0.85);
  renderRecipePhotoPreview();
  closeRecipeCropModal();
});

clearRecipePhotoBtn.addEventListener("click", () => {
  draftRecipePhoto = "";
  recipePhotoInput.value = "";
  renderRecipePhotoPreview();
});

recipeHourMinusBtn.addEventListener("click", () => {
  if (draftTimeHours > 0) {
    draftTimeHours -= 1;
    renderRecipeTimeSteppers();
  }
});

recipeHourPlusBtn.addEventListener("click", () => {
  draftTimeHours += 1;
  renderRecipeTimeSteppers();
});

recipeMinMinusBtn.addEventListener("click", () => {
  if (draftTimeMinutes >= 5) {
    draftTimeMinutes -= 5;
  } else if (draftTimeHours > 0) {
    draftTimeHours -= 1;
    draftTimeMinutes = 55;
  }
  renderRecipeTimeSteppers();
});

recipeMinPlusBtn.addEventListener("click", () => {
  if (draftTimeMinutes < 55) {
    draftTimeMinutes += 5;
  } else {
    draftTimeHours += 1;
    draftTimeMinutes = 0;
  }
  renderRecipeTimeSteppers();
});

recipeIngQtyMinusBtn.addEventListener("click", () => {
  if (draftIngQuantity > 0.5) {
    draftIngQuantity = Math.round((draftIngQuantity - 0.5) * 2) / 2;
    renderRecipeIngQuantity();
  }
});

recipeIngQtyPlusBtn.addEventListener("click", () => {
  draftIngQuantity = Math.round((draftIngQuantity + 0.5) * 2) / 2;
  renderRecipeIngQuantity();
});

recipeIngCategoryBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    recipeIngCategoryBtns.forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    draftIngCategory = btn.dataset.category;
    recipeIngErrorEl.style.display = "none";
  });
});

function addIngredientToDraft() {
  const name = recipeIngNameInput.value.trim();
  if (!name || !draftIngCategory) {
    recipeIngErrorEl.style.display = "block";
    return;
  }
  draftIngredients.push({ name, category: draftIngCategory, quantity: draftIngQuantity });
  recipeIngNameInput.value = "";
  draftIngQuantity = 1;
  renderRecipeIngQuantity();
  recipeIngErrorEl.style.display = "none";
  renderRecipeIngredients();
  recipeIngNameInput.focus();
}

recipeAddIngBtn.addEventListener("click", addIngredientToDraft);
recipeIngNameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addIngredientToDraft();
  }
});

function addSeasoningToDraft() {
  const name = recipeSeasoningNameInput.value.trim();
  if (!name) {
    recipeSeasoningErrorEl.style.display = "block";
    return;
  }
  draftSeasonings.push({ name, category: "調味" });
  recipeSeasoningNameInput.value = "";
  recipeSeasoningErrorEl.style.display = "none";
  renderRecipeSeasonings();
  recipeSeasoningNameInput.focus();
}

recipeAddSeasoningBtn.addEventListener("click", addSeasoningToDraft);
recipeSeasoningNameInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    addSeasoningToDraft();
  }
});

recipeAddPrepBtn.addEventListener("click", () => {
  draftPrepSteps.push("");
  renderNumberedRows(recipePrepListEl, draftPrepSteps, "例如：番茄切塊、蛋打散...");
  const inputs = recipePrepListEl.querySelectorAll("input");
  inputs[inputs.length - 1]?.focus();
});

recipeAddStepBtn.addEventListener("click", () => {
  draftCookSteps.push("");
  renderNumberedRows(recipeStepListEl, draftCookSteps, "例如：熱鍋下油，炒香蛋液...");
  const inputs = recipeStepListEl.querySelectorAll("input");
  inputs[inputs.length - 1]?.focus();
});

addRecipeForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = recipeNameInput.value.trim();
  if (!name) {
    recipeFormErrorEl.style.display = "block";
    return;
  }

  const cleanPrep = draftPrepSteps.map((s) => s.trim()).filter(Boolean);
  const cleanSteps = draftCookSteps.map((s) => s.trim()).filter(Boolean);
  const existing = editingRecipeId ? recipes.find((r) => r.id === editingRecipeId) : null;

  const recipeObj = {
    id: editingRecipeId || (Date.now().toString() + Math.random().toString(36).slice(2, 6)),
    name,
    photo: draftRecipePhoto,
    timeHours: draftTimeHours,
    timeMinutes: draftTimeMinutes,
    ingredients: draftIngredients,
    seasonings: draftSeasonings,
    prepSteps: cleanPrep,
    cookSteps: cleanSteps,
    completedCount: existing && typeof existing.completedCount === "number" ? existing.completedCount : 0
  };

  if (editingRecipeId) {
    const idx = recipes.findIndex((r) => r.id === editingRecipeId);
    if (idx !== -1) {
      recipes[idx] = recipeObj;
    }
  } else {
    recipes.push(recipeObj);
  }

  saveJSON(RECIPES_KEY, recipes);
  const returnTarget = recipeFormReturnTab || "recipe";
  editingRecipeId = null;
  switchTab(returnTarget);
  if (returnTarget === "schedule") {
    showToast(`已新增食譜「${name}」`);
  }
});

// ==================== 食譜詳情檢視 ====================
function openRecipeDetailView(recipeId, returnTab = "recipe", scheduleEntryId = null) {
  const recipe = recipes.find((r) => r.id === recipeId);
  if (!recipe) return;

  currentRecipeDetailId = recipeId;
  recipeDetailReturnTab = returnTab;
  currentScheduleEntryId = scheduleEntryId;

  recipeDetailNameEl.textContent = recipe.name;
  recipeDetailTimeEl.textContent = `⏱️ ${formatRecipeTime(recipe)}`;

  const doneCount = typeof recipe.completedCount === "number" ? recipe.completedCount : 0;
  if (doneCount > 0) {
    recipeDetailDoneBadgeEl.textContent = `已做${doneCount}次`;
    recipeDetailDoneBadgeEl.style.display = "inline-flex";
  } else {
    recipeDetailDoneBadgeEl.style.display = "none";
  }

  const fromSchedule = Boolean(scheduleEntryId);
  openAddToScheduleBtn.style.display = fromSchedule ? "none" : "block";
  scheduleDetailActionsEl.classList.toggle("active", fromSchedule);

  recipeDetailIconEl.innerHTML = "";
  if (recipe.photo) {
    const img = document.createElement("img");
    img.src = recipe.photo;
    img.alt = recipe.name;
    recipeDetailIconEl.appendChild(img);
  } else {
    recipeDetailIconEl.textContent = "🥗";
  }

  recipeDetailIngredientsEl.innerHTML = "";
  if (!recipe.ingredients || recipe.ingredients.length === 0) {
    recipeDetailIngredientsEl.innerHTML = `<span class="empty-inline-text">未登錄食材</span>`;
  } else {
    recipe.ingredients.forEach((ing) => {
      const chip = document.createElement("div");
      chip.className = "item-chip";
      chip.innerHTML = `<span>${categoryIcons[ing.category] || "🍽️"}</span>`;

      const nameSpan = document.createElement("span");
      nameSpan.textContent = ing.name;
      chip.appendChild(nameSpan);

      const qtySpan = document.createElement("span");
      qtySpan.className = "chip-qty";
      const qtyVal = typeof ing.quantity === "number" ? ing.quantity : 1;
      qtySpan.innerHTML = `× ${createFractionHTML(qtyVal)}`;
      chip.appendChild(qtySpan);

      chip.addEventListener("click", () => {
        openRestockModal(ing.name, ing.category, "recipe-detail");
      });
      recipeDetailIngredientsEl.appendChild(chip);
    });
  }

  recipeDetailSeasoningsEl.innerHTML = "";
  if (!recipe.seasonings || recipe.seasonings.length === 0) {
    recipeDetailSeasoningsEl.innerHTML = `<span class="empty-inline-text">未登錄調味</span>`;
  } else {
    recipe.seasonings.forEach((seas) => {
      const chip = document.createElement("div");
      chip.className = "item-chip";
      chip.innerHTML = `<span>🧂</span>`;
      const nameSpan = document.createElement("span");
      nameSpan.textContent = seas.name;
      chip.appendChild(nameSpan);
      chip.addEventListener("click", () => {
        openRestockModal(seas.name, "調味", "recipe-detail");
      });
      recipeDetailSeasoningsEl.appendChild(chip);
    });
  }

  recipeDetailPrepEl.innerHTML = "";
  if (!recipe.prepSteps || recipe.prepSteps.length === 0) {
    recipeDetailPrepEl.innerHTML = `<span class="empty-inline-text">無準備工作紀錄</span>`;
  } else {
    recipe.prepSteps.forEach((step, idx) => {
      const row = document.createElement("div");
      row.className = "recipe-step-display-item";
      const badge = document.createElement("span");
      badge.className = "seq-badge";
      badge.textContent = String(idx + 1);
      const text = document.createElement("span");
      text.textContent = step;
      row.appendChild(badge);
      row.appendChild(text);
      recipeDetailPrepEl.appendChild(row);
    });
  }

  recipeDetailStepsEl.innerHTML = "";
  if (!recipe.cookSteps || recipe.cookSteps.length === 0) {
    recipeDetailStepsEl.innerHTML = `<span class="empty-inline-text">無烹飪步驟紀錄</span>`;
  } else {
    recipe.cookSteps.forEach((step, idx) => {
      const row = document.createElement("div");
      row.className = "recipe-step-display-item";
      const badge = document.createElement("span");
      badge.className = "seq-badge";
      badge.textContent = String(idx + 1);
      const text = document.createElement("span");
      text.textContent = step;
      row.appendChild(badge);
      row.appendChild(text);
      recipeDetailStepsEl.appendChild(row);
    });
  }

  switchView(recipeDetailView, false);
}

backRecipeDetailBtn.addEventListener("click", () => {
  currentScheduleEntryId = null;
  switchTab(recipeDetailReturnTab || "recipe");
});

editRecipeBtn.addEventListener("click", () => {
  const recipe = recipes.find((r) => r.id === currentRecipeDetailId);
  if (recipe) {
    openAddRecipeView(recipe, recipeDetailReturnTab || "recipe");
  }
});

deleteRecipeBtn.addEventListener("click", () => {
  recipes = recipes.filter((r) => r.id !== currentRecipeDetailId);
  schedules = schedules.filter((s) => s.recipeId !== currentRecipeDetailId);
  saveJSON(RECIPES_KEY, recipes);
  saveJSON(SCHEDULE_KEY, schedules);
  currentRecipeDetailId = null;
  currentScheduleEntryId = null;
  switchTab(recipeDetailReturnTab || "recipe");
});

openAddToScheduleBtn.addEventListener("click", () => {
  const recipe = recipes.find((r) => r.id === currentRecipeDetailId);
  if (!recipe) return;
  openSchedulePickerModal(recipe, null);
});
