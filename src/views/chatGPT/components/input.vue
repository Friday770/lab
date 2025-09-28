<template>
  <div
    class="absolute bottom-0 left-0 w-full border-t md:border-t-0 dark:border-white/20 md:border-transparent md:dark:border-transparent md:bg-vert-light-gradient bg-white dark:bg-gray-800 md:!bg-transparent dark:md:bg-vert-dark-gradient"
  >
    <div>
      <form
        class="stretch mx-2 flex flex-row gap-3 pt-2 last:mb-2 md:last:mb-6 lg:mx-auto lg:max-w-3xl lg:pt-6"
      >
        <div class="relative flex h-full flex-1 md:flex-col">
          <div
            class="flex ml-1 md:w-full md:m-auto md:mb-2 gap-0 md:gap-2 justify-center"
          >
            <!-- 停止生成回答 -->
            <!--                      <button-->
            <!--                        v-if="!convLoading"-->
            <!--                        id="chatRepeat"-->
            <!--                        class="btn flex justify-center gap-2 btn-neutral border-0 md:border"-->
            <!--                        @click.stop.prevent="chatRepeat"-->
            <!--                      >-->
            <!--                        <svg-->
            <!--                          stroke="currentColor"-->
            <!--                          fill="none"-->
            <!--                          stroke-width="1.5"-->
            <!--                          viewBox="0 0 24 24"-->
            <!--                          stroke-linecap="round"-->
            <!--                          stroke-linejoin="round"-->
            <!--                          class="h-3 w-3"-->
            <!--                          height="1em"-->
            <!--                          width="1em"-->
            <!--                          xmlns="http://www.w3.org/2000/svg"-->
            <!--                        >-->
            <!--                          <polyline points="1 4 1 10 7 10" />-->
            <!--                          <polyline points="23 20 23 14 17 14" />-->
            <!--                          <path-->
            <!--                            d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"-->
            <!--                          />-->
            <!--                        </svg>-->
            <!--                        <p class="none">Regenerate response</p>-->
            <!--                      </button>-->

            <button
              v-if="convLoading"
              id="stopChat"
              class="btn relative btn-neutral border-0 md:border"
              @click.stop.prevent="stopChat"
            >
              <div class="flex w-full items-center justify-center gap-2">
                <svg
                  stroke="currentColor"
                  fill="none"
                  stroke-width="1.5"
                  viewBox="0 0 24 24"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class="h-3 w-3"
                  height="1em"
                  width="1em"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /></svg>Stop Generating
              </div>
            </button>
          </div>
          <div
            class="flex flex-col w-full py-2 flex-grow md:py-3  relative border border-black/10 bg-white dark:border-gray-900/50 dark:text-white dark:bg-gray-700 rounded-md shadow-[0_0_10px_rgba(0,0,0,0.10)] dark:shadow-[0_0_15px_rgba(0,0,0,0.10)]"
          >
            <div
              class="absolute p-1 rounded-md text-gray-500 bottom-1.5 dark:hover:text-gray-400 dark:hover:bg-gray-900 disabled:hover:bg-transparent dark:disabled:hover:bg-transparent"
              style="display: flex; flex-direction: column; flex-wrap: wrap; width:auto;margin-right: 1rem;justify-content: center; align-items: center;"
            >
              <el-popover
                ref="recordPopover"
                :v-model="isSelected"
                placement="bottom"
                :popper-options="{ boundariesElement: 'viewport', removeOnDestroy: true }"
                @hide="checkRecordSelection"
              >
                <div>
                  <span style="margin-top:2px;font-size: 14px;color: red">默认会选择最近一条问答，未勾选代表不联系上下文</span>
                </div>
                <el-table ref="recordTable" :data="myRecentRecords" @selection-change="handleRecordSelectionChange">
                  <el-table-column type="selection" min-width="50" />
                  <el-table-column :show-overflow-tooltip="true" min-width="150" property="request" label="提问" />
                  <el-table-column :show-overflow-tooltip="true" min-width="150" property="response" label="回答" />
                </el-table>
                <el-button
                  slot="reference"
                  icon="el-icon-chat-line-square"
                  class="hover:bg-gray-100"
                  :class="{ 'bg-gray-200': isSelected }"
                  @click="handleSelectRecord"
                />
              </el-popover>
              <span style="margin-top:0.1rem;font-size: 0.5rem;">{{ isSelected ? "已开启上下文" : "未开启上下文" }}</span>

            </div>
            <textarea
              ref="inputChat"
              v-model="chatMsg"
              tabindex="0"
              data-id="root"
              style="max-height: 200px; height: 24px; overflow-y: hidden;margin-left: 4rem;padding-left: 1rem"
              class="m-0 resize-none border-0 bg-transparent p-0  pr-7 focus:ring-0 focus-visible:ring-0 dark:bg-transparent "
              rows="1"
              @keydown="judgeInput"
            />
            <button
              :disabled="convLoading"
              class="absolute p-1 rounded-md text-gray-500 bottom-1.5 right-1 md:bottom-2.5 md:right-2 hover:bg-gray-100 dark:hover:text-gray-400 dark:hover:bg-gray-900 disabled:hover:bg-transparent dark:disabled:hover:bg-transparent"
              @click.stop.prevent="send"
            >
              <div
                v-if="convLoading"
                class="text-2xl"
                style="line-height: 1.3rem"
              >
                <span class="load_dot1">·</span><span class="load_dot2">·</span><span class="load_dot3">·</span>
              </div>
              <svg
                v-else
                stroke="currentColor"
                fill="none"
                stroke-width="2"
                viewBox="0 0 24 24"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="h-4 w-4 mr-1"
                height="1em"
                width="1em"
                xmlns="http://www.w3.org/2000/svg"
              >
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </div>
        </div>
      </form>
      <div class="px-3 pt-2 pb-3 text-center text-xs text-black/50 dark:text-white/50 md:px-4 md:pt-3 md:pb-6">
        <!-- <a
        href="https://gitee.com/MIEAPP/chatai-vue"
        target="_blank"
        rel="noreferrer"
        class="underline"
      >开源：chatai-vue</a>  -->
        <span style="font-weight: bold">您今日的TOKEN余量：<span style="font-weight: bold;color: red">{{ chatLimits }}</span></span>
        <el-button class="underline" style="color:#409EFF" @click="exportRecord">导出历史记录</el-button>
      </div>
    </div>
  </div>
