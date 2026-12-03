// ==================== DOM 元素（排程頁面與相關彈窗） ====================
const scheduleModeDayBtn = document.getElementById("schedule-mode-day");
const scheduleModeWeekBtn = document.getElementById("schedule-mode-week");
const unusedExpiringCard = document.getElementById("unused-expiring-card");
const unusedExpiringCountEl = document.getElementById("unused-expiring-count");
const scheduleDayPanel = document.getElementById("schedule-day-panel");
const scheduleWeekPanel = document.getElementById("schedule-week-panel");

const dayPeriodLabel = document.getElementById("day-period-label");
const dayPrevWeekBtn = document.getElementById("day-prev-week-btn");
const dayTodayBtn = document.getElementById("day-today-btn");
const dayNextWeekBtn = document.getElementById("day-next-week-btn");
const dayWeekCircleCard = document.getElementById("day-week-circle-card");
const dayWeekStripEl = document.getElementById("day-week-strip");
const daySelectedTitleEl = document.getElementById("day-selected-title");
const dayMealsContainerEl = document.getElementById("day-meals-container");

const weekPeriodLabel = document.getElementById("week-period-label");
const weekPrevMonthBtn = document.getElementById("week-prev-month-btn");
const weekPrevBtn = document.getElementById("week-prev-btn");
const weekTodayBtn = document.getElementById("week-today-btn");
const weekNextBtn = document.getElementById("week-next-btn");
const weekNextMonthBtn = document.getElementById("week-next-month-btn");
const weekListCardEl = document.getElementById("week-list-card");
const openScheduleAddRecipeBtn = document.getElementById("open-schedule-add-recipe-btn");

// 未使用快到期食材彈窗
const unusedExpiringModal = document.getElementById("unused-expiring-modal");
const closeUnusedExpiringModalBtn = document.getElementById("close-unused-expiring-modal-btn");
const unusedExpiringListEl = document.getElementById("unused-expiring-list");
const closeUnusedExpiringFooterBtn = document.getElementById("close-unused-expiring-footer-btn");

// 加入排程 / 改期彈窗
const addToScheduleModal = document.getElementById("add-to-schedule-modal");
const scheduleModalTitleEl = document.getElementById("schedule-modal-title");
const closeScheduleModalBtn = document.getElementById("close-schedule-modal-btn");
const scheduleModalRecipeName = document.getElementById("schedule-modal-recipe-name");
const scheduleModalDateInput = document.getElementById("schedule-modal-date");
const scheduleMealBtns = document.querySelectorAll("#schedule-meal-grid .pill-option");
const scheduleModalError = document.getElementById("schedule-modal-error");
const cancelScheduleModalBtn = document.getElementById("cancel-schedule-modal-btn");
const confirmScheduleModalBtn = document.getElementById("confirm-schedule-modal-btn");

// 缺少食材提醒彈窗
const missingIngredientsModal = document.getElementById("missing-ingredients-modal");
const closeMissingModalBtn = document.getElementById("close-missing-modal-btn");
const missingSelectedCountEl = document.getElementById("missing-selected-count");
const missingToggleAllBtn = document.getElementById("missing-toggle-all-btn");
const missingIngredientsListEl = document.getElementById("missing-ingredients-list");
const skipMissingBtn = document.getElementById("skip-missing-btn");
const confirmMissingBtn = document.getElementById("confirm-missing-btn");

// 完成料理後詢問移除冰箱食材彈窗（含食譜食材 + 其他未在食譜中的食材）
const removeFridgeModal = document.getElementById("remove-fridge-modal");
const closeRemoveFridgeModalBtn = document.getElementById("close-remove-fridge-modal-btn");
const removeFridgeDescEl = document.getElementById("remove-fridge-desc");
const recipeFridgeSectionEl = document.getElementById("recipe-fridge-section");
const removeFridgeSelectedCountEl = document.getElementById("remove-fridge-selected-count");
const removeFridgeToggleAllBtn = document.getElementById("remove-fridge-toggle-all-btn");
const removeFridgeListEl = document.getElementById("remove-fridge-list");
const extraFridgeSectionEl = document.getElementById("extra-fridge-section");
const extraFridgeSelectedCountEl = document.getElementById("extra-fridge-selected-count");
const extraFridgeListEl = document.getElementById("extra-fridge-list");
const skipRemoveFridgeBtn = document.getElementById("skip-remove-fridge-btn");
const confirmRemoveFridgeBtn = document.getElementById("confirm-remove-fridge-btn");

// 食譜詳情底部的排程專用按鈕（刪除 / 完成 / 改期）
const scheduleDetailDeleteBtn = document.getElementById("schedule-detail-delete-btn");
const scheduleDetailCompleteBtn = document.getElementById("schedule-detail-complete-btn");
const scheduleDetailRescheduleBtn = document.getElementById("schedule-detail-reschedule-btn");

// ==================== 排程狀態變數 ====================
let scheduleMode = "day"; // 'day' | 'week'
let dayViewWeekOffset = 0;
let weekViewAnchorDate = getMondayOfWeek(getTodayMidnight());

let scheduleModalMeal = "早餐";
let rescheduleEntryId = null;
let pendingMissingItems = [];
let pendingRemoveFridgeItems = [];
let pendingExtraFridgeItems = [];
let lastCompletedToastMsg = "";

