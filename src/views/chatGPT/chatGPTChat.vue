<template>
  <!-- <div id="__next"> -->
  <!-- <div style="position: absolute; width: 100%; height: 100%;"> -->
  <!-- 侧边栏 -->
  <div id="app" class="absolute h-full w-full transition-width flex flex-col overflow-hidden items-stretch flex-1">
    <!-- 用户须知 -->
    <el-dialog
      title="用户使用须知"
      :visible.sync="readDialogVisible"
      width="50%"
    >
      <el-divider content-position="left"> <span style="font-size: 18px"> 用户须知 </span></el-divider>
      <span style="font-weight: bold">1. ChatGPT服务使用的上限为<span style="color: red; font-weight: bold">200次/天</span>。</span>
      <el-divider />
      <span style="font-weight: bold">2. 未开启上下文时，将消耗<span style="color: blue; font-weight: bold">1次</span>机会；开启上下文时，将消耗<span style="color: red; font-weight: bold">2次</span>。</span>
      <el-divider />
      <span style="font-weight: bold">3. 服务器将只保留7天的记录，如有需要，请自行<span style="color: blue; font-weight: bold">导出记录</span>。</span>
      <el-divider />
      <span style="font-weight: bold">4. 每天的凌晨<span style="color: red; font-weight: bold">0:00</span>将会自动重载上限并删除过期记录。</span>
      <el-divider />
      <span slot="footer" class="dialog-footer">
        <el-divider content-position="right">
          <el-switch
            v-model="readFlag"
            active-text="我已阅读"
            inactive-text=""
          /></el-divider>
        <div>
          <el-button type="text" @click="confirmRead">确定</el-button>
        </div>
      </span>
    </el-dialog>
    <!-- 聊天窗 -->
    <div class="flex-1 overflow-hidden">
      <div
        class="react-scroll-to-bottom--css-ncqif-79elbk h-full dark:bg-gray-800"
      >
        <div
          ref="chatContainer"
          class="react-scroll-to-bottom--css-krija-1n7m0yu"
        >
          <div v-for="(conv, idx) in conversation" :key="idx" class="flex flex-col items-center text-sm dark:bg-gray-800">
            <!-- 对话item -->
            <!-- <div v-for="(conv, idx) in conversation" :key="idx"> -->
            <!-- human -->
            <div
              v-if="conv.speaker == 'human'"
              class="w-full border-b border-black/10 dark:border-gray-900/50 text-gray-800 dark:text-gray-100 group dark:bg-gray-800"
            >
              <div
                class="text-base gap-4 md:gap-6 m-auto md:max-w-2xl lg:max-w-2xl xl:max-w-3xl p-4 md:py-6 flex lg:px-0"
              >
                <div class="w-[30px] flex flex-col relative items-end">
                  <div class="relative flex">
                    <span
                      style="
                            box-sizing: border-box;
                            display: inline-block;
                            overflow: hidden;
                            width: initial;
                            height: initial;
                            background: none;
                            opacity: 1;
                            border: 0px;
                            margin: 0px;
                            padding: 0px;
                            position: relative;
                            max-width: 100%;
                          "
                    >
                      <span
                        style="
                              box-sizing: border-box;
                              display: block;
                              width: initial;
                              height: initial;
                              background: none;
                              opacity: 1;
                              border: 0px;
                              margin: 0px;
                              padding: 0px;
                              max-width: 100%;
                            "
                      >
                        <img
                          aria-hidden="true"
                          :src="avatar"
                          alt="huamn"
                          style="
                                display: block;
                                max-width: 100%;
                                width: initial;
                                height: initial;
                                background: none;
                                opacity: 1;
                                border: 0px;
                                margin: 0px;
                                padding: 0px;
                              "
                        >
                      </span>
                    </span>
                  </div>
                </div>
                <div
                  class="relative flex w-[calc(100%-50px)] flex-col gap-1 md:gap-3 lg:w-[calc(100%-115px)]"
                >
                  <div class="flex flex-grow flex-col gap-3">
                    <div
                      class="min-h-[20px] flex flex-col items-start gap-4 whitespace-pre-wrap"
                    >
                      {{ conv.speech }}
                    </div>
                  </div>
                  <div class="flex justify-between" />
                </div>
              </div>
            </div>

            <!-- ai -->
            <div
              v-if="conv.speaker == 'ai'"
              class="w-full border-b border-black/10 dark:border-gray-900/50 text-gray-800 dark:text-gray-100 group bg-gray-50 dark:bg-[#444654]"
            >
              <div
                class="text-base gap-4 md:gap-6 m-auto md:max-w-2xl lg:max-w-2xl xl:max-w-3xl p-4 md:py-6 flex lg:px-0"
              >
                <div class="w-[30px] flex flex-col relative items-end">
                  <div
                    class="relative h-[30px] w-[30px] p-1 rounded-sm text-white flex items-center justify-center"
                    style="background-color: rgb(16, 163, 127)"
                  >
                    <svg
                      width="41"
                      height="41"
                      viewBox="0 0 41 41"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      stroke-width="1.5"
                      class="h-6 w-6"
                    >
                      <path
                        d="M37.5324 16.8707C37.9808 15.5241 38.1363 14.0974 37.9886 12.6859C37.8409 11.2744 37.3934 9.91076 36.676 8.68622C35.6126 6.83404 33.9882 5.3676 32.0373 4.4985C30.0864 3.62941 27.9098 3.40259 25.8215 3.85078C24.8796 2.7893 23.7219 1.94125 22.4257 1.36341C21.1295 0.785575 19.7249 0.491269 18.3058 0.500197C16.1708 0.495044 14.0893 1.16803 12.3614 2.42214C10.6335 3.67624 9.34853 5.44666 8.6917 7.47815C7.30085 7.76286 5.98686 8.3414 4.8377 9.17505C3.68854 10.0087 2.73073 11.0782 2.02839 12.312C0.956464 14.1591 0.498905 16.2988 0.721698 18.4228C0.944492 20.5467 1.83612 22.5449 3.268 24.1293C2.81966 25.4759 2.66413 26.9026 2.81182 28.3141C2.95951 29.7256 3.40701 31.0892 4.12437 32.3138C5.18791 34.1659 6.8123 35.6322 8.76321 36.5013C10.7141 37.3704 12.8907 37.5973 14.9789 37.1492C15.9208 38.2107 17.0786 39.0587 18.3747 39.6366C19.6709 40.2144 21.0755 40.5087 22.4946 40.4998C24.6307 40.5054 26.7133 39.8321 28.4418 38.5772C30.1704 37.3223 31.4556 35.5506 32.1119 33.5179C33.5027 33.2332 34.8167 32.6547 35.9659 31.821C37.115 30.9874 38.0728 29.9178 38.7752 28.684C39.8458 26.8371 40.3023 24.6979 40.0789 22.5748C39.8556 20.4517 38.9639 18.4544 37.5324 16.8707ZM22.4978 37.8849C20.7443 37.8874 19.0459 37.2733 17.6994 36.1501C17.7601 36.117 17.8666 36.0586 17.936 36.0161L25.9004 31.4156C26.1003 31.3019 26.2663 31.137 26.3813 30.9378C26.4964 30.7386 26.5563 30.5124 26.5549 30.2825V19.0542L29.9213 20.998C29.9389 21.0068 29.9541 21.0198 29.9656 21.0359C29.977 21.052 29.9842 21.0707 29.9867 21.0902V30.3889C29.9842 32.375 29.1946 34.2791 27.7909 35.6841C26.3872 37.0892 24.4838 37.8806 22.4978 37.8849ZM6.39227 31.0064C5.51397 29.4888 5.19742 27.7107 5.49804 25.9832C5.55718 26.0187 5.66048 26.0818 5.73461 26.1244L13.699 30.7248C13.8975 30.8408 14.1233 30.902 14.3532 30.902C14.583 30.902 14.8088 30.8408 15.0073 30.7248L24.731 25.1103V28.9979C24.7321 29.0177 24.7283 29.0376 24.7199 29.0556C24.7115 29.0736 24.6988 29.0893 24.6829 29.1012L16.6317 33.7497C14.9096 34.7416 12.8643 35.0097 10.9447 34.4954C9.02506 33.9811 7.38785 32.7263 6.39227 31.0064ZM4.29707 13.6194C5.17156 12.0998 6.55279 10.9364 8.19885 10.3327C8.19885 10.4013 8.19491 10.5228 8.19491 10.6071V19.808C8.19351 20.0378 8.25334 20.2638 8.36823 20.4629C8.48312 20.6619 8.64893 20.8267 8.84863 20.9404L18.5723 26.5542L15.206 28.4979C15.1894 28.5089 15.1703 28.5155 15.1505 28.5173C15.1307 28.5191 15.1107 28.516 15.0924 28.5082L7.04046 23.8557C5.32135 22.8601 4.06716 21.2235 3.55289 19.3046C3.03862 17.3858 3.30624 15.3413 4.29707 13.6194ZM31.955 20.0556L22.2312 14.4411L25.5976 12.4981C25.6142 12.4872 25.6333 12.4805 25.6531 12.4787C25.6729 12.4769 25.6928 12.4801 25.7111 12.4879L33.7631 17.1364C34.9967 17.849 36.0017 18.8982 36.6606 20.1613C37.3194 21.4244 37.6047 22.849 37.4832 24.2684C37.3617 25.6878 36.8382 27.0432 35.9743 28.1759C35.1103 29.3086 33.9415 30.1717 32.6047 30.6641C32.6047 30.5947 32.6047 30.4733 32.6047 30.3889V21.188C32.6066 20.9586 32.5474 20.7328 32.4332 20.5338C32.319 20.3348 32.154 20.1698 31.955 20.0556ZM35.3055 15.0128C35.2464 14.9765 35.1431 14.9142 35.069 14.8717L27.1045 10.2712C26.906 10.1554 26.6803 10.0943 26.4504 10.0943C26.2206 10.0943 25.9948 10.1554 25.7963 10.2712L16.0726 15.8858V11.9982C16.0715 11.9783 16.0753 11.9585 16.0837 11.9405C16.0921 11.9225 16.1048 11.9068 16.1207 11.8949L24.1719 7.25025C25.4053 6.53903 26.8158 6.19376 28.2383 6.25482C29.6608 6.31589 31.0364 6.78077 32.2044 7.59508C33.3723 8.40939 34.2842 9.53945 34.8334 10.8531C35.3826 12.1667 35.5464 13.6095 35.3055 15.0128ZM14.2424 21.9419L10.8752 19.9981C10.8576 19.9893 10.8423 19.9763 10.8309 19.9602C10.8195 19.9441 10.8122 19.9254 10.8098 19.9058V10.6071C10.8107 9.18295 11.2173 7.78848 11.9819 6.58696C12.7466 5.38544 13.8377 4.42659 15.1275 3.82264C16.4173 3.21869 17.8524 2.99464 19.2649 3.1767C20.6775 3.35876 22.0089 3.93941 23.1034 4.85067C23.0427 4.88379 22.937 4.94215 22.8668 4.98473L14.9024 9.58517C14.7025 9.69878 14.5366 9.86356 14.4215 10.0626C14.3065 10.2616 14.2466 10.4877 14.2479 10.7175L14.2424 21.9419ZM16.071 17.9991L20.4018 15.4978L24.7325 17.9975V22.9985L20.4018 25.4983L16.071 22.9985V17.9991Z"
                        fill="currentColor"
                      />
                    </svg>
                    <span v-if="conv.error!==''" class="absolute w-4 h-4 rounded-full text-[10px] flex justify-center items-center right-0 top-[20px] -mr-2 border border-white bg-red-500 text-white">
                      !
                    </span>
                  </div>

                  <!-- 多个消息 -->
                  <div
                    v-if="conv.speeches.length > 1"
                    class="text-xs flex items-center justify-center gap-1 invisible absolute left-0 top-2 -ml-4 -translate-x-full group-hover:visible"
                  >
                    <button
                      :disabled="!(conv.idx > 0)"
                      class="dark:text-white disabled:text-gray-300 dark:disabled:text-gray-400"
                      @click.stop="last(conv)"
                    >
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
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>
                    <span
                      class="flex-grow flex-shrink-0"
                    >{{ conv.idx + 1 }} / {{ conv.speeches.length }}</span>
                    <button
                      :disabled="!(conv.idx < conv.speeches.length - 1)"
                      class="dark:text-white disabled:text-gray-300 dark:disabled:text-gray-400"
                      @click.stop="next(conv)"
                    >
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
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div
                  class="relative flex w-[calc(100%-50px)] flex-col gap-1 md:gap-3 lg:w-[calc(100%-115px)]"
                >
                  <div class="flex flex-grow flex-col gap-3">
                    <!--  whitespace-pre-wrap -->
                    <div class="min-h-[20px] flex flex-col items-start gap-4">
                      <div
                        v-if="conv.error !== ''"
                        class="py-2 px-3 border text-gray-600 rounded-md text-sm dark:text-gray-100 border-red-500 bg-red-500/10"
                      >
                        {{ conv.error }}
                      </div>
                      <div
                        v-else
                        :class="{ 'result-streaming': conv.loading }"
                        class="markdown prose w-full break-words dark:prose-invert light"
                        v-html="mdToHtml(conv.speeches[conv.idx], conv)"
                      />
                      <div
                        v-if="conv.tokens !== undefined && conv.tokens !== null && conv.tokens !== '' && conv.tokens !== 0 "
                        class="py-0 px-1.5 border text-green-600 rounded-md text-sm dark:text-gray-100 border-green-500 bg-green-200"
                      >
                        {{ '本次提问token使用量：' + conv.tokens }}
                      </div>
                      <div
                        v-if="conv.stop === true "
                        class="py-0 px-1.5 border text-red-600 rounded-md text-sm dark:text-gray-100 border-yellow-500 bg-yellow-200"
                      >
                        停止生成回答，但依旧会扣除您的余量
                      </div>

                    </div>
                  </div>
                </div>
              </div>
            </div>
            <!-- </div> -->

            <!-- <div class="w-full h-32 md:h-48 flex-shrink-0" /> -->
          </div>
          <div class="w-full h-32 md:h-48 flex-shrink-0" />
          <transition name="el-fade-in-linear">
            <!-- 回到底部 -->
            <button
              v-show="isShowGoBottom"
              class="cursor-pointer absolute right-6 bottom-[124px] md:bottom-[120px] z-10 rounded-full border border-gray-200 bg-gray-50 text-gray-600 dark:border-white/10 dark:bg-white/10 dark:text-gray-200"
              @click="handleScrollBottom"
            >
              <svg
                stroke="currentColor"
                fill="none"
                stroke-width="2"
                viewBox="0 0 24 24"
                stroke-linecap="round"
                stroke-linejoin="round"
                class="h-4 w-4 m-1"
                height="1em"
                width="1em"
                xmlns="http://www.w3.org/2000/svg"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <polyline points="19 12 12 19 5 12" />
              </svg>
            </button>
          </transition>
        </div>
      </div>
    </div>

    <!-- 底部输入 -->
    <keep-alive>
      <BottomInput ref="bottomInput" :chat-limits="chatLimits" @chat="send" @export="exportRecord" />
    </keep-alive>
  </div>
  <!-- </div> -->
  <!-- </div> -->
