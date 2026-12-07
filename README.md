# Water Filter Manager V4

[简体中文](README.zh-CN.md)

A service operations system for water filtration teams. It brings customer accounts, installations, filter replacement schedules, work orders, and payments into one workflow.

This portfolio includes selected V4 TypeScript domain modules and an interactive demo. The demo runs on fictional records and requires no sign-in or cloud access.

## Try the demo

[Open the English demo](https://541611262.github.io/water-filter-v4-portfolio/) · [打开中文演示](https://541611262.github.io/water-filter-v4-portfolio/zh/)

Filter devices by due date, open installation details, complete a sample work order, or preview the changes from a sample CSV import. Work order changes reset when the page reloads.

To run locally, use Node.js 22.18 or later:

```bash
npm test
npm run demo
```

The local demo runs at `http://127.0.0.1:4173/`.

## Engineering highlights

- **Replacement scheduling.** Each installation has its own replacement cycle. Date helpers use the business time zone and handle mixed legacy Excel date formats.
- **Spreadsheet migration.** The importer recognizes alternate headers, normalizes dates and amounts, matches existing devices, and produces a plan for new and updated records.
- **Relational model and access control.** The original V4 application uses Vue 3, TypeScript, Tencent CloudBase, and PostgreSQL. Customers, devices, filters, work orders, and payments have distinct records. The cloud application applies row-level access by role and assignment.

| Explore | Start here |
| --- | --- |
| Date handling and reminder buckets | [Date helpers](src/lib/dates.ts) · [Summary calculations](src/lib/stats.ts) |
| Import parsing and matching | [Row parser](src/lib/import/rows.ts) · [Import plan](src/lib/import/plan.ts) |
| Service operations data model | [Domain types](src/domain/types.ts) |
| Demo source | [Demo](demo) |
| Design and access model | [Architecture](ARCHITECTURE.md) |