// ==================== 未使用快到期的食材計算與彈窗 ====================
function getUnusedExpiringIngredients() {
  const expiringFridgeItems = foods.filter((item) => {
    if (item.remaining <= 0) return false;
    const days = getDaysUntilExpiry(item.expiry);
    return days >= 0 && days <= 3;
  });

  const scheduledIngNames = new Set();
  schedules.forEach((entry) => {
    const recipe = recipes.find((r) => r.id === entry.recipeId);
    if (!recipe) return;
    (recipe.ingredients || []).forEach((ing) => {
      const clean = ing.name.trim().toLowerCase();
      if (clean) scheduledIngNames.add(clean);
    });
    (recipe.seasonings || []).forEach((seas) => {
      const clean = seas.name.trim().toLowerCase();
      if (clean) scheduledIngNames.add(clean);
    });
  });

  return expiringFridgeItems
    .filter((item) => !scheduledIngNames.has(item.name.trim().toLowerCase()))
    .sort((a, b) => a.expiry.localeCompare(b.expiry));
}

function renderUnusedExpiringCard() {
  const unusedList = getUnusedExpiringIngredients();
  unusedExpiringCountEl.textContent = String(unusedList.length);
  unusedExpiringCountEl.classList.toggle("has-warning", unusedList.length > 0);
}

function openUnusedExpiringModal() {
  const unusedList = getUnusedExpiringIngredients();
  unusedExpiringListEl.innerHTML = "";

  if (unusedList.length === 0) {
    unusedExpiringListEl.innerHTML = `
      <div class="empty-state" style="padding: 28px 12px;">
        <div class="icon" style="font-size: 36px;">🎉</div>
        <p style="font-size: 13px;">目前沒有未使用且快到期的食材！</p>
      </div>
    `;
  } else {
    unusedList.forEach((item) => {
      const row = document.createElement("div");
      row.className = "unused-item-row";

      const left = document.createElement("div");
      left.className = "food-main";
      left.style.gap = "10px";

      const icon = document.createElement("div");
      icon.className = "food-icon";
      icon.style.width = "38px";
      icon.style.height = "38px";
      icon.style.fontSize = "22px";
      icon.style.borderRadius = "10px";
      icon.textContent = categoryIcons[item.category] || "🍽️";

      const info = document.createElement("div");
      info.className = "remove-item-text-group";

      const title = document.createElement("span");
      title.className = "missing-item-name";
      title.textContent = item.name;

      const sub = document.createElement("span");
      sub.className = "remove-item-sub";
      sub.innerHTML = `${item.storage} · 剩 ${createFractionHTML(item.remaining)} · 期限 ${item.expiry}`;

      info.appendChild(title);
      info.appendChild(sub);

      left.appendChild(icon);
      left.appendChild(info);

      const daysLeft = getDaysUntilExpiry(item.expiry);
      const statusInfo = getStatusInfo(daysLeft);
      const tag = document.createElement("span");
      tag.className = `status-tag ${statusInfo.className}`;
      tag.style.fontSize = "12px";
      tag.style.padding = "4px 8px";
      tag.textContent = statusInfo.text;

      row.appendChild(left);
      row.appendChild(tag);
      unusedExpiringListEl.appendChild(row);
    });
  }

  unusedExpiringModal.classList.add("active");
}

unusedExpiringCard.addEventListener("click", openUnusedExpiringModal);
closeUnusedExpiringModalBtn.addEventListener("click", () => {
  unusedExpiringModal.classList.remove("active");
});
closeUnusedExpiringFooterBtn.addEventListener("click", () => {
  unusedExpiringModal.classList.remove("active");
});

// ==================== 排程日 / 週畫面繪製 ====================
function getResolvedScheduleRecipe(entry) {
  const found = recipes.find((r) => r.id === entry.recipeId);
  if (found) {
    return {
      exists: true,
      id: found.id,
      name: found.name,
      photo: found.photo || "",
      timeText: formatRecipeTime(found)
    };
  }
  return {
    exists: false,
    id: entry.recipeId,
    name: entry.recipeName || "已刪除食譜",
    photo: entry.recipePhoto || "",
    timeText: ""
  };
}

function removeScheduleEntry(entryId) {
  schedules = schedules.filter((s) => s.id !== entryId);
  saveJSON(SCHEDULE_KEY, schedules);
  renderScheduleView();
}

