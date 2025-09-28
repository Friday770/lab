<template>
  <div>
    <el-popover
      title="消息列表"
      placement="right"
      width="400"
      trigger="click"
    >
      <!--  消息列表    -->
      <!--      <el-divider content-position="left"><span style="font-size: 16px; color: #8e8ea0">您可以在此查看所有消息，消息仅保留7天</span></el-divider>-->
      <el-result v-if="amount === 0" icon="info" title="消息提示" sub-title="暂无未读消息" />
      <el-collapse>
        <el-collapse-item v-for="(message, index) in messages" :key="message.id">
          <template slot="title">
            <!--            <img v-if="message.status === 1" :src="newGif">-->
            <el-tag
              v-if="message.status === 1"
              size="big"
              type="danger"
              effect="dark"
              style="margin-left: 10px"
            >
              {{ message.type }}
            </el-tag>
            <el-tag
              v-else
              size="big"
              :type="typeToColor[message.tid]"
              effect="plain"
              style="margin-left: 10px"
            >
              {{ message.type }}
            </el-tag>
            <span v-if="message.status === 1" class="title-span"> {{ message.title }}</span>
            <span v-else class="title-span" style="font-size: 16px;color: #9ca3af; margin-left: 10px"> {{ message.title }}</span>
          </template>
          <el-container>
            <el-header>
              <el-row>
                <el-col :span="12" style="text-align: left">
                  <time class="time">
                    {{ message.time }}
                  </time>
                </el-col>
                <el-col :span="12" style="text-align: right">
                  <el-button type="info" size="mini" icon="el-icon-delete" circle @click="handleDeleteMessage(index)" />
                </el-col>
              </el-row>
            </el-header>
            <el-container>
              <!--              <el-aside width="30%">Aside</el-aside>-->
              <el-main>{{ message.content }} </el-main>
            </el-container>
            <el-footer class="footer-left">
              <el-row>
                <el-col :span="12" style="text-align: left">
                  <el-button v-if="messagesStatus[index] === true" type="text" style="height: 40px; color: #006699; font-size: 14px; " @click="updateMessageStatus(index, false)">
                    标记为未读
                  </el-button>
                  <el-button v-else type="text" style="height: 40px; color: #006699; font-size: 14px;" @click="updateMessageStatus(index, true)">标记为已读</el-button>
                </el-col>
                <el-col :span="12">
                  <el-button type="text" style="height: 40px">
                    <router-link :to="getRouterLink(message.tid, message.param)" style="color: #006699; font-size: 14px; height: 20px" @click.native="readMessage(index)"> 查看详情 </router-link>
                  </el-button>
                </el-col>
              </el-row>
            </el-footer>
          </el-container>
        </el-collapse-item>
      </el-collapse>
      <div slot="reference">
        <svg-icon icon-class="message" @click="click" />
        <el-badge v-if="amount !== 0" :value="amount" :max="99" class="item" />
      </div>
    </el-popover>
  </div>
</template>

<script>

import { deleteMessagesByIds, getMessagesByUid, getMessagesType, updateMessageById } from '@/api/message'
import newGif from '@/assets/other_images/new.gif'

