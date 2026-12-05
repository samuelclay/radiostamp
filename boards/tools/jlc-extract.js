() => {
  const L = (document.querySelector('main') || document.body).innerText
    .split('\n').map((s) => s.trim()).filter(Boolean)
  const out = []
  for (let i = 1; i < L.length && out.length < 9; i++) {
    if (/^C\d{4,}$/.test(L[i]) && !L[i].startsWith('C99')) {
      const pre = /Est/.test(L[i + 5])
      out.push(
        L[i - 1] + ' ' + L[i] + ' ' + L[i + 1][0] + ' s=' + L[i + 4] + ' ' +
        (pre ? 'PRE ' : '') + L[i + 6] + ' [' +
        L[i + 2].replace(/ ROHS/g, '').slice(-60) + ']'
      )
    }
  }
  const c = (L.find((s) => /Search results/.test(s)) || 'no count').replace('Search results', '')
  return decodeURIComponent(location.search) + c + '\n' + out.join('\n')
}