function renderScheduleDayView() {
  const today = getTodayMidnight();
  const todayStr = formatDateYYYYMMDD(today);
  const startOfWeek = addDaysToDate(today, dayViewWeekOffset * 7);

  const weekDates = [];
  for (let i = 0; i < 7; i++) {
    weekDates.push(addDaysToDate(startOfWeek, i));
  }

  const weekDateStrs = weekDates.map(formatDateYYYYMMDD);
  if (!weekDateStrs.includes(selectedScheduleDate)) {
    selectedScheduleDate = weekDateStrs[0];
  }

  dayPeriodLabel.textContent = formatPeriodRangeLabel(weekDates);
  dayWeekStripEl.innerHTML = "";

  weekDates.forEach((dObj) => {
    const dStr = formatDateYYYYMMDD(dObj);
    const dayOfWeek = dObj.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isToday = dStr === todayStr;
    const isSelected = dStr === selectedScheduleDate;
    const hasItems = schedules.some((s) => s.date === dStr);

    const col = document.createElement("div");
    col.className = "day-circle-col";

    const wdLabel = document.createElement("span");
    wdLabel.className = `day-weekday-label ${isWeekend ? "weekend" : ""}`;
    wdLabel.textContent = weekdayShortNames[dayOfWeek];

    const circleBtn = document.createElement("button");
    circleBtn.type = "button";
    circleBtn.className = "day-circle-btn";
    if (isWeekend) circleBtn.classList.add("weekend");
    if (isToday) circleBtn.classList.add("today");
    if (isSelected) circleBtn.classList.add("selected");
    circleBtn.textContent = String(dObj.getDate());
    circleBtn.setAttribute("aria-label", `${dObj.getMonth() + 1}月${dObj.getDate()}日`);
    circleBtn.addEventListener("click", () => {
      selectedScheduleDate = dStr;
      renderScheduleDayView();
    });

    const dot = document.createElement("span");
    dot.className = `day-dot-indicator ${hasItems ? "has-items" : ""}`;

    col.appendChild(wdLabel);
    col.appendChild(circleBtn);
    col.appendChild(dot);
    dayWeekStripEl.appendChild(col);
  });

  const selDateObj = parseYYYYMMDD(selectedScheduleDate);
  const selSuffix = selectedScheduleDate === todayStr ? "（今天）" : "";
  daySelectedTitleEl.textContent = `${selDateObj.getMonth() + 1}月${selDateObj.getDate()}日 ${weekdayFullNames[selDateObj.getDay()]}${selSuffix}`;

  dayMealsContainerEl.innerHTML = "";
  mealMeta.forEach((m) => {
    const mealCard = document.createElement("div");
    mealCard.className = "day-meal-card";

    const headerRow = document.createElement("div");
    headerRow.className = "meal-header-row";

    const badge = document.createElement("span");
    badge.className = `meal-badge ${m.badgeClass}`;
    badge.textContent = m.key;
    headerRow.appendChild(badge);
    mealCard.appendChild(headerRow);

    const items = schedules.filter((s) => s.date === selectedScheduleDate && s.meal === m.key);

    if (items.length === 0) {
      const emptyEl = document.createElement("div");
      emptyEl.className = "meal-empty-text";
      emptyEl.textContent = "尚未排程";
      mealCard.appendChild(emptyEl);
    } else {
      const stack = document.createElement("div");
      stack.className = "scheduled-items-stack";

      items.forEach((entry) => {
        const info = getResolvedScheduleRecipe(entry);
        const isCompleted = Boolean(entry.completed);

        const row = document.createElement("div");
        row.className = `scheduled-recipe-row ${isCompleted ? "is-completed" : ""}`;
        if (info.exists) {
          row.addEventListener("click", () => openRecipeDetailView(info.id, "schedule", entry.id));
        }

        const left = document.createElement("div");
        left.className = "scheduled-recipe-left";

        const thumb = document.createElement("div");
        thumb.className = "scheduled-thumb";
        if (info.photo) {
          const img = document.createElement("img");
          img.src = info.photo;
          img.alt = info.name;
          thumb.appendChild(img);
        } else {
          thumb.textContent = "🥗";
        }

        const nameSpan = document.createElement("span");
        nameSpan.className = "scheduled-recipe-name";
        nameSpan.textContent = info.name;

        left.appendChild(thumb);
        left.appendChild(nameSpan);

        if (isCompleted) {
          const doneTag = document.createElement("span");
          doneTag.className = "schedule-done-badge";
          doneTag.textContent = "完成";
          left.appendChild(doneTag);
        }

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "schedule-remove-btn";
        removeBtn.textContent = "✕";
        removeBtn.title = "移除排程";
        removeBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          removeScheduleEntry(entry.id);
        });

        row.appendChild(left);
        row.appendChild(removeBtn);
        stack.appendChild(row);
      });

      mealCard.appendChild(stack);
    }

    dayMealsContainerEl.appendChild(mealCard);
  });
}

function renderScheduleWeekView() {
  const todayStr = formatDateYYYYMMDD(getTodayMidnight());
  const mondayDate = getMondayOfWeek(weekViewAnchorDate);
  weekViewAnchorDate = mondayDate;

  const weekDates = [];
  for (let i = 0; i < 7; i++) {
    weekDates.push(addDaysToDate(mondayDate, i));
  }

  weekPeriodLabel.textContent = formatPeriodRangeLabel(weekDates);
  weekListCardEl.innerHTML = "";

  weekDates.forEach((dObj) => {
    const dStr = formatDateYYYYMMDD(dObj);
    const dayOfWeek = dObj.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    const isToday = dStr === todayStr;

    const dayRow = document.createElement("div");
    dayRow.className = `week-day-row ${isWeekend ? "weekend" : ""}`;

    const dayHeader = document.createElement("div");
    dayHeader.className = "week-day-header";

    const titleSpan = document.createElement("span");
    titleSpan.className = "week-day-title";
    titleSpan.textContent = `${dObj.getMonth() + 1}月${dObj.getDate()}日 ${weekdayFullNames[dayOfWeek]}`;
    dayHeader.appendChild(titleSpan);

    if (isToday) {
      const todayBadge = document.createElement("span");
      todayBadge.className = "week-today-tag";
      todayBadge.textContent = "今天";
      dayHeader.appendChild(todayBadge);
    }

    dayRow.appendChild(dayHeader);

    const mealsStack = document.createElement("div");
    mealsStack.className = "week-meals-stack";

    mealMeta.forEach((m) => {
      const subRow = document.createElement("div");
      subRow.className = "week-meal-subrow";

      const topLine = document.createElement("div");
      const badge = document.createElement("span");
      badge.className = `meal-badge compact ${m.badgeClass}`;
      badge.textContent = m.key;
      topLine.appendChild(badge);
      subRow.appendChild(topLine);

      const items = schedules.filter((s) => s.date === dStr && s.meal === m.key);
      if (items.length === 0) {
        const emptyText = document.createElement("div");
        emptyText.className = "meal-empty-text";
        emptyText.textContent = "尚未排程";
        subRow.appendChild(emptyText);
      } else {
        const chipsBox = document.createElement("div");
        chipsBox.className = "week-recipe-chips";

        items.forEach((entry) => {
          const info = getResolvedScheduleRecipe(entry);
          const isCompleted = Boolean(entry.completed);

          const pill = document.createElement("div");
          pill.className = `week-recipe-pill ${isCompleted ? "is-completed" : ""}`;
          if (info.exists) {
            pill.addEventListener("click", () => openRecipeDetailView(info.id, "schedule", entry.id));
          }

          const label = document.createElement("span");
          label.textContent = info.name;

          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "week-recipe-pill-del";
          delBtn.textContent = "✕";
          delBtn.title = "移除排程";
          delBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            removeScheduleEntry(entry.id);
          });

          pill.appendChild(label);
          if (isCompleted) {
            const doneTag = document.createElement("span");
            doneTag.className = "schedule-done-badge compact";
            doneTag.textContent = "完成";
            pill.appendChild(doneTag);
          }
          pill.appendChild(delBtn);
          chipsBox.appendChild(pill);
        });

        subRow.appendChild(chipsBox);
      }

      mealsStack.appendChild(subRow);
    });

    dayRow.appendChild(mealsStack);
    weekListCardEl.appendChild(dayRow);
  });
}

