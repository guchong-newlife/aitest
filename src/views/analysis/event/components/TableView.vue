<template>
  <div class="table-view">
    <div v-if="!tableData || tableData.length === 0" class="empty-state">
      当前条件下无数据，请调整筛选条件
    </div>
    <template v-else>
      <table>
        <thead>
          <tr>
            <th v-for="col in columns" :key="col.key">{{ col.title }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, ri) in tableData" :key="ri">
            <td v-for="col in columns" :key="col.key" :class="{ 'num': typeof row[col.key] === 'number' }">
              {{ formatCell(row[col.key]) }}
            </td>
          </tr>
        </tbody>
        <tfoot v-if="summary">
          <tr>
            <td v-for="col in columns" :key="col.key">
              {{ formatCell(summary[col.key]) }}
            </td>
          </tr>
        </tfoot>
      </table>
      <div class="table-footer">
        <span>共 {{ tableData.length }} 条</span>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  tableData: { type: Array, default: () => [] },
  summary: { type: Object, default: null },
})

const columns = computed(() => {
  if (!props.tableData || props.tableData.length === 0) return []
  return Object.keys(props.tableData[0]).map(k => ({
    title: k,
    key: k,
  }))
})

function formatCell(val) {
  if (val === null || val === undefined) return ''
  if (typeof val === 'number') return val.toLocaleString()
  return String(val)
}
</script>

<style scoped>
.table-view {
  width: 100%;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
th {
  text-align: left;
  padding: 10px 14px;
  background: #f4f5f7;
  font-weight: 500;
  color: #475669;
  border-bottom: 2px solid #e2e8f0;
  white-space: nowrap;
  position: sticky;
  top: 0;
}
td {
  padding: 9px 14px;
  border-bottom: 1px solid #e2e8f0;
  color: #171C26;
}
tr:hover td {
  background: #fafbfd;
}
td.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}
tfoot td {
  font-weight: 600;
  background: #f4f5f7;
  border-top: 2px solid #e2e8f0;
}
.table-footer {
  padding: 10px 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #94a3b8;
}
.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #94a3b8;
  font-size: 13px;
}
</style>
