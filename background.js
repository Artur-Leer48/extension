const placements = {
  "detach-active-tab": "default",
  "detach-active-tab-left": "left",
  "detach-active-tab-right": "right",
  "detach-active-tab-up": "up"
};

chrome.commands.onCommand.addListener(async (command) => {
  const placement = placements[command];

  if (!placement) {
    return;
  }

  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });

  if (tab?.id === undefined) {
    return;
  }

  if (placement === "default") {
    await chrome.windows.create({ tabId: tab.id, focused: true });
    return;
  }

  if (placement === "up") {
    await chrome.windows.create({ tabId: tab.id, focused: true, state: "maximized" });
    return;
  }

  const sourceWindow = await chrome.windows.get(tab.windowId);
  const { left, top, width, height } = sourceWindow;

  if (![left, top, width, height].every(Number.isInteger)) {
    await chrome.windows.create({ tabId: tab.id, focused: true });
    return;
  }

  const newWidth = Math.floor(width / 2);
  const newLeft = placement === "left" ? left : left + width - newWidth;

  await chrome.windows.create({
    tabId: tab.id,
    focused: true,
    left: newLeft,
    top,
    width: newWidth,
    height
  });
});