function renderScheduleView() {
  scheduleModeDayBtn.classList.toggle("active", scheduleMode === "day");
  scheduleModeWeekBtn.classList.toggle("active", scheduleMode === "week");
  renderUnusedExpiringCard();

  if (scheduleMode === "day") {
    scheduleDayPanel.style.display = "block";
    scheduleWeekPanel.style.display = "none";
    renderScheduleDayView();
  } else {
    scheduleDayPanel.style.display = "none";
    scheduleWeekPanel.style.display = "block";
    renderScheduleWeekView();
  }
}

scheduleModeDayBtn.addEventListener("click", () => {
  scheduleMode = "day";
  renderScheduleView();
});

scheduleModeWeekBtn.addEventListener("click", () => {
  scheduleMode = "week";
  renderScheduleView();
});

// 日顯示切換按鈕與左右滑動手勢
dayPrevWeekBtn.addEventListener("click", () => {
  dayViewWeekOffset -= 1;
  renderScheduleDayView();
});

dayNextWeekBtn.addEventListener("click", () => {
  dayViewWeekOffset += 1;
  renderScheduleDayView();
});

dayTodayBtn.addEventListener("click", () => {
  dayViewWeekOffset = 0;
  selectedScheduleDate = formatDateYYYYMMDD(getTodayMidnight());
  renderScheduleDayView();
});

let dayTouchStartX = 0;
let dayTouchStartY = 0;
dayWeekCircleCard.addEventListener("touchstart", (e) => {
  dayTouchStartX = e.changedTouches[0].clientX;
  dayTouchStartY = e.changedTouches[0].clientY;
}, { passive: true });

dayWeekCircleCard.addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - dayTouchStartX;
  const dy = e.changedTouches[0].clientY - dayTouchStartY;
  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    if (dx < 0) {
      dayViewWeekOffset += 1;
    } else {
      dayViewWeekOffset -= 1;
    }
    renderScheduleDayView();
  }
}, { passive: true });

// 週顯示切換按鈕與上下滑動手勢
weekPrevBtn.addEventListener("click", () => {
  weekViewAnchorDate = addDaysToDate(weekViewAnchorDate, -7);
  renderScheduleWeekView();
});

weekNextBtn.addEventListener("click", () => {
  weekViewAnchorDate = addDaysToDate(weekViewAnchorDate, 7);
  renderScheduleWeekView();
});

weekPrevMonthBtn.addEventListener("click", () => {
  weekViewAnchorDate = getMondayOfWeek(addMonthsToDate(weekViewAnchorDate, -1));
  renderScheduleWeekView();
});

weekNextMonthBtn.addEventListener("click", () => {
  weekViewAnchorDate = getMondayOfWeek(addMonthsToDate(weekViewAnchorDate, 1));
  renderScheduleWeekView();
});

weekTodayBtn.addEventListener("click", () => {
  weekViewAnchorDate = getMondayOfWeek(getTodayMidnight());
  renderScheduleWeekView();
});

let weekTouchStartX = 0;
let weekTouchStartY = 0;
let weekTouchStartScrollY = 0;

weekListCardEl.addEventListener("touchstart", (e) => {
  weekTouchStartX = e.changedTouches[0].clientX;
  weekTouchStartY = e.changedTouches[0].clientY;
  weekTouchStartScrollY = window.scrollY;
}, { passive: true });

weekListCardEl.addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - weekTouchStartX;
  const dy = e.changedTouches[0].clientY - weekTouchStartY;
  const docFitsViewport = document.documentElement.scrollHeight <= window.innerHeight + 12;
  const atTop = weekTouchStartScrollY <= 6;
  const atBottom = weekTouchStartScrollY + window.innerHeight >= document.documentElement.scrollHeight - 12;

  if (Math.abs(dy) > 60 && Math.abs(dy) > Math.abs(dx) * 1.4) {
    if (dy < 0 && (docFitsViewport || atBottom)) {
      weekViewAnchorDate = addDaysToDate(weekViewAnchorDate, 7);
      renderScheduleWeekView();
      window.scrollTo({ top: 0, behavior: "instant" });
    } else if (dy > 0 && (docFitsViewport || atTop)) {
      weekViewAnchorDate = addDaysToDate(weekViewAnchorDate, -7);
      renderScheduleWeekView();
    }
  }
}, { passive: true });

