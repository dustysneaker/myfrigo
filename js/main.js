// 禁止 iOS 雙指捏合縮放手勢，維持原生 App 手感
document.addEventListener("gesturestart", (e) => {
  e.preventDefault();
});

// 初次載入渲染
switchTab("fridge");
