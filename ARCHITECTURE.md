# Architecture

[简体中文](ARCHITECTURE.zh-CN.md)

## Service records

V4 models customers separately from installations. A customer can have several devices, each with its own filter stages and replacement cycle. A work order connects a customer and installation with an assignee and status. Payments link to receivables, so the amount collected and the balance due can be checked separately.

## Spreadsheet import

1. Detect the header row, including common aliases, and convert Excel date serials and text dates.
2. Parse each row into customer and installation fields, plus optional notes, follow-ups, or replacement history.
3. Match against existing records and produce a plan for new and updated entries.
4. Review the plan. The original V4 application applies it in a database transaction. The portfolio demo calculates the preview in browser memory.

## Cloud access

The original V4 application uses CloudBase authentication and PostgreSQL row-level security. Staff can work with their assigned records and related service orders. Administrators can filter the dashboard and reports by staff member. The migration stages keep the prior data available for verification and rollback.

This repository runs independently. The demo uses fictional records and browser memory. The public source selection excludes deployment configuration, internal documents, customer exports, and the original repository history.
