const devices = [
  { id: 'D-101', account: 'A', model: 'A1', interval: 90, dueIn: -6, stage: 0 },
  { id: 'D-102', account: 'A', model: 'A2', interval: 180, dueIn: 16, stage: 1 },
  { id: 'D-103', account: 'B', model: 'B1', interval: 90, dueIn: 0, stage: 0 },
  { id: 'D-104', account: 'C', model: 'C1', interval: 120, dueIn: 5, stage: 2 },
  { id: 'D-105', account: 'D', model: 'D1', interval: 180, dueIn: 42, stage: 1 },
]

const orders = [
  { id: 'WO-01', device: 'D-101', person: 0, done: false },
  { id: 'WO-02', device: 'D-103', person: 1, done: false },
  { id: 'WO-03', device: 'D-104', person: 0, done: true },
]

const fixtures = {
  en: {
    customer: 'Sample customer', model: 'Demo unit', address: 'Demo site', additionalLocation: 'First floor',
    sites: ['Showroom', 'Break room', 'Ground-floor lobby', 'Stockroom', 'Staff office'],
    stages: ['Stage 1 · Pre-filter', 'Stage 2 · Carbon filter', 'Stage 3 · Fine filter'],
    actions: ['Replace the pre-filter', 'Confirm replacement date', 'Inspect the fine filter'],
    staff: ['Demo staff A', 'Demo staff B'],
    headers: 'Name,Address,Location,Install date,Model,Quantity',
  },
  zh: {
    customer: '示例客户', model: '演示机', address: '演示点', additionalLocation: '一层',
    sites: ['展厅', '休息区', '一层大厅', '备品区', '值班室'],
    stages: ['第一级 · 预过滤', '第二级 · 活性炭', '第三级 · 精过滤'],
    actions: ['更换预过滤滤芯', '确认设备换芯时间', '检查精过滤级别'],
    staff: ['演示成员甲', '演示成员乙'],
    headers: '客户,地址,位置,安装日期,型号,数量',
  },
}

export function demoFixtures(language) {
  const copy = fixtures[language]
  const localizedDevices = devices.map((device, index) => ({
    ...device,
    client: `${copy.customer} ${device.account}`,
    model: `${copy.model} ${device.model}`,
    site: copy.sites[index],
    stage: copy.stages[device.stage],
  }))
  const first = localizedDevices[0]
  const existing = [{
    id: 'CLIENT-DEMO-A', version: 1, name: first.client, province: '', region: '',
    long_term_partner: false, followUps: [],
    devices: [{
      id: first.id, version: 1, address: copy.address, location: first.site,
      install_date: '2025-01-15', model: first.model, quantity: 1,
      replacements: [], openReceivables: [],
    }],
  }]
  return {
    devices: localizedDevices,
    orders: orders.map((order, index) => ({ ...order, action: copy.actions[index], assignee: copy.staff[order.person] })),
    existing,
    operator: copy.staff[0],
    newCustomer: `${copy.customer} E`,
    csv: [
      copy.headers,
      [first.client, copy.address, first.site, '2025-01-15', first.model, 1].join(','),
      [`${copy.customer} E`, copy.address, copy.additionalLocation, '2025.2.8', `${copy.model} E1`, 1].join(','),
    ].join('\n'),
  }
}
