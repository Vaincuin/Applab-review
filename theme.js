(function () {
   const root = document.documentElement;
   const toggleBtn = document.getElementById('themeToggle');
   const savedTheme = localStorage.getItem('applab-theme');
   // Apply saved preference or OS preference on load
   const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
   const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
   applyTheme(initialTheme);
   function applyTheme(theme) {
       root.setAttribute('data-theme', theme);
       localStorage.setItem('applab-theme', theme);
       if (toggleBtn) {
           const isDark = theme === 'dark';
           toggleBtn.textContent = isDark ? 'Light Mode' : 'Dark Mode';
           toggleBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
       }
   }
   if (toggleBtn) {
       toggleBtn.addEventListener('click', () => {
           const current = root.getAttribute('data-theme');
           applyTheme(current === 'dark' ? 'light' : 'dark');
       });
   }
})();
