<template>
  <div class="expression-builder">
    <!-- 工具栏 -->
    <div class="expr-toolbar">
      <span class="tb-label">括号：</span>
      <button class="expr-btn bracket-btn" @click="insertToken('bracket', '(')">(</button>
      <button class="expr-btn bracket-btn" @click="insertToken('bracket', ')')">)</button>
      <span class="tb-sep"></span>
      <span class="tb-label">运算符：</span>
      <button
        v-for="op in operators"
        :key="op.value"
        class="expr-btn op-btn"
        @click="insertToken('op', op.value)"
      >{{ op.label }}</button>
      <span class="tb-sep"></span>
      <span class="tb-label">引用：</span>
      <span class="expr-unit-refs" v-if="refButtons.length > 0">
        <button
          v-for="btn in refButtons"
          :key="btn.letter"
          class="expr-btn unit-ref-btn"
          @click="insertToken('ref', btn.letter)"
        >
          <span class="ref-badge">{{ btn.letter }}</span>
          {{ btn.label }}
        </button>
      </span>
      <span v-else style="font-size:11px;color:#94a3b8;">无可用引用</span>
    </div>

    <!-- 构建区 -->
    <div
      class="expr-build-area"
      :class="{ 'syntax-error': hasSyntaxError }"
    >
      <template v-if="tokens.length > 0">
        <span
          v-for="(token, i) in tokens"
          :key="i"
          class="expr-token"
          :class="tokenClass(token)"
          @click="removeToken(i)"
          title="点击删除"
        >
          <template v-if="token.type === 'ref'">
            <span class="ref-badge">{{ token.value }}</span>
          </template>
          <template v-else>{{ token.value }}</template>
        </span>
      </template>
      <span v-else class="placeholder">点击上方按钮构建表达式</span>
    </div>

    <!-- 预览 + 操作 -->
    <div class="expr-footer">
      <div class="expr-preview" v-if="preview">{{ preview }}</div>
      <div class="expr-preview expr-preview-empty" v-else></div>
      <div class="expr-actions">
        <n-select
          :value="displayFormat"
          :options="formatOptions"
          size="tiny"
          style="width:90px"
          @update:value="v => { displayFormat = v; emitChange() }"
        />
        <button class="expr-btn-clear" @click="clearTokens">清空</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { NSelect } from 'naive-ui'
import { useExpression } from '../composables/useExpression.js'
import { EXPR_OPERATORS, DISPLAY_FORMAT_OPTIONS } from '../utils/constants.js'

const props = defineProps({
  unitId: { type: Number, required: true },
  allUnitRefs: { type: Array, default: () => [] },
  initialTokens: { type: Array, default: () => [] },
  initialFormat: { type: String, default: 'raw' },
})

const emit = defineEmits(['token-change'])

const {
  tokens, displayFormat, preview, hasSyntaxError,
  insertToken: _insertToken, removeToken: _removeToken, clearTokens: _clearTokens,
} = useExpression(props.initialTokens || [])

displayFormat.value = props.initialFormat || 'raw'

const operators = EXPR_OPERATORS
const formatOptions = DISPLAY_FORMAT_OPTIONS

const refButtons = computed(() =>
  props.allUnitRefs.map(r => ({
    letter: r.letter,
    label: r.type === 'regular'
      ? (r.eventName?.split(' (')[0] || '事件') + '·' + (r.metrics?.[0]?.name || '触发用户数')
      : '表达式结果',
  }))
)

function tokenClass(token) {
  return {
    'tok-bracket': token.type === 'bracket',
    'tok-op': token.type === 'op',
    'tok-ref': token.type === 'ref',
  }
}

function insertToken(type, value) {
  if (_insertToken(type, value)) emitChange()
}

function removeToken(index) {
  _removeToken(index)
  emitChange()
}

function clearTokens() {
  _clearTokens()
  emitChange()
}

function emitChange() {
  setTimeout(() => {
    emit('token-change', {
      tokens: [...tokens.value],
      displayFormat: displayFormat.value,
      hasSyntaxError: hasSyntaxError.value,
    })
  }, 0)
}

defineExpose({ tokens, displayFormat, hasSyntaxError })
</script>

<style scoped>
.expression-builder {
  padding: 4px 0;
}

/* Toolbar */
.expr-toolbar {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}
.tb-label {
  font-size: 11px;
  color: #94a3b8;
  margin-right: 2px;
  white-space: nowrap;
}
.tb-sep {
  width: 1px;
  height: 16px;
  background: #e2e8f0;
  margin: 0 2px;
}
.expr-btn {
  height: 28px;
  padding: 0 8px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  border: 1px solid #e2e8f0;
  background: #fff;
  display: inline-flex;
  align-items: center;
  gap: 3px;
  transition: all .15s;
  white-space: nowrap;
  color: #171C26;
}
.expr-btn:hover {
  border-color: #1a73e8;
  background: #e8f0fe;
}
.bracket-btn {
  font-size: 16px;
  font-weight: 700;
  color: #1a73e8;
  padding: 0 10px;
}
.op-btn {
  font-size: 14px;
  font-weight: 700;
  width: 30px;
  padding: 0;
  justify-content: center;
}
.expr-unit-refs {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.unit-ref-btn {
  font-size: 12px;
  padding: 0 8px;
}
.ref-badge {
  font-size: 10px;
  background: #1a73e8;
  color: #fff;
  border-radius: 3px;
  padding: 1px 4px;
  font-weight: 600;
}

/* Build Area */
.expr-build-area {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
  padding: 8px 12px;
  background: #fafbfd;
  border-radius: 6px;
  border: 1px dashed #e2e8f0;
  min-height: 40px;
  transition: border-color .2s;
}
.expr-build-area.syntax-error {
  border-color: #e53e3e;
  background: #fff5f5;
}
.placeholder {
  color: #94a3b8;
  font-size: 11px;
}

/* Token */
.expr-token {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  height: 26px;
  padding: 0 7px;
  border-radius: 4px;
  font-size: 11px;
  background: #fff;
  border: 1px solid #e2e8f0;
  position: relative;
  cursor: pointer;
  transition: all .15s;
  white-space: nowrap;
  user-select: none;
}
.expr-token:hover {
  border-color: #e53e3e;
  background: #fff5f5;
}
.expr-token:hover::after {
  content: '✕';
  position: absolute;
  top: -7px;
  right: -7px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #e53e3e;
  color: #fff;
  font-size: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.tok-bracket {
  font-weight: 700;
  color: #1a73e8;
  font-size: 15px;
  padding: 0 5px;
}
.tok-op {
  font-weight: 700;
  color: #FF9800;
}
.tok-ref {
  font-weight: 500;
  padding-left: 3px;
}

/* Footer */
.expr-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}
.expr-preview {
  font-size: 12px;
  color: #00B280;
  font-weight: 600;
  font-family: monospace;
  min-height: 16px;
}
.expr-preview-empty {
  color: #94a3b8;
}
.expr-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}
.expr-btn-clear {
  height: 26px;
  padding: 0 8px;
  font-size: 11px;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  color: #475669;
}
.expr-btn-clear:hover {
  border-color: #1a73e8;
  background: #e8f0fe;
}
</style>
