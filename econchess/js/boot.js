(function () {
      try {
        var savedTheme = localStorage.getItem('ec_active_theme');
        if (!savedTheme) {
          var raw = localStorage.getItem('econchess_display_prefs_v2') || localStorage.getItem('econchess_ui_prefs_v1');
          if (raw) {
            var p = JSON.parse(raw);
            if (p && p.theme) savedTheme = p.theme;
          }
        }
        if (savedTheme === 'light') {
          document.documentElement.classList.add('ec-theme-light');
        }
      } catch (e) {}
    })();
