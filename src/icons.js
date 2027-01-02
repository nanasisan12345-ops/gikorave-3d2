const icons = {
  seat: 'M5 12V6a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v6M3 10v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6M3 13h18M6 18v3m12-3v3',
  stand: 'M12 16V3m-5 5 5-5 5 5M4 16v4h16v-4',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
  gear: 'M9 4l1-2h4l1 2 3 2 2-.2 2 4-2 2 2 2-2 4-2-.2-3 2-1 2h-4l-1-2-3-2-2 .2-2-4 2-2-2-2 2-4 2 .2zM16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
  full: 'M9 3H3v6m12-6h6v6M9 21H3v-6m12 6h6v-6',
  close: 'M6 6l12 12M18 6L6 18',
  moon: 'M21 14A9.25 9.25 0 0 1 10 3a9.25 9.25 0 1 0 11 11Z',
  sun: 'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  play: 'M6 4l13 8-13 8z',
  stop: 'M6 6h12v12H6z',
  pause: 'M8 5v14m8-14v14',
  down: 'M5 9l7 7 7-7',
  chat: 'M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-6 4v-4a2 2 0 0 1-1-2V6a2 2 0 0 1 2-2ZM7 9h10M7 13h6',
  up: 'M5 15l7-7 7 7',
  send: 'M3 4l18 8-18 8 3-8zM6 12h14',
  eye: 'M2 12q4.5-7 10-7t10 7q-4.5 7-10 7T2 12ZM15.2 12a3.2 3.2 0 1 0-6.4 0 3.2 3.2 0 0 0 6.4 0',
  note: 'M9 17V5l11-2v12M9 17a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 0 1 6.6 0m11-2a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 0 1 6.6 0',
  help: 'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3v.1',
  cup: 'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 9h2a3 3 0 0 1 0 6h-2M7 2v2m4-2v2m4-2v2',
}
export function icon(id) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    icons[id] +
    '"/></svg>'
  )
}
