// 表格行 → 结构化数据（只包含表格中填写了的值，便于重复导入时只更新有内容的字段）
import { parseFlexibleDate,              } from '../dates.js'
import { cellText, normalizePhone, parseBool, parsePositiveInt } from '../values.js'
import { parseFollowUpsCell, parseHistoryCell,                                             } from './cells.js'
import { findHeaderRow, isRowEmpty,                    } from './columns.js'
import { SHEET_FIELDS } from './fields.js'















                     













                        



                                      

                            



/** 客户名称：去掉单元格里的换行和多余空格（"某超市 ⏎（东城店)" → "某超市（东城店)"） */
export function normalizeName(value        )         {
  return value
    .replace(/\s*[\r\n]+\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}





                  

                           



export function parseImportRow(row           , mapping               , rowNumber        , badDates          )            {
  const parsed            = { rowNumber, customer: {}, device: {}, followUps: [], history: [] }

  for (const field of SHEET_FIELDS) {
    for (const column of mapping[field.key] ?? []) {
      const raw = row[column]
      const text = cellText(raw)
      const target = (field.level === 'customer' ? parsed.customer : parsed.device)

      switch (field.type) {
        case 'date': {
          if (!text) break
          const date = parseFlexibleDate(raw)
          if (date) target[field.key] = date
          else badDates.push(`第${rowNumber}行「${field.header}」${text}`)
          break
        }
        case 'int': {
          const number = parsePositiveInt(raw)
          if (number !== null) {
            target[field.key] = field.key === 'customInterval' && mapping.intervalInMonths ? number * 30 : number
          }
          break
        }
        case 'bool': {
          const bool = parseBool(raw)
          if (bool !== null) target[field.key] = bool
          break
        }
        case 'phone':
          if (text) target[field.key] = normalizePhone(raw)
          break
        case 'followUps':
          if (text) parsed.followUps.push(...parseFollowUpsCell(text))
          break
        case 'history':
          if (text) {
            const { replacements, notes } = parseHistoryCell(text)
            parsed.history.push(...replacements)
            parsed.followUps.push(...notes)
          }
          break
        default:
          if (text) target[field.key] = field.key === 'name' ? normalizeName(text) : text
      }
    }
  }
  return parsed
}

/** 解析整张表；找不到"客户名称"列时返回 null */
export function parseSheet(rows             )                     {
  const header = findHeaderRow(rows)
  if (!header) return null

  const result              = { headerRowNumber: header.index + 1, mapping: header.mapping, rows: [], skippedRows: [], badDates: [] }
  for (let i = header.index + 1; i < rows.length; i++) {
    if (isRowEmpty(rows[i])) continue
    const parsed = parseImportRow(rows[i], header.mapping, i + 1, result.badDates)
    if (parsed.customer.name) result.rows.push(parsed)
    else result.skippedRows.push(i + 1)
  }
  return result
}
