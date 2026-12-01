function loadJSON(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (e) {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {}
}

function showToast(msg) {
  const toastEl = document.getElementById("toast");
  if (!toastEl) return;
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2500);
}

function getTodayMidnight() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function getMondayOfWeek(dateObj) {
  const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const day = d.getDay(); // 0=日, 1=一, ..., 6=六
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function addDaysToDate(dateObj, days) {
  return new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate() + days);
}

function addMonthsToDate(dateObj, months) {
  const targetYear = dateObj.getFullYear();
  const targetMonth = dateObj.getMonth() + months;
  const day = dateObj.getDate();
  const firstOfTarget = new Date(targetYear, targetMonth, 1);
  const maxDay = new Date(firstOfTarget.getFullYear(), firstOfTarget.getMonth() + 1, 0).getDate();
  return new Date(firstOfTarget.getFullYear(), firstOfTarget.getMonth(), Math.min(day, maxDay));
}

function parseYYYYMMDD(str) {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function formatDateYYYYMMDD(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatPeriodRangeLabel(dates) {
  if (!dates.length) return "";
  const first = dates[0];
  const last = dates[dates.length - 1];
  const fy = first.getFullYear();
  const fm = first.getMonth() + 1;
  const ly = last.getFullYear();
  const lm = last.getMonth() + 1;

  if (fy === ly && fm === lm) {
    return `${fy}年 ${fm}月`;
  }
  if (fy === ly) {
    return `${fy}年 ${fm}月 - ${lm}月`;
  }
  return `${fy}年${fm}月 - ${ly}年${lm}月`;
}

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function calculateExpiryDate(rule) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();

  if (typeof rule.months === "number" && rule.months !== 0) {
    const totalMonths = month + rule.months;
    const targetYear = year + Math.floor(totalMonths / 12);
    const targetMonth = totalMonths % 12;
    const maxDay = new Date(targetYear, targetMonth + 1, 0).getDate();
    const clampedDay = Math.min(day, maxDay);
    return formatDateYYYYMMDD(new Date(targetYear, targetMonth, clampedDay));
  }

  const days = typeof rule.days === "number" ? rule.days : 0;
  return formatDateYYYYMMDD(new Date(year, month, day + days));
}

function createFractionHTML(val) {
  const rounded = Math.round(val * 2) / 2;
  const whole = Math.floor(rounded);
  const hasHalf = Math.abs(rounded - whole - 0.5) < 0.01;

  if (!hasHalf) {
    return String(whole);
  }

  const fracHTML = `<span class="frac"><span class="frac-num">1</span><span class="frac-den">2</span></span>`;
  if (whole === 0) {
    return fracHTML;
  }
  return `<span class="mixed-frac"><span>${whole}</span>${fracHTML}</span>`;
}

function getDaysUntilExpiry(dateStr) {
  const [year, month, day] = dateStr.split("-").map(Number);
  const expiryDate = new Date(year, month - 1, day);
  const today = getTodayMidnight();
  const diffTime = expiryDate - today;
  return Math.round(diffTime / (1000 * 60 * 60 * 24));
}

function getStatusInfo(daysLeft) {
  if (daysLeft < 0) {
    return { text: `已過期 ${Math.abs(daysLeft)} 天`, className: "status-expired" };
  } else if (daysLeft === 0) {
    return { text: "今天到期", className: "status-soon" };
  } else if (daysLeft <= 3) {
    return { text: `剩 ${daysLeft} 天`, className: "status-soon" };
  } else {
    return { text: `剩 ${daysLeft} 天`, className: "status-fresh" };
  }
}

function formatRecipeTime(recipe) {
  const h = recipe.timeHours || 0;
  const m = recipe.timeMinutes || 0;
  if (h === 0 && m === 0) return "0 分鐘";
  if (h > 0 && m > 0) return `${h} 小時 ${m} 分鐘`;
  if (h > 0) return `${h} 小時`;
  return `${m} 分鐘`;
}

function getRecipeTotalMinutes(recipe) {
  return (recipe.timeHours || 0) * 60 + (recipe.timeMinutes || 0);
}

function resizeImageToDataURL(file, maxSize = 200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let w = img.width;
        let h = img.height;
        if (w > h) {
          if (w > maxSize) {
            h = Math.round((h * maxSize) / w);
            w = maxSize;
          }
        } else {
          if (h > maxSize) {
            w = Math.round((w * maxSize) / h);
            h = maxSize;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
