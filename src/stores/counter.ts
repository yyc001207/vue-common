/*
 * @Author: Lumine-YC yyc_it@foxmail.com
 * @Date: 2026-12-01 18:10:39
 * @LastEditors: Lumine-YC yyc_it@foxmail.com
 * @LastEditTime: 2026-12-04 10:50:50
 * @Description:
 */
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

/** 示例 store：演示 Pinia setup 写法 */
export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  const doubled = computed(() => count.value * 2)

  function increment() {
    count.value += 1
  }

  function reset() {
    count.value = 0
  }

  return { count, doubled, increment, reset }
})
