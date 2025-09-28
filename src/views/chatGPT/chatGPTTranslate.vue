<template>
  <div class="dashboard-container">
    <el-card>
      <div slot="header" class="clearfix">
        <span>请输入您的问题</span>
      </div>
      <el-input
        v-model="gptInput"
        type="textarea"
        :rows="2"
        placeholder="请输入您要问的问题"
      />
      <el-button type="success" :disabled="chatDisabled" @click="chat">发送</el-button>
    </el-card>
    <el-card style="margin-top: 50px">
      <div slot="header" class="clearfix">
        <span style="color: red">ChatGPT-3.5的答复</span>
      </div>
      <el-input
        v-model="gptOutput"
        type="textarea"
        :rows="2"
        placeholder="ChatGPT-3.5的答复"
      />
    </el-card>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { EventSourcePolyfill } from 'event-source-polyfill'
import store from '@/store'

export default {
  name: 'ChatGPTChat',
  data() {
    return {
      gptInput: '',
      gptOutput: '',
      chatDisabled: false
    }
  },
  computed: {
    ...mapGetters([
      'roles'
    ])
  },
  mounted() {
  },
  created() {},
  beforeDestroy() {
  },
  methods: {
    chat() {
      const dataToSend = {}
      dataToSend.context = this.gptInput
      dataToSend.flag = 1
      this.createChat(dataToSend)
    },
    createChat(data) {
      this.chatDisabled = true
      if (window.EventSource) {
        this.gptOutput = ''
        // 根据环境的不同，变更url
        const url = process.env.VUE_APP_BASE_API
        // 用户userId - 此处由后端判断ID
        // const { userId } = this.$store.state.user
        const eventSource = new EventSourcePolyfill(
          `${url}chatGPT/chat/` + data.flag + `/?question=` + data.context, {
            // 设置重连时间
            heartbeatTimeout: 60 * 60 * 1000,
            // 添加token
            headers: {
              'X-TOKEN': store.getters.token
            }
          })
        eventSource.onopen = (e) => {
          console.log('已建立与ChatGPT的连接')
        }
        eventSource.onmessage = (e) => {
          var pattern2 = new RegExp('[A-Za-z]+')
          if (!pattern2.test(e.data.toString())) {
            this.gptOutput = this.gptOutput + e.data
          } else if (pattern2.test(e.data)) {
            this.gptOutput = this.gptOutput + e.data + ' '
          }
          console.log(e.data)
        }
        eventSource.onerror = (e) => {
          // 出错强制关闭，不然会重连，循环调用（这个问题是由于后端不能正常关闭SSE连接导致的，现在无法定位到问题）
          this.chatDisabled = false
          console.log('e')
          console.log(e)
          eventSource.close()
          console.log('与ChatGPT的连接关闭')
          // if (e.readyState == EventSource.CLOSED) {
          //   console.log('SSE连接关闭')
          // } else if (eventSource.readyState == EventSource.CONNECTING) {
          //   eventSource.close()
          //   console.log('SSE正在重连')
          //   // 重新设置token
          //   eventSource.headers = {
          //     'X-TOKEN': store.getters.token
          //   }
          // } else {
          //   console.log('error', e)
          // }
        }
      } else {
        console.log('你的浏览器不支持SSE，请更换浏览器后重试')
      }
    }
  }
}
</script>