// 排程頁面的 + 按鈕跳轉至新增食譜
openScheduleAddRecipeBtn.addEventListener("click", () => {
  openAddRecipeView(null, "schedule");
});

// ==================== 加入排程 / 改期 / 完成扣庫存 ====================
function openSchedulePickerModal(recipe, entryToReschedule = null) {
  rescheduleEntryId = entryToReschedule ? entryToReschedule.id : null;
  scheduleModalTitleEl.textContent = entryToReschedule ? "改期" : "加入排程";
  confirmScheduleModalBtn.textContent = entryToReschedule ? "確認改期" : "加入排程";
  scheduleModalRecipeName.textContent = `食譜：${recipe.name}`;
  scheduleModalDateInput.value = entryToReschedule
    ? entryToReschedule.date
    : (selectedScheduleDate || formatDateYYYYMMDD(getTodayMidnight()));
  scheduleModalMeal = entryToReschedule ? entryToReschedule.meal : "早餐";

  scheduleMealBtns.forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.meal === scheduleModalMeal);
  });
  scheduleModalError.style.display = "none";
  addToScheduleModal.classList.add("active");
}

scheduleDetailDeleteBtn.addEventListener("click", () => {
  if (!currentScheduleEntryId) return;
  schedules = schedules.filter((s) => s.id !== currentScheduleEntryId);
  saveJSON(SCHEDULE_KEY, schedules);
  currentScheduleEntryId = null;
  switchTab("schedule");
  showToast("已將料理移出排程");
});

function buildRemoveFridgeCandidates(recipe) {
  const candidates = [];
  const seen = new Set();

  (recipe.ingredients || []).forEach((ing) => {
    const cleanName = ing.name.trim();
    if (!cleanName) return;
    const norm = cleanName.toLowerCase();
    if (seen.has(norm)) return;

    const matchingFoods = foods.filter(
      (f) => f.remaining > 0 && f.name.trim().toLowerCase() === norm
    );
    if (matchingFoods.length === 0) return;

    seen.add(norm);
    const totalFridgeRemaining = matchingFoods.reduce((sum, f) => sum + f.remaining, 0);
    const defaultQty = typeof ing.quantity === "number" && ing.quantity > 0 ? ing.quantity : 1;

    candidates.push({
      name: cleanName,
      category: ing.category || matchingFoods[0].category || "蔬菜",
      fridgeRemaining: Math.round(totalFridgeRemaining * 2) / 2,
      removeQty: defaultQty,
      checked: true
    });
  });

  return candidates;
}

function buildExtraFridgeCandidates(recipe) {
  const recipeIngNormSet = new Set(
    (recipe.ingredients || [])
      .map((ing) => ing.name.trim().toLowerCase())
      .filter(Boolean)
  );

  const grouped = new Map();
  foods.forEach((f) => {
    if (f.remaining <= 0) return;
    const cleanName = f.name.trim();
    if (!cleanName) return;
    const norm = cleanName.toLowerCase();
    if (recipeIngNormSet.has(norm)) return;

    if (!grouped.has(norm)) {
      grouped.set(norm, {
        name: cleanName,
        category: f.category || "蔬菜",
        fridgeRemaining: f.remaining,
        earliestExpiry: f.expiry
      });
    } else {
      const entry = grouped.get(norm);
      entry.fridgeRemaining += f.remaining;
      if (f.expiry < entry.earliestExpiry) {
        entry.earliestExpiry = f.expiry;
      }
    }
  });

  return Array.from(grouped.values())
    .sort((a, b) => a.earliestExpiry.localeCompare(b.earliestExpiry))
    .map((entry) => {
      const roundedRem = Math.round(entry.fridgeRemaining * 2) / 2;
      return {
        name: entry.name,
        category: entry.category,
        fridgeRemaining: roundedRem,
        removeQty: roundedRem >= 1 ? 1 : 0.5,
        checked: false
      };
    });
}