</template>

<script>

import { getRecord, stopChat } from '@/api/chatGPT'

export default {
  props: {
    chatLimits: {
      type: Number,
      required: true
    }
  },
  data() {
    return {
      isSelected: true,
      convLoading: false,
      chatMsg: '',
      myRecentRecords: [],
      recordSelection: []
    }
  },
  watch: {
    chatMsg(newVal, oldVal) {
      if (newVal === oldVal) {
        return
      }
      this.changeHeight()
    }
  },
  mounted() {
    this.handleSelectRecord()
  },
  methods: {
    handleRecordSelectionChange(val) {
      this.recordSelection = val
      console.log('this.recordSelection:', this.recordSelection)
    },
    checkRecordSelection() {
      if (this.recordSelection.length === 0) {
        this.isSelected = false
      }
    },
    async handleSelectRecord() {
      await this.getRecord()
    },
    judgeInput(e) {
      if (!e.shiftKey && e.keyCode === 13) {
        e.cancelBubble = true // ie阻止冒泡行为
        e.stopPropagation() // Firefox阻止冒泡行为
        e.preventDefault() // 取消事件的默认动作*换行
        this.send()
      }
    },
    send() {
      if (this.chatMsg.trim().length === 0) {
        return
      }
      if (this.convLoading) {
        return
      }
      this.convLoading = true
      this.$emit('chat')
      this.chatMsg = ''
    },
    exportRecord() {
      this.$emit('export')
    },
    restoreConvLoading() {
      this.recordSelection = []
      // this.isSelected = false
      this.convLoading = false
    },
    changeHeight() {
      // 生成时修改textarea高度
      var elem = this.$refs.inputChat
      elem.style.height = '24px'
      var scrollHeight = elem.scrollHeight
      if (scrollHeight <= 24 || this.chatMsg.length === 0) {
        this.resetHeight()
        return
      }

      elem.style.removeProperty('overflow-y')
      elem.style.height = scrollHeight + 'px'
    },
    resetHeight() {
      var elem = this.$refs.inputChat
      elem.style.height = '24px'
      elem.style['overflow-y'] = 'hidden'
    },
    async getRecord() {
      console.log('getRecord', getRecord)
      const dataToSend = {}
      dataToSend.uid = this.$store.getters.id
      dataToSend.count = 10
      await getRecord(dataToSend).then((res) => {
        this.myRecentRecords = []
        for (let i = 0; i < res.data.length; i = i + 2) {
          const temp = {}
          if (res.data[i].contextType === 'Request') {
            temp.id0 = res.data[i].id
            temp.request = res.data[i].context
          } else if (res.data[i].contextType === 'Response') {
            temp.id1 = res.data[i].id
            temp.response = res.data[i].context
          }
          if (res.data[i + 1].contextType === 'Request') {
            temp.id0 = res.data[i + 1].id
            temp.request = res.data[i + 1].context
          } else if (res.data[i + 1].contextType === 'Response') {
            temp.id1 = res.data[i + 1].id
            temp.response = res.data[i + 1].context
          }
          this.myRecentRecords.push(temp)
        }
        const $this = this
        this.$nextTick(() => {
          if (this.myRecentRecords.length > 0) {
            let count = 0
            this.myRecentRecords.forEach((item) => {
              count++
              if (count === this.myRecentRecords.length) {
                this.isSelected = true
                $this.$refs.recordTable.toggleRowSelection(item, true)
                console.log('this.isSelected', this.isSelected)
              }
            })
          }
          if (this.myRecentRecords.length === 0) this.isSelected = false
          this.$refs.recordPopover.updatePopper()
        })
      })
    },
    stopChat() {
      stopChat().then(() => {})
    }
  }
}
</script>

<style src="@/assets/chatGPT_css/chatGPT.css" scoped>
</style>