export default {
  name: 'Notification',
  data() {
    return {
      messages: [],
      messagesStatus: [],
      messageType: [],
      typeToColor: {},
      amount: 0,
      newGif: newGif
    }
  },
  mounted() {
    this.init()
  },
  beforeDestroy() {
    this.destroy()
  },
  methods: {
    click() {

    },
    change() {

    },
    async init() {
      await getMessagesType().then((res) => {
        this.messageType = res.data
        console.log(res.data)
        const typeToColor = ['info', 'info', 'info', 'info']
        for (let i = 0; i < res.data.length; i++) {
          this.typeToColor[res.data[i].id] = typeToColor[i % 4]
        }
      })
      await getMessagesByUid(this.$store.getters.id).then((res) => {
        this.messages = res.data
        this.amount = 0
        for (let i = 0; i < this.messages.length; i++) {
          if (this.messages[i].param === undefined) {
            this.messages[i].param = -1
          }
          if (this.messages[i].status === 1) {
            this.amount++
            this.messagesStatus.push(false)
          } else {
            this.messagesStatus.push(true)
          }
        }
      })
      await this.showNotification()
    },
    destroy() {

    },
    getRouterLink(tid, param) {
      if (tid === this.messageType[0].id) {
        if (this.$store.getters.roles.includes('admin')) {
          return '/resourcemanager/weeksummary?indexData=' + param
        } else {
          return '/education/weeksummary?indexData=' + param
        }
      } else if (tid === this.messageType[1].id) {
        return '/notification/information/' + param
      } else if (tid === this.messageType[2].id) {
        return '/chatRoom/public?indexData=' + param
      } else if (tid === this.messageType[3].id) {
        if (this.$store.getters.roles.includes('admin')) {
          return '/resourcemanager/traininglink'
        } else {
          return '/education/traininglink'
        }
      } else if (tid === this.messageType[4].id) {
        return '/about/versions'
      } else {
        return '/index'
      }
    },
    updateMessageStatus(index, flag) {
      this.messagesStatus[index] = flag
      if (this.messagesStatus[index] === true) {
        this.messages[index].status = 0
        this.amount--
      } else {
        this.messages[index].status = 1
        this.amount++
      }
      updateMessageById(this.messages[index]).then((res) => {})
    },
    handleDeleteMessage(index) {
      deleteMessagesByIds([this.messages[index].id]).then((res) => {
        this.init()
      })
    },
    readMessage(index) {
      if (this.messagesStatus[index] === false) {
        this.messagesStatus[index] = true
        this.messages[index].status = 0
        this.amount--
      } else {
        this.messages[index].status = 0
        this.messagesStatus[index] = true
      }
      updateMessageById(this.messages[index]).then((res) => {})
    },
    showNotification() {
      if (this.messages.filter(item => item.status).length > 0) {
        var title = this.$store.getters.name + '，您有' + this.messages.filter(item => item.status).length + '条未读消息，请查看'
        var options = {
          // 'body': this.messages.filter(item => item.status).map((obj, index) => `${index + 1}. 【${obj.time}】\n${obj.title}\n`).join(''),
          'body': this.messages.filter(item => item.status).map((obj, index) => `${index + 1}. ${obj.title}\n`).join(''),
          // 'badge': "favicon.ico",
          'icon': 'favicon.ico',
          // 'image': "favicon.ico",
          'timestamp': new Date(),
          'tag': '1',
          // 'data': "https://iollab.maisblog.cn/#/chatRoom/public?indexData=94",
          // 不支持
          // 'actions': [{action: 'archive', title: "Archive"}],
          'renotify': true,
          'requireInteraction': true
        }
        console.log("options:",options)
        this.singleNotification(title, options)
      }
    },
    singleNotification(title, options) {
      if (window.Notification && Notification.permission !== 'granted') {
        Notification.requestPermission(function(status) {
          if (Notification.permission !== status) {
            Notification.permission = status
          }
        })
      } else if (window.Notification && Notification.permission === 'granted') {
        var notification = new Notification(title, options)
        // 显示消息框时候触发事件
        notification.onshow = function() {}
        // 点击消息框时候触发事件
        notification.onclick = function() {
          notification.close()
        }
        // 关闭消息框时候触发事件
        notification.onclose = function() {}
      }
    }
  }
}
</script>

<style scoped>
.screenfull-svg {
  display: inline-block;
  cursor: pointer;
  fill: #5a5e66;
  width: 20px;
  height: 20px;
  vertical-align: 10px;
}
.bottom {
  margin-top: 13px;
  line-height: 12px;
}
.clearfix:before,
.clearfix:after {
  display: table;
  content: "";
}

.clearfix:after {
  clear: both
}

.time {
  height: 40px;
  font-size: 14px;
  color: #72767b;
}
.el-header {
  height: 30px !important;
  line-height: 30px;
  /*background-color: #E9EEF3;*/
  color: #333;
}
.el-footer {
  height: 30px !important;
  line-height: 30px;
  /*background-color: #E9EEF3;*/
  color: #72767b;
  text-align: right;
}
.el-main {
  /*background-color: #E9EEF3;*/
  font-size: 16px;
  font-family: cursive;
  color: #72767b;
  text-align: center;
  line-height: 30px;
}
.el-button:hover {
  font-weight: bold;
  text-decoration: underline;
  /*border-color: #01a8f9 !important;*/
}
.title-span {
  display:inline-block;
  white-space: nowrap;
  width:300px;
  overflow: hidden!important;
  text-overflow: ellipsis!important;
  font-weight: bold;
  font-size: 16px;
  margin-left: 10px
}
</style>