function renderRemoveFridgeModal() {
  // 1. 食譜中的食材區塊
  if (pendingRemoveFridgeItems.length === 0) {
    recipeFridgeSectionEl.style.display = "none";
  } else {
    recipeFridgeSectionEl.style.display = "block";
    const checkedCount = pendingRemoveFridgeItems.filter((i) => i.checked).length;
    removeFridgeSelectedCountEl.textContent = `已勾選 ${checkedCount} 項`;
    removeFridgeToggleAllBtn.textContent =
      checkedCount === pendingRemoveFridgeItems.length ? "全部取消" : "全部勾選";

    removeFridgeListEl.innerHTML = "";

    pendingRemoveFridgeItems.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = `missing-item-row ${item.checked ? "checked" : ""}`;
      row.addEventListener("click", () => {
        pendingRemoveFridgeItems[idx].checked = !pendingRemoveFridgeItems[idx].checked;
        renderRemoveFridgeModal();
      });

      const left = document.createElement("div");
      left.className = "missing-item-left";

      const checkbox = document.createElement("div");
      checkbox.className = "missing-checkbox-box";
      checkbox.textContent = item.checked ? "✓" : "";

      const iconSpan = document.createElement("span");
      iconSpan.textContent = categoryIcons[item.category] || "🍽️";

      const textGroup = document.createElement("div");
      textGroup.className = "remove-item-text-group";

      const nameEl = document.createElement("span");
      nameEl.className = "missing-item-name";
      nameEl.textContent = item.name;

      const subEl = document.createElement("span");
      subEl.className = "remove-item-sub";
      subEl.innerHTML = `冰箱現有 ${createFractionHTML(item.fridgeRemaining)}`;

      textGroup.appendChild(nameEl);
      textGroup.appendChild(subEl);

      left.appendChild(checkbox);
      left.appendChild(iconSpan);
      left.appendChild(textGroup);

      const stepper = document.createElement("div");
      stepper.className = "stepper mini";
      stepper.addEventListener("click", (e) => e.stopPropagation());

      const minusBtn = document.createElement("button");
      minusBtn.type = "button";
      minusBtn.className = "stepper-btn";
      minusBtn.textContent = "−";
      minusBtn.setAttribute("aria-label", `減少 ${item.name} 移除數量`);
      minusBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (item.removeQty > 0.5) {
          pendingRemoveFridgeItems[idx].removeQty =
            Math.round((item.removeQty - 0.5) * 2) / 2;
          renderRemoveFridgeModal();
        }
      });

      const valSpan = document.createElement("span");
      valSpan.className = "stepper-value";
      valSpan.innerHTML = createFractionHTML(item.removeQty);

      const plusBtn = document.createElement("button");
      plusBtn.type = "button";
      plusBtn.className = "stepper-btn plus";
      plusBtn.textContent = "+";
      plusBtn.setAttribute("aria-label", `增加 ${item.name} 移除數量`);
      plusBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        pendingRemoveFridgeItems[idx].removeQty =
          Math.round((item.removeQty + 0.5) * 2) / 2;
        renderRemoveFridgeModal();
      });

      stepper.appendChild(minusBtn);
      stepper.appendChild(valSpan);
      stepper.appendChild(plusBtn);

      row.appendChild(left);
      row.appendChild(stepper);
      removeFridgeListEl.appendChild(row);
    });
  }

  // 2. 其他未在食譜中的食材區塊（勾選後在下方展開份額加減行）
  if (pendingExtraFridgeItems.length === 0) {
    extraFridgeSectionEl.style.display = "none";
  } else {
    extraFridgeSectionEl.style.display = "block";
    const extraCheckedCount = pendingExtraFridgeItems.filter((i) => i.checked).length;
    extraFridgeSelectedCountEl.textContent = `已勾選 ${extraCheckedCount} 項`;

    extraFridgeListEl.innerHTML = "";

    pendingExtraFridgeItems.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = `extra-fridge-item-card ${item.checked ? "checked" : ""}`;
      card.addEventListener("click", () => {
        pendingExtraFridgeItems[idx].checked = !pendingExtraFridgeItems[idx].checked;
        renderRemoveFridgeModal();
      });

      const topRow = document.createElement("div");
      topRow.className = "extra-fridge-item-top";

      const left = document.createElement("div");
      left.className = "missing-item-left";

      const checkbox = document.createElement("div");
      checkbox.className = "missing-checkbox-box";
      checkbox.textContent = item.checked ? "✓" : "";

      const iconSpan = document.createElement("span");
      iconSpan.textContent = categoryIcons[item.category] || "🍽️";

      const textGroup = document.createElement("div");
      textGroup.className = "remove-item-text-group";

      const extraNameEl = document.createElement("span");
      extraNameEl.className = "missing-item-name";
      extraNameEl.textContent = item.name;

      const extraSubEl = document.createElement("span");
      extraSubEl.className = "remove-item-sub";
      extraSubEl.innerHTML = `冰箱現有 ${createFractionHTML(item.fridgeRemaining)}`;

      textGroup.appendChild(extraNameEl);
      textGroup.appendChild(extraSubEl);

      left.appendChild(checkbox);
      left.appendChild(iconSpan);
      left.appendChild(textGroup);

      const catBadge = document.createElement("span");
      catBadge.className = "badge";
      catBadge.textContent = item.category;

      topRow.appendChild(left);
      topRow.appendChild(catBadge);
      card.appendChild(topRow);

      // 勾選後才在食材下方顯示加減號填寫份額（最小單位 1/2）
      if (item.checked) {
        const stepperRow = document.createElement("div");
        stepperRow.className = "extra-fridge-stepper-row";
        stepperRow.addEventListener("click", (e) => e.stopPropagation());

        const labelEl = document.createElement("span");
        labelEl.className = "extra-stepper-label";
        labelEl.textContent = "扣除份額（單位 1/2）";

        const stepper = document.createElement("div");
        stepper.className = "stepper mini";

        const minusBtn = document.createElement("button");
        minusBtn.type = "button";
        minusBtn.className = "stepper-btn";
        minusBtn.textContent = "−";
        minusBtn.setAttribute("aria-label", `減少 ${item.name} 扣除份額`);
        minusBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          if (item.removeQty > 0.5) {
            pendingExtraFridgeItems[idx].removeQty =
              Math.round((item.removeQty - 0.5) * 2) / 2;
            renderRemoveFridgeModal();
          }
        });

        const valSpan = document.createElement("span");
        valSpan.className = "stepper-value";
        valSpan.innerHTML = createFractionHTML(item.removeQty);

        const plusBtn = document.createElement("button");
        plusBtn.type = "button";
        plusBtn.className = "stepper-btn plus";
        plusBtn.textContent = "+";
        plusBtn.setAttribute("aria-label", `增加 ${item.name} 扣除份額`);
        plusBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          pendingExtraFridgeItems[idx].removeQty =
            Math.round((item.removeQty + 0.5) * 2) / 2;
          renderRemoveFridgeModal();
        });

        stepper.appendChild(minusBtn);
        stepper.appendChild(valSpan);
        stepper.appendChild(plusBtn);

        stepperRow.appendChild(labelEl);
        stepperRow.appendChild(stepper);
        card.appendChild(stepperRow);
      }

      extraFridgeListEl.appendChild(card);
    });
  }
}

