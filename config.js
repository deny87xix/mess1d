// mess1d — конфигурация зеркал.
// servers: серверы сигналинга. Порядок важен: первый — по умолчанию (код без буквы),
//          второй — код с буквой "b", третий — "c" и т.д. Не меняйте порядок у уже
//          выданных кодов/ссылок.
// siteMirrors: адреса, где опубликован этот же сайт (показываются в окне «Зеркала»).
window.MESS1D = {
  servers: [
    { name: 'Render', url: 'https://messenger-rcay.onrender.com' }
    // { name: 'Fly',    url: 'https://mess1d-signal.fly.dev' },
    // { name: 'Koyeb',  url: 'https://mess1d-signal.koyeb.app' },
  ],
  siteMirrors: [
    { name: 'Официальный (medyweru)', url: 'https://medyweru.github.io/messenger/' },
    // { name: 'GitHub Pages',     url: 'https://deny87xix.github.io/mess1d/' },
    // { name: 'Cloudflare Pages', url: 'https://mess1d.pages.dev/' },
    // { name: 'Netlify',          url: 'https://mess1d.netlify.app/' },
    // { name: 'GitLab Pages',     url: 'https://<user>.gitlab.io/mess1d/' },
  ]
};
