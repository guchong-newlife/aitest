/**
 * 请求并发队列 —— 最大并发数 10，超出排队串行执行。
 *
 * 每个入队调用返回一个 Promise，在队列轮到时 resolve。
 * 不用于 POST 缓存判定——缓存在调用方层（index.js）处理。
 *
 * 调用链: request/index.js (createRequest) → queue.js (enqueue → flush)
 *
 * @module request/queue
 */

/** 最大并发数 */
const MAX_CONCURRENT = 10

/** @type {{ factory: Function, resolve: Function, reject: Function }[]} */
const pending = []

/** 当前进行中的请求数 */
let running = 0

/**
 * 将请求工厂入队，返回在队列空闲时 resolve 的 Promise。
 * @param {Function} factory - 返回 Promise 的请求工厂函数
 * @returns {Promise}
 */
export function enqueue(factory) {
  return new Promise((resolve, reject) => {
    pending.push({ factory, resolve, reject })
    flush()
  })
}

/**
 * 消费队列：当并发数未满且有等待项时，取出并执行。
 * 每个请求完成（成功或失败）后递归调用自身以处理下一个。
 */
function flush() {
  while (running < MAX_CONCURRENT && pending.length > 0) {
    const { factory, resolve, reject } = pending.shift()
    running++
    // Promise.resolve() 确保 factory 抛同步错也能被 .then 捕获
    Promise.resolve()
      .then(factory)
      .then(
        (val) => { running--; resolve(val); flush() },
        (err) => { running--; reject(err); flush() },
      )
  }
}
