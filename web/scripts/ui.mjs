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
          // On phones the façade sits under the tagline, above the next seminar.
          if (width <= 760) assert.ok(canvas.y + canvas.height <= event.y)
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
    // The sample archive only has basic details, so its rows stay compact.
    assert.equal(await page.locator('#archive .archive-row summary').count(), 0)
    // Only the most recent term starts open. An older one opens from its label.
    const older = page.locator('details.term', { hasText: 'European University Institute' })
    assert.ok(
      await page
        .locator('details.term')
        .first()
        .evaluate((term) => term.open),
    )
    assert.ok(!(await page.getByText('European University Institute').isVisible()))
    await older.locator('summary').click()
    await page.getByText('European University Institute').waitFor()
    await page.goto('/call-for-papers')
    await page.emulateMedia({ media: 'print' })
    assert.ok(!(await page.locator('form').isVisible()))
    assert.ok(await page.locator('.schedule').isVisible())
    await page.emulateMedia({ media: 'screen' })
    const submit = page.locator('button[type="submit"]')
    await submit.click()
    await page.locator('input[name="firstName"]:focus[aria-invalid="true"]').waitFor()
    await page.getByText('Add co-author', { exact: false }).first().click()
    await page.locator('input[name="0-firstName"]:focus').waitFor()
    await submit.click()
    await page.locator('input[name="0-firstName"][aria-invalid="true"]').waitFor()
    await page.getByText('Remove co-author').click()
    assert.equal(await page.locator('[id^="0-"]').count(), 0)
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
    assert.equal(await page.locator('output').textContent(), '500 words · Length OK')
    for (const field of ['semester', 'format', 'months']) {
      await page.locator('input[name="' + field + '"][value="' + input[field] + '"]').check()
    }
    await page.locator('input[name="months"][value="No preference"]').check()
    assert.equal(await page.locator('input[name="months"]:checked').count(), 1)
    assert.equal(await page.locator('.error').count(), 0, 'Errors cleared')
    await submit.click()
    await page.getByText('Proposal received').waitFor()
    assert.deepEqual(errors, [])
    console.log('Chrome UI checks passed.')
  } finally {
    await browser.close()
  }
}

// Runs once the demo seminar has moved to the archive with its full details.
export async function checkArchive(base, id) {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const page = await browser.newPage({ baseURL: base })
    page.setDefaultTimeout(7000)
    // Its term is folded, so the permalink has to open it.
    await page.goto('/seminars#seminar-' + id)
    const row = page.locator('#archive #seminar-' + id)
    await row.waitFor()
    assert.ok(!(await row.locator('.extra').isVisible()))
    await row.locator('summary').first().click()
    // The row slides open, so wait for it rather than checking at once.
    await row.locator('.extra').waitFor()
    console.log('Chrome archive checks passed.')
  } finally {
    await browser.close()
  }
}
