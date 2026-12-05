() => {
  // Lists only rows with stock, with the whole description. JLCPCB's
  // "consign" rows (C99...) are parts the customer supplies, so they are
  // skipped.
  const L = (document.querySelector('main') || document.body).innerText
    .split('\n').map((s) => s.trim()).filter(Boolean)
  const out = []
  let seen = 0
  for (let i = 1; i < L.length && out.length < 22; i++) {
    if (/^C\d{4,}$/.test(L[i]) && !L[i].startsWith('C99')) {
      seen++
      const stock = L[i + 4]
      if (!/^[1-9]/.test(stock)) continue
      const pre = /Est/.test(L[i + 5])
      out.push(
        L[i - 1] + ' ' + L[i] + ' ' + L[i + 1][0] + ' s=' + stock + ' ' +
        (pre ? 'PRE ' : '') + L[i + 6] + ' [' +
        L[i + 2].replace(/ ROHS/g, '').slice(-110) + '] ' + L[i + 3]
      )
    }
  }
  const c = (L.find((s) => /Search results/.test(s)) || 'no count').replace('Search results', '')
  return decodeURIComponent(location.search) + c + ' rows=' + seen + '\n' + out.join('\n')
}
