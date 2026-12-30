// Run npm run build first. Smoke-test the production bundle on loopback only.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'

const sample = [
  'L17110MH1973PLC019786', 'U74999LH2021GOI011282', 'AAA-1234',
  'U62011ZZ2020PTC123456', 'AAA-0000', 'AB-10000',
].join('\n')
const trust = 'This tool validates identifier formats and supported encoded values. It does not confirm issuance, registration or current status with the Ministry of Corporate Affairs (MCA). Historical reference coverage may be incomplete.'
const server = await preview({ preview: { host: '127.0.0.1', port: 4173, open: false } })
const url = server.resolvedUrls.local[0]
let browser
try {
  browser = await chromium.launch(existsSync(chromium.executablePath()) ? {} : { channel: 'chrome' })
  console.log('Browser', browser.version())
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.setDefaultTimeout(5000)
  const errors = []
  const staticFiles = []
  let requests = 0
  let watching = false
  page.on('pageerror', e => errors.push(e.message))
  page.on('console', m => { if (watching) errors.push('Unexpected console message: ' + m.type()) })
  page.on('websocket', () => errors.push('Unexpected websocket'))
  page.on('dialog', async dialog => {
    errors.push('Unexpected dialog')
    await dialog.dismiss()
  })
  page.on('request', r => {
    if (watching || !r.url().startsWith(url)) requests++
    else staticFiles.push(r.url().slice(url.length) || '/')
  })

  await page.goto(url, { waitUntil: 'networkidle' })
  await page.evaluate(() => document.fonts.ready)
  console.log('Initial local requests', staticFiles.join(', '))
  watching = true
  const input = page.getByLabel('Enter identifiers')
  const check = page.getByRole('button', { name: 'Check identifiers' })
  const clear = page.getByRole('button', { name: 'Clear' })
  const load = page.getByRole('button', { name: 'Try sample' })
  const entries = page.locator('tbody, .result-card')
  const filters = page.locator('.filters button')
  const counts = () => page.locator('.filters strong').allTextContents()
  const countText = () => page.locator('output').innerText()
  const shot = name => page.screenshot({ path: 'test-results/' + name + '.png', fullPage: true })
  const focused = locator => locator.evaluate(el => el === document.activeElement)
  const visibleFocus = locator => locator.evaluate(el =>
    el === document.activeElement && el.matches(':focus-visible') && parseFloat(getComputedStyle(el).outlineWidth) >= 2)
  const layout = async () => {
    const overflow = await page.evaluate(() => {
      const nodes = document.querySelectorAll('html, form, button, td, th, .result-card, .identifier, .trust')
      return [...nodes].filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.tagName + '.' + el.className)
    })
    assert.deepEqual(overflow, [])
  }
  const empty = async () => {
    assert.equal(await entries.count(), 0)
    assert.equal(await page.locator('.results').count(), 0)
    assert.equal(await input.inputValue(), '')
    assert.equal(await countText(), '0 identifiers')
    assert.equal(await page.getByRole('alert').count(), 0)
  }

  await empty()
  // Site navigation precedes the form, so the header controls come first in the
  // focus order, then the form controls. Every one must show a visible ring.
  const banner = page.getByRole('banner')
  const header = [
    banner.getByRole('link', { name: 'FILESURE', exact: true }),
    banner.getByRole('button', { name: 'Free Tools' }),
    banner.getByRole('link', { name: 'Pricing' }),
    banner.getByRole('link', { name: 'Open FileSure' }),
  ]
  for (const control of [...header, load, input, clear, check]) {
    await page.keyboard.press('Tab')
    assert(await visibleFocus(control))
  }
  await page.keyboard.press('Enter')
  assert(await focused(input))
  assert.match(await page.getByRole('alert').innerText(), /at least one/)
  assert.equal(await input.getAttribute('aria-describedby'), 'hint input-error')
  assert.equal(await input.evaluate(el => getComputedStyle(el).outlineColor), 'rgb(134, 77, 148)')
  await page.keyboard.press('Enter')
  assert.equal(await input.inputValue(), '\n')
  assert.equal(await page.getByRole('alert').count(), 0)
  await input.fill(' \t \n\n\t')
  await check.click()
  assert(await focused(input))
  assert.equal(await page.getByRole('alert').count(), 1)
  await input.fill('\u00a0\n \t\n\u200b\n\t')
  assert.equal(await countText(), '2 identifiers')
  await check.click()
  assert.equal(await entries.count(), 2)
  await clear.click()
  assert(await focused(input))
  await empty()
  console.log('Initial, focus order, keyboard submit, blank, Unicode and clear passed')

  for (const [width, height] of [[1440,900], [1024,768], [768,1024], [390,844], [360,800]]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => { document.activeElement.blur(); window.scrollTo(0, 0) })
    await layout()
    assert(await check.evaluate(el => el.getBoundingClientRect().bottom <= innerHeight))
    assert.match(await page.locator('.privacy').innerText(), /No MCA registry verification/)
    assert(await page.locator('.privacy').isVisible())
    assert.deepEqual(await page.locator('.example').allTextContents(), ['CIN ' + sample.split('\n')[0], 'LLPIN AAA-1234'])
    await shot('empty-' + width)
    await load.click()
    assert.equal(await input.inputValue(), sample)
    assert.equal(await countText(), '6 identifiers')
    assert.equal(await entries.count(), 0)
    await check.click()
    await page.locator('#results-heading:focus').waitFor()
    assert.equal(await entries.count(), 6)
    assert.equal(await page.locator('table').count(), width >= 960 ? 1 : 0)
    assert.equal(await page.locator('.trust p').innerText(), trust)
    assert.equal(await page.getByRole('complementary').count(), 0)
    assert.equal(await page.locator('thead th[scope=col]').count(), width >= 960 ? 8 : 0)
    assert.equal(await page.locator('article dt').count(), width >= 960 ? 0 : 30)
    assert.deepEqual(await counts(), ['6', '4', '2', '1'])
    assert.equal(await entries.locator('.field-source').count(), 2)
    for (const i of [3, 5]) {
      assert.match(await entries.nth(i).locator('.field-source').innerText(), /fields from input only.*Unverified/)
    }
    assert.equal(await page.locator('#totals').textContent(), '6 checked, 4 valid, 2 invalid, 1 needs review.')
    assert.match(await entries.first().innerText(), /019786/)
    assert.match(await entries.nth(1).innerText(), /Ladakh/)
    assert.match(await entries.nth(2).innerText(), /Not encoded/)
    assert.equal((await entries.nth(2).innerText()).match(/Not applicable/g)?.length, 2)
    assert.equal((await entries.nth(2).innerText()).match(/Not encoded/g)?.length, 2)
    assert.match(await entries.nth(2).innerText(), /Valid format/)
    assert.match(await entries.nth(3).innerText(), /Invalid under supported rules/)
    assert.match(await entries.nth(4).innerText(), /Needs review/)
    assert.match(await entries.nth(5).innerText(), /Invalid format/)
    assert.equal(await entries.nth(5).locator('.warning').count(), 0)
    assert.match(await entries.nth(5).innerText(), /position 4.*position 3/)
    assert.doesNotMatch(await entries.nth(5).innerText(), /Serial/)
    await layout()
    await shot('results-' + width)
    await page.keyboard.press('Tab')
    assert(await visibleFocus(filters.first()))
    await page.keyboard.press('Tab')
    await page.keyboard.press('Space')
    assert.equal(await entries.count(), 4)
    for (const [i, lines] of [[1, [1,2,3,5]], [2, [4,6]], [3, [5]], [0, [1,2,3,4,5,6]]]) {
      await filters.nth(i).click()
      assert.equal(await filters.nth(i).getAttribute('aria-pressed'), 'true')
      assert.deepEqual(await counts(), ['6', '4', '2', '1'])
      const displayed = await page.locator('tbody th, .card-title h3').allInnerTexts()
      assert.deepEqual(displayed.map(v => Number(v.replace('Line ', ''))), lines)
    }
    await input.fill('x'.repeat(100000) + '\n<script>window.testInjected=true</script>')
    assert.equal(await entries.count(), 0)
    await check.click()
    assert.equal(await entries.count(), 2)
    assert.equal((await page.locator('.identifier').first().innerText()).length, 80)
    assert.match(await entries.first().innerText(), /100000/)
    assert.equal((await input.inputValue()).split('\n')[0].length, 100000)
    assert(await input.isEditable())
    assert.match(await entries.last().innerText(), /<script>/)
    assert.equal(await page.evaluate(() => window.testInjected), undefined)
    await layout()
    await clear.click()
    console.log(width + 'px: sample, labels, trust, filters, stale edit, long line, plain text and overflow passed')
  }

  await input.fill('U62011ZZ2099FLC000000\n\nX17A10MH1973PLC01978B\n  abc-12o4\t\nU22211PN1872PTC000006')
  await check.click()
  assert.deepEqual(await counts(), ['4','1','3','1'])
  assert.equal(await entries.first().locator('.issues li').count(), 4)
  assert.equal(await entries.first().locator('.badges span').count(), 2)
  assert.equal(await entries.nth(1).locator('.issues li').count(), 3)
  assert.equal(await entries.nth(2).locator('.identifier').textContent(), '  abc-12o4\t')
  assert.match(await entries.last().innerText(), /Pune jurisdiction/)
  await filters.last().click()
  assert.equal(await entries.count(), 1)
  assert.match(await entries.first().innerText(), /Invalid under supported rules/)
  await input.fill('AAA-1234')
  await check.click()
  await filters.nth(2).click()
  assert.equal(await entries.count(), 0)
  await page.getByRole('button', { name: 'Show all results' }).click()
  assert.equal(await entries.count(), 1)
  console.log('Overlapping warnings, ordered issues, raw text, historical notes and empty filter passed')

  // Exercise the independent release fixtures on both result layouts.
  const submitLines = async (lines, expected) => {
    await input.fill(lines.join('\n'))
    assert.equal(await entries.count(), 0)
    await check.click()
    await page.locator('#results-heading:focus').waitFor()
    assert.deepEqual(await counts(), expected.map(String))
    assert.equal(await entries.count(), expected[0])
    await layout()
  }
  const messages = index => entries.nth(index).locator('.issues li').allTextContents()
  for (const width of [360, 1440]) {
    await page.setViewportSize({width, height: 900})
    await input.fill('AAA-1234\u00a0')
    await page.getByRole('button', { name: 'LLPIN AAA-1234' }).click()
    assert.equal(await input.inputValue(), 'AAA-1234\u00a0\nAAA-1234')
    await check.click()
    assert.deepEqual(await counts(), ['2','1','1','0'])
    assert.match((await messages(0))[0], /non-breaking space \(U\+00A0\) at position 9/)
    await submitLines(['L01631KA2010PTC096843','U74999RJ1856PLC000649','?', 'AAA–1234', 'AAA-１２３４'], [5,2,3,1])
    assert.match((await messages(1))[0], /1856.*unusually early.*MCA/)
    assert.match((await messages(2))[0], /Received 1 character\./)
    assert.match((await messages(3))[0], /ASCII hyphen.*en dash/)
    assert.match((await messages(4))[0], /0–9.*full-width digit/)
    await layout()
    const help = page.getByRole('button', {name: /Why do some fields/})
    await help.focus()
    await page.keyboard.press('Enter')
    assert.equal(await help.getAttribute('aria-expanded'), 'true')
    assert.match(await page.locator('.accordion-panel:visible').innerText(), /Unavailable.*Unresolved[\s\S]*Not encoded.*Not applicable/)
    await page.keyboard.press('Space')
    assert.equal(await help.getAttribute('aria-expanded'), 'false')
    await submitLines(['  l17110mh1973plc019786', '', 'AAA-2020', 'L17110MH1973PLC019786'], [3,3,0,0])
    assert.deepEqual(await page.locator('.identifier').allInnerTexts(),
      ['L17110MH1973PLC019786', 'AAA-2020', 'L17110MH1973PLC019786'])
    assert.deepEqual(await page.locator('tbody th, .card-title h3').evaluateAll(
      nodes => nodes.map(el => Number(el.textContent.replace('Line ', '')))), [1,3,4])
    assert.match(await entries.nth(1).innerText(), /Serial 2020/)
    assert.equal((await entries.nth(1).innerText()).match(/Not encoded/g)?.length, 2)
    await load.click()
    assert.equal(await entries.count(), 0)
    assert.equal(await input.inputValue(), sample)

    await submitLines(['U12345ZZ9999XYZ123456', 'X17A10MH1973PLC01978B', 'U62011ZZ2099FLC000000',
      'AAA-1234BBB-5678', 'U6201KA2020 PTC123456'], [5,0,5,1])
    const domain = await entries.first().innerText()
    for (const label of ['Company','Unlisted','Industry 12345','Registration 123456','Invalid under supported rules','Unavailable']) {
      assert(domain.includes(label), label)
    }
    assert.equal(domain.match(/Unresolved/g)?.length, 2)
    assert.equal((await messages(0)).length, 3)
    assert.match((await messages(0)).join(' '), /ZZ at position 7.*9999 exceeds.*XYZ at position 13/)
    assert.deepEqual((await messages(1)).map(s => Number(/Position (\d+)/.exec(s)[1])), [1,4,21])
    assert.match(await entries.nth(1).innerText(), /Maharashtra\s+(Year\s+)?1973/)
    assert.equal((await messages(2)).length, 4)
    assert.match((await messages(2)).join(' '), /Error.*ZZ.*Error.*2099.*Warning.*FLC.*Warning.*all-zero/)
    assert.equal((await messages(3)).length, 1)
    assert.match((await messages(3))[0], /one identifier per line/i)
    assert.equal((await messages(4)).length, 1)
    assert.match((await messages(4))[0], /whitespace U\+0020 at position 12.*alignment/)
    assert.equal((await entries.nth(4).innerText()).match(/Unavailable/g)?.length, 4)
    await shot('diagnostics-' + width)
    await filters.nth(1).click()
    assert.equal(await entries.count(), 0)
    assert.match(await page.locator('.no-matches').innerText(), /No identifiers match/)
    assert.deepEqual(await counts(), ['5','0','5','1'])
    await page.getByRole('button', {name: 'Show all results'}).click()
    assert.equal(await entries.count(), 5)

    await submitLines(['U85110CT2010SGC022089','U86100TS2023PTC178306','U35105OD2024PTC044956',
      'U74999LH2021GOI011282','U40109UR2001SGC025867','U40101DN2022GOI005707',
      'U46593JK2024PTC016378','L99999MH1863PLC000002','U00000WB1918PLC001406'], [9,9,0,1])
    const states = ['Chhattisgarh','Telangana','Odisha','Ladakh','Uttarakhand',
      'Dadra and Nagar Haveli and Daman and Diu','Jammu and Kashmir','Maharashtra','West Bengal']
    for (const [i,state] of states.entries()) assert((await entries.nth(i).innerText()).includes(state))
    assert.match(await entries.nth(5).innerText(), /Historical Dadra and Nagar Haveli/)
    assert.match((await messages(6))[0], /JK.*Ladakh.*registered location/)
    assert.match(await entries.nth(7).innerText(), /Registration 000002/)
    assert.match(await entries.last().innerText(), /Industry 00000/)

    const unicode = ['AA😀-12O4','AAA–1234','АAA-1234','AAA-１２３４','AAſ-1234','<script>alert(1)</script>']
    await submitLines(unicode, [6,0,6,0])
    assert.deepEqual(await page.locator('.identifier').allTextContents(), unicode)
    assert.match((await messages(0)).join(' '), /Position 3.*U\+1F600.*Position 7/)
    for (const [i,code] of ['2013','0410','FF11','017F'].entries()) {
      assert((await messages(i+1))[0].includes('U+'+code))
    }
    assert.equal(await entries.locator('script').count(), 0)
    await submitLines(['AAA-1234\u200b','AAA-1234\u00a0','AAA-1234\ufeff'], [3,0,3,0])
    for (const [i,code] of ['200B','00A0','FEFF'].entries()) assert((await messages(i))[0].includes('U+'+code))
    console.log(width + 'px: release fixtures B–E and invisible suffixes passed')
  }

  await page.setViewportSize({ width: 1440, height: 900 })
  await input.fill(Array(50).fill('AAA-1234').join('\n'))
  await check.click()
  assert.equal(await entries.count(), 50)
  assert.equal(await page.locator('.pagination').count(), 0)
  await input.fill(Array(51).fill('AAA-1234').join('\n'))
  await check.click()
  await page.locator('#results-heading:focus').waitFor()
  await page.locator('.range').evaluate(el => {
    el.addEventListener('focus', () => { el.dataset.atFocus = el.textContent })
  })
  for (const control of [...await filters.all(), page.getByRole('button', {name:'Next'})]) {
    await page.keyboard.press('Tab')
    assert(await visibleFocus(control))
  }
  await page.keyboard.press('Enter')
  assert.equal(await page.locator('.range').getAttribute('data-at-focus'), 'All · Showing 51–51 of 51')
  assert.equal(await entries.count(), 1)
  assert.equal(await entries.first().locator('th').innerText(), '51')
  await filters.nth(1).click()
  assert.equal(await page.locator('.range').innerText(), 'Valid · Showing 1–50 of 51')
  assert.equal(await entries.first().locator('th').innerText(), '1')
  await input.fill(['', ...Array(50).fill('aaa-0001'), 'AB-10000'].join('\n'))
  await check.click()
  assert.equal(await entries.count(), 50)
  assert.equal(await entries.first().locator('th').innerText(), '2')
  const next = page.getByRole('button', { name: 'Next' })
  const previous = page.getByRole('button', { name: 'Previous' })
  assert(await previous.isDisabled())
  await next.focus()
  await page.keyboard.press('Enter')
  assert.equal(await entries.count(), 1)
  assert.equal(await entries.first().locator('th').innerText(), '52')
  assert(await next.isDisabled())
  assert(await focused(page.locator('.range')))
  await filters.nth(1).click()
  assert.equal(await entries.count(), 50)
  assert.equal(await next.count(), 0)
  await filters.first().click()
  await next.click()
  await previous.click()
  assert.equal(await entries.count(), 50)
  await next.click()
  await input.fill('AAA-1234')
  assert.equal(await entries.count(), 0)
  assert.equal(await next.count(), 0)
  console.log('Duplicates, source lines, 50/51, keyboard paging, filter reset and final-page edit passed')

  // Dispatch a plain-text paste without touching the operating system clipboard.
  const paste = value => input.evaluate((el, value) => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', value)
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  }, value)
  const large = Array(10000).fill('L17110MH1973PLC019786').join('\n')
  await clear.click()
  await paste('AAA-1000\n'.repeat(550))
  assert.equal(await countText(), '550 identifiers')
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.press('Backspace')
  assert.equal(await input.inputValue(), '')
  assert.equal(await countText(), '0 identifiers')
  await check.click()
  assert.equal(await entries.count(), 0)
  assert.equal(await input.inputValue(), '')
  assert(await focused(input))
  console.log('Large paste followed by select-all and deletion cleared the submitted value')
  await input.fill('before\nreplace\nafter')
  await input.evaluate(el => el.setSelectionRange(7, 14))
  await paste(large.slice(0, 5500).replaceAll('\n', '\r\n'))
  assert.equal(await input.inputValue(), 'before\n' + large.slice(0, 5500) + '\nafter')
  for (const [name, data, invalid] of [
    ['valid', large, 0],
    ['malformed', Array(10000).fill('X17A10MH1973PLC01978B').join('\n'), 10000],
  ]) {
    const times = []
    for (let trial = 0; trial <= 3; trial++) {
      await clear.click()
      await empty()
      assert(await focused(input))
      await paste(data)
      assert.equal(await countText(), '10,000 identifiers')
      // Include the results commit, focus transfer, first layout and a subsequent
      // frame with the summary and first row in the viewport. Exclude paste time.
      const ms = await check.evaluate(button => new Promise((resolve, reject) => {
        const start = performance.now()
        button.click()
        let settled = false
        function measure() {
          const onScreen = el => el && el.getBoundingClientRect().top >= 0 &&
            el.getBoundingClientRect().bottom <= innerHeight && el.checkVisibility()
          const ready = document.querySelectorAll('tbody').length === 50 &&
            document.querySelector('.filters strong')?.textContent === '10,000' &&
            onScreen(document.querySelector('.filters')) && onScreen(document.querySelector('tbody'))
          if (ready && settled) return resolve(performance.now() - start)
          if (performance.now() - start > 5000) return reject(Error('Results did not settle'))
          settled = ready
          requestAnimationFrame(measure)
        }
        requestAnimationFrame(measure)
      }))
      if (trial > 0) times.push(Number(ms.toFixed(1)))
      assert.deepEqual(await counts(), invalid ? ['10,000','0','10,000','0'] : ['10,000','10,000','0','0'])
      assert.equal(await page.locator('#totals').textContent(), invalid
        ? '10,000 checked, 0 valid, 10,000 invalid, 0 need review.'
        : '10,000 checked, 10,000 valid, 0 invalid, 0 need review.')
      assert.equal(await entries.count(), 50)
      assert.equal(await page.locator('.pagination span').innerText(), 'Page 1 of 200')
      assert.equal(await entries.locator('.issues li').count(), invalid ? 150 : 0)
      await page.getByRole('button', { name: 'Last page' }).click()
      assert.equal(await entries.last().locator('th').innerText(), '10000')
      assert.equal(await entries.count(), 50)
      assert.equal(await entries.locator('.issues li').count(), invalid ? 150 : 0)
    }
    console.log('10,000 ' + name + ' CINs: Check to settled first page in ms', times)
    assert(Math.max(...times) < 2000)
    // Untimed traversal catches any missing rows or mismatched issues on interior pages.
    await page.getByRole('button', { name: 'First page' }).click()
    const visited = await next.evaluate(async (button, errorCount) => {
      let line = 0
      for (let page = 1; page <= 200; page++) {
        await new Promise(resolve => requestAnimationFrame(resolve))
        const rows = document.querySelectorAll('tbody')
        if (rows.length !== 50) throw Error('Unexpected row count on page ' + page)
        for (const row of rows) {
          if (Number(row.querySelector('th').textContent) !== ++line ||
              row.querySelectorAll('.issues .error').length !== errorCount) {
            throw Error('Incorrect row or issue count at line ' + line)
          }
        }
        if (page < 200) button.click()
      }
      return line
    }, invalid ? 3 : 0)
    assert.equal(visited, 10000)
    console.log(name + ': all 200 pages verified in order')
  }
  await page.setViewportSize({width: 360, height: 800})
  await layout()
  await page.getByRole('button', { name: 'First page' }).click()
  assert.equal(await entries.first().locator('h3').innerText(), 'Line 1')
  const storage = () => page.evaluate(async () => [
    localStorage.length, sessionStorage.length, (await indexedDB.databases()).length,
    (await caches.keys()).length, (await navigator.serviceWorker.getRegistrations()).length,
    document.cookie.length,
  ])
  assert.deepEqual(await storage(), [0,0,0,0,0,0])
  assert.equal(page.url(), url)
  console.log('Unexpected or post-load requests:', requests)
  assert.equal(requests, 0)
  assert.deepEqual(errors, [])
  watching = false
  await page.reload({ waitUntil: 'networkidle' })
  await empty()
  assert.deepEqual(await storage(), [0,0,0,0,0,0])
  assert.deepEqual(errors, [])
  console.log('No action requests, console output, page errors, URL changes or browser storage. Reload empty.')
} finally {
  await browser?.close()
  await server.close()
}