function finishCompleteFlowAndGoSchedule(toastText) {
  removeFridgeModal.classList.remove("active");
  pendingRemoveFridgeItems = [];
  pendingExtraFridgeItems = [];
  currentScheduleEntryId = null;
  switchTab("schedule");
  showToast(toastText);
}

scheduleDetailCompleteBtn.addEventListener("click", () => {
  const idx = recipes.findIndex((r) => r.id === currentRecipeDetailId);
  if (idx === -1) return;

  const currentCount = typeof recipes[idx].completedCount === "number" ? recipes[idx].completedCount : 0;
  const nextCount = currentCount + 1;
  recipes[idx].completedCount = nextCount;
  saveJSON(RECIPES_KEY, recipes);

  if (currentScheduleEntryId) {
    const sIdx = schedules.findIndex((s) => s.id === currentScheduleEntryId);
    if (sIdx !== -1) {
      schedules[sIdx].completed = true;
      saveJSON(SCHEDULE_KEY, schedules);
    }
  }

  recipeDetailDoneBadgeEl.textContent = `已做${nextCount}次`;
  recipeDetailDoneBadgeEl.style.display = "inline-flex";

  lastCompletedToastMsg = `已完成「${recipes[idx].name}」（已做${nextCount}次）`;

  const candidates = buildRemoveFridgeCandidates(recipes[idx]);
  const extraCandidates = buildExtraFridgeCandidates(recipes[idx]);

  if (candidates.length > 0 || extraCandidates.length > 0) {
    pendingRemoveFridgeItems = candidates;
    pendingExtraFridgeItems = extraCandidates;
    removeFridgeDescEl.textContent =
      `已完成「${recipes[idx].name}」（已做${nextCount}次）。請確認要從冰箱扣除的食譜食材，並可勾選其他額外使用的食材：`;
    renderRemoveFridgeModal();
    removeFridgeModal.classList.add("active");
  } else {
    finishCompleteFlowAndGoSchedule(lastCompletedToastMsg);
  }
});

removeFridgeToggleAllBtn.addEventListener("click", () => {
  const allChecked = pendingRemoveFridgeItems.every((i) => i.checked);
  pendingRemoveFridgeItems.forEach((i) => {
    i.checked = !allChecked;
  });
  renderRemoveFridgeModal();
});

closeRemoveFridgeModalBtn.addEventListener("click", () => {
  finishCompleteFlowAndGoSchedule(lastCompletedToastMsg);
});

skipRemoveFridgeBtn.addEventListener("click", () => {
  finishCompleteFlowAndGoSchedule(lastCompletedToastMsg);
});

confirmRemoveFridgeBtn.addEventListener("click", () => {
  const selectedItems = [
    ...pendingRemoveFridgeItems.filter((i) => i.checked),
    ...pendingExtraFridgeItems.filter((i) => i.checked)
  ];
  let movedToUsedCount = 0;

  if (selectedItems.length > 0) {
    const idsToRemove = new Set();

    selectedItems.forEach((entry) => {
      const norm = entry.name.trim().toLowerCase();
      let toDeduct = entry.removeQty;

      const matchingIndices = foods
        .map((f, index) => ({ f, index }))
        .filter(({ f }) => !idsToRemove.has(f.id) && f.remaining > 0 && f.name.trim().toLowerCase() === norm)
        .sort((a, b) => a.f.expiry.localeCompare(b.f.expiry));

      for (const { f } of matchingIndices) {
        if (toDeduct <= 0) break;
        const nextRem = Math.round((f.remaining - toDeduct) * 2) / 2;
        if (nextRem <= 0) {
          toDeduct = Math.round((toDeduct - f.remaining) * 2) / 2;
          const finishedItem = { ...f, remaining: 0 };
          recordUsedItem(finishedItem);
          idsToRemove.add(f.id);
          movedToUsedCount += 1;
        } else {
          f.remaining = nextRem;
          toDeduct = 0;
        }
      }
    });

    if (idsToRemove.size > 0) {
      foods = foods.filter((f) => !idsToRemove.has(f.id));
    }
    saveJSON(STORAGE_KEY, foods);
  }

  const msg = movedToUsedCount > 0
    ? `${lastCompletedToastMsg}，已將 ${movedToUsedCount} 項食材移入本月已使用`
    : (selectedItems.length > 0 ? `${lastCompletedToastMsg}，已更新冰箱數量` : lastCompletedToastMsg);

  finishCompleteFlowAndGoSchedule(msg);
});

scheduleDetailRescheduleBtn.addEventListener("click", () => {
  const recipe = recipes.find((r) => r.id === currentRecipeDetailId);
  const entry = schedules.find((s) => s.id === currentScheduleEntryId);
  if (!recipe || !entry) return;
  openSchedulePickerModal(recipe, entry);
});

scheduleMealBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    scheduleMealBtns.forEach((b) => b.classList.remove("selected"));
    btn.classList.add("selected");
    scheduleModalMeal = btn.dataset.meal;
    scheduleModalError.style.display = "none";
  });
});

function closeScheduleModal() {
  rescheduleEntryId = null;
  addToScheduleModal.classList.remove("active");
}

closeScheduleModalBtn.addEventListener("click", closeScheduleModal);
cancelScheduleModalBtn.addEventListener("click", closeScheduleModal);

