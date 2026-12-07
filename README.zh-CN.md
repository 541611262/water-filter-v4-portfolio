# 滤芯管家 V4

[English](README.md)

面向净水设备售后团队的业务系统。项目把客户、装机、滤芯、工单和收款记录关联起来，让成员可以根据设备的更换周期安排跟进。

本仓库是独立作品集，包含 V4 的业务逻辑和可交互的离线演示。演示使用虚构数据，不需要账号、API 密钥或云服务。

## 看演示

[打开中文版在线演示](https://541611262.github.io/water-filter-v4-portfolio/zh/)

如需本地运行，使用 Node.js 22.18 或更新版本。

```bash
npm test
npm run demo
```

打开 `http://127.0.0.1:4173/zh/`。可以筛选即将到期的设备、展开设备详情、完成一张演示工单，或者预览虚构 CSV 的导入结果。工单更改只保留到页面刷新。

## V4 的工程设计

- **提醒计算**。按每台装机设备的换芯基准日和周期计算到期，日期统一按业务时区处理，兼容旧 Excel 日期格式。
- **表格迁移**。识别别名表头、规范日期和金额，再生成创建或更新计划。原系统将写入交给服务端事务执行。
- **数据模型与权限**。V4 使用 Vue 3、TypeScript、腾讯云 CloudBase 和 PostgreSQL。客户、设备、滤芯、工单与收款记录各自建模，云端按成员职责限制记录访问。

| 想了解 | 从这里开始 |
| --- | --- |
| 日期和到期分组 | [dates.ts](src/lib/dates.ts) · [stats.ts](src/lib/stats.ts) |
| 表格解析和去重 | [rows.ts](src/lib/import/rows.ts) · [plan.ts](src/lib/import/plan.ts) |
| 客户、装机、工单和收款类型 | [types.ts](src/domain/types.ts) |
| 浏览器演示 | [demo](demo) |
| 工程方案 | [架构说明](ARCHITECTURE.zh-CN.md) |
