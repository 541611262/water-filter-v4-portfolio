// 两个"详情"列的解析：最新跟踪记录详情、历史记录详情
//
// 2026-11 起：手写的文字（"2024.9.20 未接""换二级滤芯1套"）一律原样保存为跟踪记录，不再猜哪一条是换芯——
// 换芯和联系记录写在一起时，系统没法准确区分。提醒只看「上次换芯日期」这一列。
// 只有系统自己导出的格式（竖线分隔）和 V3 导出的逗号格式，结构固定、不会认错，才作为换芯记录导入。
import { LEADING_DATE_RE, parseFlexibleDate, type IsoDate } from '../dates.ts'
import { parseAmount, parsePositiveInt } from '../values.ts'

export interface ParsedFollowUp {
  date: IsoDate
  content: string
}

export interface ParsedReplacement {
  date: IsoDate
  filterModel: string
  quantity: number
  cost: number
  operator: string
  notes: string
}

/** 行首是一个能识别的日期 */
function leadingDate(line: string): { date: IsoDate; rest: string } | null {
  const match = LEADING_DATE_RE.exec(line)
  if (!match) return null
  const date = parseFlexibleDate(match[1])
  return date ? { date, rest: match[2]!.trim() } : null
}

/** 分号后面紧跟日期时也算新的一条（"2024.1.5 回访；2024.2.1 上门"） */
const SEMICOLON_BEFORE_DATE_RE = /[;；]\s*(?=(?:\d{4}|\d{2})[.\-/年]\d{1,2}[.\-/月]\d{1,2})/

/**
 * 每条以日期开头；没有日期开头的行是上一条的续行（手写时一句话常被换行断开），接在上一条后面，一个字都不丢。
 * 第一行就没有日期时单独成一条，日期留空。
 */
export function parseFollowUpsCell(text: string): ParsedFollowUp[] {
  const entries: ParsedFollowUp[] = []
  const lines = String(text)
    .split(/\r?\n/)
    .flatMap((line) => line.split(SEMICOLON_BEFORE_DATE_RE))
    .map((line) => line.trim())
    .filter(Boolean)
  for (const line of lines) {
    const dated = leadingDate(line)
    const last = entries[entries.length - 1]
    if (dated) entries.push({ date: dated.date, content: dated.rest })
    else if (last) last.content = last.content ? `${last.content}\n${line}` : line
    else entries.push({ date: '', content: line })
  }
  return entries.filter((e) => e.date || e.content)
}

function replacement(fields: Partial<Record<keyof ParsedReplacement, unknown>>): ParsedReplacement {
  return {
    date: (fields.date as IsoDate) || '',
    filterModel: String(fields.filterModel ?? '').trim(),
    quantity: parsePositiveInt(fields.quantity) ?? 1,
    cost: parseAmount(fields.cost) ?? 0,
    operator: String(fields.operator ?? '').trim(),
    notes: String(fields.notes ?? '').trim(),
  }
}

const NUMBER_RE = /^\d+(\.\d+)?$/

/**
 * 系统导出的换芯记录：日期|型号|数量|费用|操作人|备注；V3 导出的：日期,型号,数量,费用,备注,操作人。
 * 结构对不上的（手写文字）返回 null，由调用方当作跟踪记录保存。
 */
export function parseStructuredReplacement(entry: string): ParsedReplacement | null {
  const text = entry.trim()
  if (text.includes('|')) {
    const f = text.split('|').map((s) => s.trim())
    const date = parseFlexibleDate(f[0])
    if (!date || f.length < 3) return null
    return replacement({ date, filterModel: f[1], quantity: f[2], cost: f[3], operator: f[4], notes: f.slice(5).join('|') })
  }
  const f = text.split(',').map((s) => s.trim())
  const date = parseFlexibleDate(f[0])
  if (date && f.length >= 4 && /^\d+$/.test(f[2]!) && (f[3] === '' || NUMBER_RE.test(f[3]!))) {
    return replacement({ date, filterModel: f[1], quantity: f[2], cost: f[3], notes: f[4], operator: f.slice(5).join(',') })
  }
  return null
}

const EMPTY_HISTORY = new Set(['无历史记录', '无'])

/** 以日期开头的竖线记录，但还不到 6 段 */
function isOpenPipeRecord(line: string): boolean {
  const parts = line.split('|')
  return parts.length > 1 && parts.length < 6 && Boolean(parseFlexibleDate(parts[0]!.trim()))
}

/** 历史记录详情：结构化的换芯记录 + 其余文字（按跟踪记录的规则拆成多条） */
export function parseHistoryCell(text: string): { replacements: ParsedReplacement[]; notes: ParsedFollowUp[] } {
  const replacements: ParsedReplacement[] = []
  const rest: string[] = []
  const lines: string[] = []
  // 导出的竖线格式固定 6 段；型号里带换行时一条记录会占多行，先接回去
  for (const line of String(text).split(/\r?\n/)) {
    const last = lines[lines.length - 1]
    if (last !== undefined && isOpenPipeRecord(last) && line.includes('|')) lines[lines.length - 1] = `${last}\n${line}`
    else lines.push(line)
  }
  for (const line of lines) {
    if (EMPTY_HISTORY.has(line.trim())) continue
    const structured = parseStructuredReplacement(line)
    if (structured) replacements.push(structured)
    else rest.push(line)
  }
  return { replacements, notes: parseFollowUpsCell(rest.join('\n')) }
}
