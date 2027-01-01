// What may be written to the keeper of the town, in the part of the notice board that does not go
// away after a day. The page and the town server use the same rules; no drawing in this file.
import { checkNote } from './notices.js'

export const reportKinds = ['不具合', '要望']
export const reportLimit = 200
// What the keeper may write below one of them.
export const replyLimit = 300
// All of them, those of one writer that are still up, new ones in a day, and the time between two.
export const reportsMost = 100, reportsEach = 5, reportsADay = 40, reportPause = 60000

// Line breaks are welcome here, but not empty space or marks that cannot be seen.
export function tidyReport(value) {
  if (typeof value !== 'string' || value.length > 2000) return ''
  return value.normalize('NFC').replace(/\r\n?/g, '\n').replace(/(?!\n)[\p{Cc}\p{Cf}]/gu, '').replace(/\n{3,}/g, '\n\n').trim()
}
export function checkReply(text) {
  if (Array.from(text).length > replyLimit) return replyLimit + '文字以内にしてください'
  return text ? checkNote(text.replace(/\n/g, ' '), replyLimit) : ''
}
// For a text that is already tidy: what is wrong with it, or nothing.
export function checkReport(kind, text) {
  if (!reportKinds.includes(kind)) return '種類を選んでください'
  if (!text) return '内容を書いてください'
  if (Array.from(text).length > reportLimit) return reportLimit + '文字以内にしてください'
  return checkNote(text.replace(/\n/g, ' '), reportLimit)
}
