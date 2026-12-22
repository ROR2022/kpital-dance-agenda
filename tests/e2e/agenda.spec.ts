import { expect, test } from '@playwright/test'
import { interfaceContent as copy } from '../../config/content'

test('creates and edits device-local agenda data and keeps navigation in the URL', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: copy.home.greeting })).toBeVisible()

  const eventTitle = `Consulta ${Date.now()}`
  await page.getByRole('button', { name: copy.event.add, exact: true }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.getByLabel(copy.event.title).fill(eventTitle)
  await page.getByRole('button', { name: copy.event.create, exact: true }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByText(eventTitle).first()).toBeVisible()

  await page.getByRole('button', { name: copy.navigation.notes }).click()
  await page.getByRole('button', { name: copy.notes.write }).click()
  const noteTitle = `Nota ${Date.now()}`
  await page.getByLabel(copy.notes.titleLabel).fill(noteTitle)
  await page.getByLabel(copy.notes.bodyLabel).fill('Guardada únicamente en este dispositivo.')
  await page.getByRole('button', { name: copy.notes.create, exact: true }).click()
  await expect(page.getByText(noteTitle)).toBeVisible()

  await page.reload()
  await page.getByRole('button', { name: copy.navigation.notes }).click()
  await expect(page.getByText(noteTitle)).toBeVisible()
  await page.getByRole('button', { name: copy.calendar.dayView }).click()
  await expect(page).toHaveURL(/view=day/)
  await page.goBack()
  await expect(page).toHaveURL(/view=month/)
  await expect(page.getByRole('grid')).toBeVisible()
})