function computeMissingIngredientsForRecipe(recipe) {
  const fridgeNameSet = new Set(
    foods
      .filter((f) => f.remaining > 0)
      .map((f) => f.name.trim().toLowerCase())
      .filter(Boolean)
  );
  const shoppingNameSet = new Set(
    shoppingItems
      .map((s) => s.name.trim().toLowerCase())
      .filter(Boolean)
  );

  const candidates = [
    ...(recipe.ingredients || []).map((i) => ({ name: i.name.trim(), category: i.category || "蔬菜" })),
    ...(recipe.seasonings || []).map((s) => ({ name: s.name.trim(), category: "調味" }))
  ];

  const seen = new Set();
  const missing = [];

  candidates.forEach((item) => {
    if (!item.name) return;
    const norm = item.name.toLowerCase();
    if (seen.has(norm)) return;
    seen.add(norm);

    if (!fridgeNameSet.has(norm) && !shoppingNameSet.has(norm)) {
      missing.push({
        name: item.name,
        category: item.category,
        checked: true
      });
    }
  });

  return missing;
}

function renderMissingIngredientsModal() {
  const checkedCount = pendingMissingItems.filter((item) => item.checked).length;
  missingSelectedCountEl.textContent = `已勾選 ${checkedCount} 項`;
  missingToggleAllBtn.textContent = checkedCount === pendingMissingItems.length ? "全部取消" : "全部勾選";

  missingIngredientsListEl.innerHTML = "";
  pendingMissingItems.forEach((item, idx) => {
    const row = document.createElement("div");
    row.className = `missing-item-row ${item.checked ? "checked" : ""}`;
    row.addEventListener("click", () => {
      pendingMissingItems[idx].checked = !pendingMissingItems[idx].checked;
      renderMissingIngredientsModal();
    });

    const left = document.createElement("div");
    left.className = "missing-item-left";

    const checkbox = document.createElement("div");
    checkbox.className = "missing-checkbox-box";
    checkbox.textContent = item.checked ? "✓" : "";

    const iconSpan = document.createElement("span");
    iconSpan.textContent = categoryIcons[item.category] || "🍽️";

    const missingNameEl = document.createElement("span");
    missingNameEl.className = "missing-item-name";
    missingNameEl.textContent = item.name;

    left.appendChild(checkbox);
    left.appendChild(iconSpan);
    left.appendChild(missingNameEl);

    const catBadge = document.createElement("span");
    catBadge.className = "badge";
    catBadge.textContent = item.category;

    row.appendChild(left);
    row.appendChild(catBadge);
    missingIngredientsListEl.appendChild(row);
  });
}

confirmScheduleModalBtn.addEventListener("click", () => {
  const recipe = recipes.find((r) => r.id === currentRecipeDetailId);
  if (!recipe) return;
  const chosenDate = scheduleModalDateInput.value;
  if (!chosenDate || !scheduleModalMeal) {
    scheduleModalError.style.display = "block";
    return;
  }

  if (rescheduleEntryId) {
    const idx = schedules.findIndex((s) => s.id === rescheduleEntryId);
    if (idx !== -1) {
      schedules[idx] = {
        ...schedules[idx],
        date: chosenDate,
        meal: scheduleModalMeal
      };
      saveJSON(SCHEDULE_KEY, schedules);
    }

    const today = getTodayMidnight();
    dayViewWeekOffset = 0;
    selectedScheduleDate = formatDateYYYYMMDD(today);
    weekViewAnchorDate = getMondayOfWeek(today);

    closeScheduleModal();
    currentScheduleEntryId = null;
    switchTab("schedule");
    showToast(`已改期至 ${chosenDate} ${scheduleModalMeal}`);
    return;
  }

  schedules.push({
    id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
    date: chosenDate,
    meal: scheduleModalMeal,
    recipeId: recipe.id,
    recipeName: recipe.name,
    recipePhoto: recipe.photo || "",
    completed: false
  });
  saveJSON(SCHEDULE_KEY, schedules);
  selectedScheduleDate = chosenDate;

  closeScheduleModal();

  pendingMissingItems = computeMissingIngredientsForRecipe(recipe);
  if (pendingMissingItems.length > 0) {
    renderMissingIngredientsModal();
    missingIngredientsModal.classList.add("active");
  } else {
    showToast(`已加入排程（${chosenDate} ${scheduleModalMeal}）`);
  }
});

missingToggleAllBtn.addEventListener("click", () => {
  const allChecked = pendingMissingItems.every((i) => i.checked);
  pendingMissingItems.forEach((i) => {
    i.checked = !allChecked;
  });
  renderMissingIngredientsModal();
});

function closeMissingModalAndNotify(addedCount = 0) {
  missingIngredientsModal.classList.remove("active");
  pendingMissingItems = [];
  if (addedCount > 0) {
    showToast(`已加入排程，並將 ${addedCount} 項食材加入購物清單`);
  } else {
    showToast("已加入排程");
  }
}

closeMissingModalBtn.addEventListener("click", () => closeMissingModalAndNotify(0));
skipMissingBtn.addEventListener("click", () => closeMissingModalAndNotify(0));

confirmMissingBtn.addEventListener("click", () => {
  const toAdd = pendingMissingItems.filter((item) => item.checked);
  toAdd.forEach((item) => {
    shoppingItems.push({
      id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
      name: item.name,
      category: item.category,
      location: ""
    });
  });
  if (toAdd.length > 0) {
    saveJSON(SHOPPING_KEY, shoppingItems);
  }
  closeMissingModalAndNotify(toAdd.length);
});
