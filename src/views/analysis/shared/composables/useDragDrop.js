/**
 * 拖拽排序逻辑 — HTML5 Drag & Drop API
 * 对应设计文档 §4.2
 *
 * 仅支持鼠标操作，不提供键盘替代方案。
 * 所有分析模块共用此 composable。
 */
import { onMounted, onUnmounted } from 'vue'

/**
 * @param {import('vue').Ref<HTMLElement|null>} containerRef
 * @param {(fromIdx: number, toIdx: number) => void} onReorder
 */
export function useDragDrop(containerRef, onReorder) {
  let draggedEl = null
  let draggedIdx = -1

  function onDragStart(e) {
    draggedEl = e.target.closest('.event-unit')
    if (!draggedEl) return
    draggedIdx = Array.from(containerRef.value.children).indexOf(draggedEl)
    draggedEl.classList.add('dragging')
    e.dataTransfer.effectAllowed = 'move'
  }

  function onDragOver(e) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    const target = e.target.closest('.event-unit')
    if (!target || target === draggedEl) return
    document.querySelectorAll('.event-unit').forEach(u => u.classList.remove('drag-over'))
    target.classList.add('drag-over')
  }

  function onDrop(e) {
    e.preventDefault()
    const target = e.target.closest('.event-unit')
    if (!target || target === draggedEl || !draggedEl) return

    const children = Array.from(containerRef.value.children)
    const targetIdx = children.indexOf(target)
    const rect = target.getBoundingClientRect()
    const midY = rect.top + rect.height / 2

    // 鼠标在目标上半部 → insertBefore；下半部 → insertAfter
    if (e.clientY < midY) {
      containerRef.value.insertBefore(draggedEl, target)
    } else {
      containerRef.value.insertBefore(draggedEl, target.nextSibling)
    }

    const newIdx = Array.from(containerRef.value.children).indexOf(draggedEl)
    document.querySelectorAll('.event-unit').forEach(u => u.classList.remove('drag-over'))
    draggedEl.classList.remove('dragging')
    onReorder(draggedIdx, newIdx)
    draggedEl = null
    draggedIdx = -1
  }

  function onDragEnd() {
    if (draggedEl) {
      draggedEl.classList.remove('dragging')
      document.querySelectorAll('.event-unit').forEach(u => u.classList.remove('drag-over'))
    }
    draggedEl = null
    draggedIdx = -1
  }

  onMounted(() => {
    const el = containerRef.value
    if (!el) return
    el.addEventListener('dragstart', onDragStart)
    el.addEventListener('dragover', onDragOver)
    el.addEventListener('drop', onDrop)
    el.addEventListener('dragend', onDragEnd)
  })

  onUnmounted(() => {
    const el = containerRef.value
    if (!el) return
    el.removeEventListener('dragstart', onDragStart)
    el.removeEventListener('dragover', onDragOver)
    el.removeEventListener('drop', onDrop)
    el.removeEventListener('dragend', onDragEnd)
  })
}