</template>

<script>
import { mapGetters } from 'vuex'
import BottomInput from '@/views/chatGPT/components/input.vue'

import { EventSourcePolyfill } from 'event-source-polyfill'
import store from '@/store'
import { getRecord, exportRecord, startChat } from '@/api/chatGPT.js'
import { marked } from 'marked'
import hljs from 'highlight.js'

// import '@/assets/chatGPT_css/index.css'
import 'highlight.js/styles/monokai-sublime.css'
// marked.setOptions({
//   highlight: function(code, lang) {
//     if (lang && hljs.getLanguage(lang)) {
//       return `<div class="codeblock">
//               <button class="copybtn" data-clipboard-target="#${lang}">Copy</button>
//               <pre><code id="${lang}">${hljs.highlight(code, { language: lang, ignoreIllegals: true }).value}</code></pre>
//             </div>`
//     } else {
//       return `<div class="codeblock">
//               <button class="copybtn" data-clipboard-target="#auto">Copy</button>
//               <pre><code id="auto">${hljs.highlightAuto(code).value}</code></pre>
//             </div>`
//     }
//   }
// })
const renderer = {
  code(code, infostring, escaped) {
    // var codeHtml = code
    // if (infostring) {
    //   codeHtml = hljs.highlightAuto(code).value
    // }

    // console.log(code, infostring, escaped, codeHtml)

    return `<div class="bg-black mb-4 rounded-md">
      <div class="code_header flex items-center relative text-gray-200 bg-gray-800 px-4 py-2 text-xs font-sans">
        <span>${infostring || ''}</span>
        <button onclick="copy(this)" style="border: none;cursor:pointer;" class="text-gray-200 bg-gray-800 flex ml-auto gap-2">
          <svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
            <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
          </svg>
          Copy code
          <code style="display:none">${code}</code>
        </button>
      </div>
      <div class="bg-black p-4 overflow-y-auto">

        <pre><code id="codeid" class="!whitespace-pre hljs language-${infostring}">${hljs.highlightAuto(code).value}</code></pre>
      </div>
    </div>`
  }
  // <code class="!whitespace-pre hljs language-${infostring}">${codeHtml}</code>
  // paragraph(text) {
  //   return `<span style="white-space:pre-wrap;">${text}</span>`
  // }
}
marked.use({ renderer })
export default {
  components: {
    BottomInput
  },
  data() {
    return {
      maxConvShow: 10,
      readDialogVisible: false,
      readFlag: false,
      theme: 'light',
      chatLimits: 0,
      errorFlag: false,
      errorTitle: '',
      avatar: this.$store.getters.avatar,
      firstword: true,
      myAllRecords: [],
      conversations: [],
      conversation: [],
      chatMsg: '',
      gptOutput: '',
      isSelected: false, // 是否开启上下文
      convLoading: false, // chatGPT回答是否加载中
      isShowGoBottom: false, // 是否显示滚到底部按钮
      source: undefined,
      rsource: undefined,
      tsource: undefined,
      isupdatedScoll: false
    }
  },
  computed: {
    ...mapGetters([
      'roles'
    ])
  },
  watch: {
    conversation: {
      handler(newVal, oldVal) {
        if (newVal === oldVal) {
          return
        }
        this.windowAddMouseWheel()
      },
      immediate: true
    }
  },
  mounted() {
    const readFlag = localStorage.getItem(this.$store.getters.id + '_readFlag2')
    if (readFlag === 'true') {
      this.readDialogVisible = false
    } else {
      this.readDialogVisible = true
    }
    this.getRecord()
    const chatDivEle = this.$refs.chatContainer

    this.chatLimits = this.$store.getters.chatLimits
    chatDivEle.addEventListener('scroll', this.isScrollAndNotBottom, true)
    window.copy = this.vueCopy
  },
  updated() {
  },

  methods: {
    userNotice() {
      this.$alert('<strong>这是 <i>HTML</i> 片段</strong>', '用户须知', {
        dangerouslyUseHTMLString: true
      })
    },
    confirmRead() {
      if (this.readFlag === true) {
        const user = this.$store.getters.id
        localStorage.setItem(user + '_readFlag2', 'true')
        this.readDialogVisible = false
      } else {
        this.$message({
          message: '请勾选"我已阅读"',
          type: 'warning'
        })
      }
    },
    windowAddMouseWheel() {
      const that = this
      if (this.isShowGoBottom === false) {
        that.handleScrollBottom()
      }

      var scrollFunc = function(e) {
        e = e || window.event
        if (!e.wheelDelta) { // 判断浏览器IE，谷歌滑轮事件
          that.handleScrollBottom()
        }
      }
      // 给页面绑定滑轮滚动事件
      if (document.addEventListener) { // 火狐使用DOMMouseScroll绑定
        document.addEventListener('DOMMouseScroll', scrollFunc, false)
      }
      // 其他浏览器直接绑定滚动事件
      window.onmousewheel = document.onmousewheel = scrollFunc
    },
    getRecord() {
      const dataToSend = {}
      dataToSend.uid = this.$store.getters.id
      dataToSend.count = 10
      getRecord(dataToSend).then((res) => {
        this.myAllRecords = res.data
        // console.log('this.myAllRecords')
        // console.log(this.myAllRecords)
        if (this.myAllRecords.length > 0) {
          this.myAllRecords.forEach(item => {
            if (item.contextType === 'Request') {
              this.conversation.push({
                speaker: 'human',
                speech: item.context
              })
            } else if (item.contextType === 'Response') {
              const con = {
                idx: 0,
                loading: false,
                error: '',
                speaker: 'ai',
                suitable: [0],
                speeches: ['']
              }
              con.speeches[0] = item.context
              this.conversation.push(con)
            }
          })
        }
        this.handleScrollBottom()
      })
    },
    exportRecord() {
      const dataToSend = {}
      dataToSend.uid = this.$store.getters.id
      exportRecord(dataToSend).then((res) => {
        const blob = res.data
        const reader = new FileReader()
        reader.readAsDataURL(blob)
        reader.onload = (e) => {
          // 模拟a标签点击
          const a = document.createElement('a')
          // // 后端设置的文件名称在res.headers的 "content-disposition": "form-data; name=\"attachment\"; filename=\"name.zip\""
          a.download = 'chatGPT-Record-' + dataToSend.uid + '.xlsx'
          a.href = e.target.result
          document.body.appendChild(a)
          a.click()
          document.body.removeChild(a)
        }
      }).finally(() => {})
    },
    closeSource() {
      const that = this
      if (that.source) {
        that.source.close()
        that.source = undefined
      }
      if (that.tsource) {
        that.tsource.close()
        that.tsource = undefined
      }
      if (that.rsource) {
        that.rsource.close()
        that.rsource = undefined
      }
    },
    vueCopy(node) {
      var code = node.getElementsByTagName('code')[0].innerHTML

      this.$copyText(code).then(
        (res) => {
          var svg = `<svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                          <polyline points="20 6 9 17 4 12"></polyline>
                      </svg>
                      <span>Copied!</span>`
          const nodeInnerHtml = node.innerHTML
          node.innerHTML = svg

          setTimeout(() => {
            node.innerHTML = nodeInnerHtml
          }, 1000)
        },
        () => {
          console.log('复制失败')
        }
      )
    },
    initConvs(convs) {
      for (let i = 0; i < convs.length; i++) {
        var conv = convs[i]
        if (conv.speaker === 'human') {
          continue
        }
        conv['idx'] = conv['speeches'].length - 1
      }
      return convs
    },
    last(conv) {
      if (conv.idx === 0) {
        return
      }
      conv.idx--
      this.refreshConversation()
    },
    suitable(idx, conv, suit) {
      var that = this
      var cdate = {
        idx: idx,
        msg_idx: conv.idx,
        suitable: suit
      }
      conv.suitable[conv.idx] = suit

      this.axios
        .put(`/api/ai/suitable/${this.cid}`, cdate)
        .then((result) => {
          // console.log(result)

          that.refreshConversation()
        })
        .catch()
    },
    next(conv) {
      if (conv.idx === conv['speeches'].length - 1) {
        return
      }
      conv.idx++
      this.refreshConversation()
    },
    inputChat(msg) {
      // console.log(msg)
      this.chatMsg = msg
    },
    countAndConcat(str, substr) {
      // 使用正则表达式的全局匹配来查找子字符串
      const matches = str.match(new RegExp(substr, 'g'))

      // 判断子字符串的个数是奇数还是偶数
      const count = matches ? matches.length : 0
      const isOdd = count % 2 === 1

      // 根据判断结果返回相应的字符串
      return isOdd ? str + '\n' + substr : str
    },
    mdToHtml(md, conv) {
      if (md === '') {
        return '<p></p>'
      }

      md = this.countAndConcat(md, '```')

      var htmlMD = marked.parse(md)
      htmlMD = htmlMD.trim()
      // console.log('htmlMD', htmlMD)
      return htmlMD
    },
    loadLimitConversation() {
      const newConversation = []
      let offLength = 0
      if (this.conversation.length <= this.maxConvShow) offLength = this.conversation.length
      else offLength = this.maxConvShow
      for (let i = this.conversation.length - offLength; i < this.conversation.length; i++) {
        newConversation.push(this.conversation[i])
      }
      this.conversation = JSON.parse(JSON.stringify(newConversation))
    },
    refreshConversation() {
      this.conversation = JSON.parse(JSON.stringify(this.conversation))
    },
    chatRepeat() {
      if (this.convLoading) {
        return
      }

      var that = this
      this.convLoading = true

      var rconv = this.conversation[this.conversation.length - 1]
      rconv['idx'] = rconv['suitable'].length
      rconv['loading'] = true
      rconv['suitable'].push(0)
      rconv['speeches'].push('')
      that.refreshConversation()

      var rsource = (this.rsource = new EventSource(
        `/api/chat/repeat/${this.cid}`
      ))
      rsource.addEventListener('open', function() {
        console.log('connect')
      })

      // 如果服务器响应报文中没有指明事件，默认触发message事件
      rsource.addEventListener('message', function(e) {
        // console.log(`resp:(${e.data})`)
        var rconv = that.conversation[that.conversation.length - 1]
        if (e.data === '[DONE]') {
          rsource.close()

          rconv['loading'] = false
          that.convLoading = false
          that.refreshConversation()
          that.rsource = undefined
          return
        }

        var content = e.data
        if (content.includes('[ENTRY]')) {
          content = content.replaceAll('[ENTRY]', '\n')
        }

        // 滚动到最下面
        that.handleScrollBottom()

        var idx = rconv.idx
        rconv['speeches'][idx] += content
        that.refreshConversation()
      })

      // 发生错误，则会触发error事件
      rsource.addEventListener('error', function(e) {
        console.log('error:' + e.data)
        rsource.close()
        that.rsource = undefined
      })
    },

    send() {
      this.chatMsg = this.$refs.bottomInput.chatMsg
      this.isSelected = this.$refs.bottomInput.isSelected
      var chatMsg = this.chatMsg
      chatMsg = chatMsg.trim().replace(/\n/g, '')
      this.chatMsg = ''

      this.conversation.push({
        speaker: 'human',
        speech: chatMsg
      })

      var conv = {
        idx: 0,
        loading: true,
        error: '',
        speaker: 'ai',
        suitable: [0],
        speeches: [''],
        tokens: 0,
        stop: false
      }
      this.conversation.push(conv)
      this.loadLimitConversation()

      // 滚动到最下面
      this.handleScrollBottom()

      const dataToSend = {}
      dataToSend.context = chatMsg
      dataToSend.flag = this.isSelected ? 1 : 0
      dataToSend.ids = []
      for (let i = 0; i < this.$refs.bottomInput.recordSelection.length; i++) {
        dataToSend.ids.push(this.$refs.bottomInput.recordSelection[i].id0)
        dataToSend.ids.push(this.$refs.bottomInput.recordSelection[i].id1)
      }
      if (dataToSend.ids.length === 0) dataToSend.ids.push(-1)
      this.createChat(dataToSend)
    },
    createChat(data) {
      if (window.EventSource) {
        var that = this
        this.errorFlag = false
        this.gptOutput = ''
        // 根据环境的不同，变更url
        const url = process.env.VUE_APP_BASE_API
        // 用户userId - 此处由后端判断ID
        // const { userId } = this.$store.state.user
        const eventSource = new EventSourcePolyfill(
          // `${url}azureChatGPT/chat/` + data.flag + `/` + data.ids, {
          `${url}azureChatGPT/startSSE`, {
            // 设置重连时间
            heartbeatTimeout: 60 * 60 * 1000,
            // 添加token
            headers: {
              'X-TOKEN': store.getters.token,
              'X-SECRET': store.getters.secret
            },
            retry: false,
            retryOnTimeout: false
          })
        eventSource.onopen = (e) => {
          console.log('已开启SSE长连接')
          startChat(data.flag, data.ids, data.context).then((res) => {
            this.$set(this.conversation[this.conversation.length - 1], 'tokens', res.data)
            this.$refs.bottomInput.handleSelectRecord()
            this.$store.dispatch('user/getInfo', localStorage.getItem('selectedRole')).then(() => {
              this.chatLimits = store.getters.chatLimits
            })
          }).catch(() => {})
        }
        eventSource.onmessage = (e) => {
          if (e.data === '[START]') {
            console.log('已建立与ChatGPT的连接')
          } else if (e.data === '[DONE]') {
            eventSource.close()
            this.$refs.bottomInput.restoreConvLoading()
            this.convLoading = false
            this.conversation[this.conversation.length - 1]['loading'] = false
            console.log('与ChatGPT的连接关闭')
            console.log('已关闭SSE长连接')
          } else if (e.data === '[STOP]') {
            this.$set(this.conversation[this.conversation.length - 1], 'stop', true)
            eventSource.close()
            this.$refs.bottomInput.restoreConvLoading()
            this.convLoading = false
            this.conversation[this.conversation.length - 1]['loading'] = false
            console.log('停止生成')
            console.log('已关闭SSE长连接')
          } else if (e.data.includes('\"error\"')) {
            eventSource.close()
            this.errorFlag = true
            this.$refs.bottomInput.restoreConvLoading()
            this.convLoading = false
            const errorMessage = JSON.parse(e.data)
            this.errorTitle = errorMessage.error
            this.$set(this.conversation[this.conversation.length - 1], 'error', errorMessage.error)
          } else {
            this.gptOutput = this.gptOutput + e.data.replace(/&#32;/g, ' ')
              .replace(/&#92n/g, '\n')
              .replace(/\[DONE\]/g, '')
            this.$set(this.conversation[this.conversation.length - 1]['speeches'], 0, this.gptOutput)
          }
          that.refreshConversation()
        }
        eventSource.onerror = (e) => {
          // 出错强制关闭，不然会重连，循环调用
          this.conversation[this.conversation.length - 1]['loading'] = false
          this.$refs.bottomInput.restoreConvLoading()
          this.$refs.bottomInput.handleSelectRecord()
          this.convLoading = false
          this.errorFlag = true
          that.refreshConversation()
          console.log('e')
          console.log(e)
          eventSource.close()
          this.errorTitle = '与ChatGPT的连接关闭[异常关闭-未知错误]'
          this.$set(this.conversation[this.conversation.length - 1], 'error', this.errorTitle)
          console.log('与ChatGPT的连接关闭[异常关闭]')
        }
      } else {
        console.log('你的浏览器不支持SSE，请更换浏览器后重试')
      }
    },
    generateConvTitle(conv) {
      var that = this
      var tsource = (this.tsource = new EventSource(
        `/api/chat/title/${this.cid}`
      ))

      // 如果服务器响应报文中没有指明事件，默认触发message事件
      conv.title = ''
      tsource.addEventListener('message', function(e) {
        if (e.data === '[DONE]') {
          tsource.close()
          that.selectConversation(conv, false)
          that.saveConversations()
          that.tsource = undefined
          return
        }

        conv.title += e.data
        that.selectConversation(conv, false)
      })

      tsource.addEventListener('error', function(e) {
        console.log('error:' + e.data)
        tsource.close()
        that.tsource = undefined
      })
    },
    handleScrollBottom() {
      // 滚到最下面
      this.$nextTick(() => {
        if (this.$refs.chatContainer !== undefined) {
          const scrollElem = this.$refs.chatContainer
          scrollElem.scrollTo({
            top: scrollElem.scrollHeight,
            behavior: 'smooth'
          })
        }
      })
    },
    isScrollAndNotBottom() {
      const chatDivEle = this.$refs.chatContainer
      if (!chatDivEle) {
        return
      }

      if (chatDivEle.scrollHeight <= chatDivEle.clientHeight) {
        this.isShowGoBottom = false
        return
      }

      const scrollTop = chatDivEle.scrollTop
      const windowHeight = chatDivEle.clientHeight
      const scrollHeight = chatDivEle.scrollHeight
      if (scrollTop + windowHeight >= scrollHeight - 50) {
        this.isShowGoBottom = false
        return
      }

      this.isShowGoBottom = true
    }
  }
}
</script>
<style src="@/assets/chatGPT_css/chatGPT.css" scoped>
</style>
<!-- <style>
@import '~@/assets/tailwind_css/tailwind.css';
</style> -->

<style lang="scss" scope>

  #app {
    height: 100%;
  }

  .flex_row_c_c {
    display: flex;
    align-content: center;
    flex-direction: row;
    justify-items: center;
  }

  .react-scroll-to-bottom--css-krija-1n7m0yu {
    height: 100%;
    overflow-y: auto;
    width: 100%;
  }

  .code_header {
    border-top-left-radius: 5px;
    border-top-right-radius: 5px;
  }

  .prose :where(code):not(:where([class~="not-prose"] *)):before {
    content: "" !important;
  }

  .prose :where(code):not(:where([class~="not-prose"] *)):after {
    content: "" !important;
  }

  #chatRepeat:focus {
    --tw-ring-offset-shadow: var(--tw-ring-inset) 0 0 0
      var(--tw-ring-offset-width) var(--tw-ring-offset-color);
    --tw-ring-shadow: var(--tw-ring-inset) 0 0 0
      calc(2px + var(--tw-ring-offset-width)) var(--tw-ring-color);
    --tw-ring-offset-width: 0px;
    box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow),
      0 0 transparent;
    box-shadow: var(--tw-ring-offset-shadow), var(--tw-ring-shadow),
      var(--tw-shadow, 0 0 transparent);
  }

  .suitable_selected {
    --tw-text-opacity: 1 !important;
    cursor: auto !important;
  }

  .load_dot1 {
    -webkit-animation: blink 1s steps(2, start) infinite;
    animation: blink 1s steps(2, start) infinite;
  }

  .load_dot2 {
    -webkit-animation: blink 1s steps(3, start) infinite;
    animation: blink 1s steps(3, start) infinite;
  }

  .load_dot3 {
    -webkit-animation: blink 1s steps(4, start) infinite;
    animation: blink 1s steps(4, start) infinite;
  }

  #app .markdown h1 {
    margin-bottom: 0rem;
    margin-top: 0rem;
  }

  #app .markdown h2 {
    margin-bottom: 0rem;
    margin-top: 0rem;
  }

  #app .markdown h3 {
    margin-bottom: 0rem;
    margin-top: 0rem;
  }

  #app .markdown h4 {
    margin-bottom: 0rem;
    margin-top: 0rem;
  }

  #app .markdown h5 {
    margin-bottom: 0rem;
    margin-top: 0rem;
  }

  #app .markdown h6 {
    margin-bottom: 0rem;
    margin-top: 0rem;
  }

    #app .none {
      display: none;
    }

  .bg-black{--tw-bg-opacity:0.8;background-color:rgba(30,30,30,var(--tw-bg-opacity))}.bg-gray-800{--tw-bg-opacity:1;background-color:rgba(52,53,65,var(--tw-bg-opacity))}.mb-4{margin-bottom:1rem}.rounded-md{border-radius:.375rem}.items-center{align-items:center}.text-gray-200{--tw-text-opacity:1;color:rgba(217,217,227,var(--tw-text-opacity))}.bg-gray-800{--tw-bg-opacity:1;background-color:rgba(52,53,65,var(--tw-bg-opacity))}.flex{display:flex}.px-4{padding-left:1rem;padding-right:1rem}.py-2{padding-bottom:.5rem;padding-top:.5rem}.text-xs{font-size:.75rem;line-height:1rem}.font-sans{font-family:Söhne,ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,Cantarell,Noto Sans,sans-serif,Helvetica Neue,Arial,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol,Noto Color Emoji}.gap-2{gap:.5rem}.h-4{height:1rem}.w-4{width:1rem}.p-4{padding:1rem}.overflow-y-auto{overflow-y:auto}

  .ml-auto{margin-left:auto}

  code,kbd,pre,samp{font-family:Söhne Mono,Monaco,Andale Mono,Ubuntu Mono,monospace;font-size:1em}

  code,pre{font-family:Söhne Mono,Monaco,Andale Mono,Ubuntu Mono,monospace!important}code[class=language-plaintext]{white-space:pre-line;}code,code.hljs,code[class*=language-],pre[class*=language-]{word-wrap:normal;background:none;color:#fff;-webkit-hyphens:none;hyphens:none;line-height:1.5;tab-size:4;text-align:left;white-space:pre;word-break:normal;word-spacing:normal}pre[class*=language-]{border-radius:.3em;overflow:auto}:not(pre)>code.hljs,:not(pre)>code[class*=language-]{border-radius:.3em;padding:.1em;white-space:normal}.hljs-comment{color:hsla(0,0%,100%,.5)}.hljs-meta{color:hsla(0,0%,100%,.6)}.hljs-built_in,.hljs-class .hljs-title{color:#e9950c}.hljs-doctag,.hljs-formula,.hljs-keyword,.hljs-literal{color:#2e95d3}.hljs-addition,.hljs-attribute,.hljs-meta-string,.hljs-regexp,.hljs-string{color:#00a67d}.hljs-attr,.hljs-number,.hljs-selector-attr,.hljs-selector-class,.hljs-selector-pseudo,.hljs-template-variable,.hljs-type,.hljs-variable{color:#df3079}.hljs-bullet,.hljs-link,.hljs-selector-id,.hljs-symbol,.hljs-title{color:#f22c3d}
  #codeid {color:#fff;}

</style>
