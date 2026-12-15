// Match the dashboard's desktop viewport to the case study frame.
const dashboardWindow = document.querySelector('.dashboard-window');
if (dashboardWindow) {
  const resize = new ResizeObserver(([entry]) => {
    dashboardWindow.style.setProperty('--demo-scale', entry.contentRect.width / 1440);
  });
  resize.observe(dashboardWindow);
}
