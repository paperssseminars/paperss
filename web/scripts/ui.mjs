import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

// Called by the smoke runner only, against its isolated server and fictional data.
export async function checkUI(base, input) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const page = await browser.newPage({ baseURL: base, reducedMotion: 'reduce' })
    page.setDefaultTimeout(7000)
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    for (const path of ['/', '/seminars', '/about', '/call-for-papers']) {
      await page.goto(path)
      await page.evaluate(() => document.fonts.ready)
      for (const width of [1440, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 844 })
        const actual = await page.evaluate(() => document.documentElement.scrollWidth)
        assert.equal(actual, width, path + ' at ' + width + 'px')
        if (path === '/') {
          const canvas = await page.locator('canvas').boundingBox()
          const event = await page.locator('.event').boundingBox()
          if (width <= 760) assert.ok(event.y + event.height <= canvas.y)
          else assert.ok(canvas.x + canvas.width <= event.x)
        }
      }
    }
    await page.goto('/')
    const canvas = page.locator('canvas')
    await page.waitForFunction(() => document.querySelector('canvas').width !== 300)
    const before = await canvas.screenshot()
    await canvas.press('Enter')
    assert.ok(!before.equals(await canvas.screenshot()), 'Keyboard page turn')
    await page.locator('.menu').click()
    assert.ok(await page.locator('nav').isVisible())
    await page.keyboard.press('Escape')
    assert.ok(!(await page.locator('nav').isVisible()))
    await page.locator('.abstract summary').click()
    assert.ok(await page.locator('.abstract p').isVisible())
    await page.locator('a[href^="/seminars#seminar-"]').click()
    await page.locator('.feature:target').waitFor()
    await page.locator('#archive summary').first().click()
    assert.ok(await page.locator('#archive .extra').first().isVisible())
    await page.goto('/call-for-papers')
    await page.emulateMedia({ media: 'print' })
    assert.ok(!(await page.locator('form').isVisible()))
    assert.ok(await page.locator('.schedule').isVisible())
    await page.emulateMedia({ media: 'screen' })
    const submit = page.locator('button[type="submit"]')
    await submit.click()
    await page.locator('input[name="firstName"]:focus[aria-invalid="true"]').waitFor()
    await page.getByText('Add co-author', { exact: false }).first().click()
    await page.getByText('Remove co-author').click()
    for (const key of [
      'firstName',
      'lastName',
      'email',
      'position',
      'affiliation',
      'title',
      'abstract',
    ]) {
      await page.locator('[name="' + key + '"]').fill(input[key])
    }
    assert.equal(await page.locator('output').textContent(), '500 words')
    for (const field of ['semester', 'format', 'months']) {
      await page.locator('input[name="' + field + '"][value="' + input[field] + '"]').check()
    }
    await page.locator('input[name="months"][value="No preference"]').check()
    assert.equal(await page.locator('input[name="months"]:checked').count(), 1)
    await submit.click()
    await page.getByText('Proposal received').waitFor()
    assert.deepEqual(errors, [])
    console.log('Chrome UI checks passed.')
  } finally {
    await browser.close()
  }
}
