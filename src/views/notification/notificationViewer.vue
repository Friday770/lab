<template>
  <div v-loading="fullscreenLoading" class="viewer-container">
    <!-- 下载进度条 -->
    <el-dialog
      title="加载/下载进度"
      :visible.sync="downloadProgressDialogVisible"
    >
      <el-alert
        v-if="downloadProgress < 100"
        show-icon
        title="正在加载/下载中，请耐心等待..."
        type="info"
      />
      <el-progress v-if="downloadProgress < 100" :percentage="downloadProgress" color="#409eff" />
      <el-alert
        v-if="downloadProgress === 100"
        show-icon
        title="下载完成，正在处理文件，请勿关闭此窗口..."
        type="success"
      />
      <el-progress v-if="downloadProgress === 100" :percentage="downloadProgress" color="#9ACD32" />
    </el-dialog>
    <div style="margin-top: 12px;margin-bottom: 12px;">
      <router-link to="/notification/information" style="color: #0a84ff; font-size: 15px; margin-left: 15px"> ← 返回通知主页 </router-link>
    </div>
    <el-row class="el-row-inline" :gutter="20">
      <el-col :span="4" style="height: 96% !important;">
        <el-card class="el-card" style="margin-left: 10px; border-radius: 10px;">
          <div slot="header">
            <span style="font-size: 1.2rem">最新动态</span>
          </div>
          <el-table
            :data="tableDataInside"
            style="width: 100%"
            :show-header="false"
          >
            <el-table-column
              prop="title"
              :show-overflow-tooltip="true"
            >
              <template slot-scope="scope">
                <router-link :to="getRouterLink(scope.row)" :style="getStyle(scope.row.color)"> {{ scope.row.title }} </router-link>
              </template>
            </el-table-column>
          </el-table>
        </el-card>

      </el-col>
      <el-col :span="20" style="height: 96% !important;">
        <el-card class="el-card" style="border-radius: 10px; overflow-y:auto">
          <div>
            <p style="font-size: 1.1rem;" v-html="getHTML" />
            <div v-if="downloadButtonVisible">
              <hr>
              <p><strong>附件下载</strong></p>
              <el-button type="text" @click="handleDownloadAppendix">{{ fileName }}</el-button>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import { downloadFileByIDs, downloadFileCheckByIDs, getFilesByIds } from '@/api/upload'
import { getPublishedTitle, getNotificationById, updateClicks } from '@/api/notification'
import { getTrainsNoPages } from '@/api/training'

export default {
  name: 'NotificationViewer',
  data() {
    return {
      downloadProgress: 0,
      downloadProgressDialogVisible: false,
      id: '',
      downloadButtonVisible: false,
      fullscreenLoading: false,
      beforeTitle: '<h1 style="text-align: center;"><strong>',
      afterTitle: '</strong></h1>',
      publisher: '',
      notification: {
        'title': '',
        'tid': 1
      },
      tableDataInside: [],
      normalColor: 'rgb(108,103,103)',
      selectedColor: 'rgb(2,7,208)',
      fileName: '',
      fileId: ''
    }
  },
  computed: {
    getHTML() {
      if (this.notification.title === '') {
        return '正在加载中'
      } else {
        return (
          this.beforeTitle +
          this.notification.title +
          this.afterTitle +
          '<h4 style="text-align: center; font-family: 楷体;"> 发布人：' +
          this.publisher +
          '&nbsp&nbsp&nbsp&nbsp发布时间：' +
          this.notification.date +
          '&nbsp&nbsp&nbsp&nbsp点击次数：' +
          this.notification.clicks +
          '</h4>' +
          this.notification.contents
        )
      }
    },
    getRouterLink(data) {
      return row => {
        return '/notification/information/' + row.id
      }
    },
    getStyle() {
      return color => {
        if (color === this.selectedColor) {
          return 'color:' + color + '; font-weight: bold; text-decoration: underline; font-size: 1rem; white-space: wrap;'
        }
        return 'color:' + color + '; font-size: 1rem; white-space: wrap;'
      }
    }
  },
  created() {
    this.initialize()
  },
  methods: {
    async initialize() {
      this.fullscreenLoading = true
      const temp = this.$route.path.split('/')
      this.id = temp[temp.length - 1]
      await this.getNotificationById(this.id)
      await this.getTableList()
      await this.getUidToUser()
      this.fullscreenLoading = false
    },
    async getNotificationById(id) {
      await getNotificationById(id).then(async(res) => {
        this.plusClick(res.data.id)
        this.notification = res.data
        this.notification.clicks = this.notification.clicks + 1
        if (this.notification.fid !== null) {
          this.downloadButtonVisible = true
          if (this.notification.tid !== 2) {
            const { data: res } = await getFilesByIds([this.notification.fid])
            this.fileName = res[0].fileName
            this.fileId = this.notification.fid
          } else if (this.notification.tid === 2) {
            const dataToSend = {}
            dataToSend.id = this.notification.fid
            getTrainsNoPages(dataToSend).then((res) => {
              this.fileName = res.data[0].title + '.pdf'
              this.fileId = res.data[0].last
            })
          }
        }
      }).catch().finally()
    },
    async getTableList() {
      const conditionData = {
        condition: {
          tid: this.$route.meta.tid
        },
        currentPage: 1,
        pageSize: 10
      }
      await getPublishedTitle(conditionData).then(res => {
        this.tableDataInside = res.data.rows
        for (let i = 0; i < this.tableDataInside.length; i++) {
          // eslint-disable-next-line eqeqeq
          if (this.id == this.tableDataInside[i].id) {
            this.tableDataInside[i].color = this.selectedColor
          } else {
            this.tableDataInside[i].color = this.normalColor
          }
        }
      }).finally(() => {
      })
    },
    getShortTitle(title) {
      const sizeOfWords = 1
      if (title.length > sizeOfWords) {
        return title.substring(0, sizeOfWords) + '...'
      } else {
        return title
      }
    },
    plusClick(id) {
      updateClicks(id).then(() => {})
    },
    async getUidToUser() {
      if (JSON.stringify(this.$store.getters.uidToUser) === '{}') {
        await this.$store.dispatch('users/getAllUsersNoPages').then(() => {
          this.publisher = this.$store.getters.uidToUser[this.notification.aid].name
        }).catch(() => {}).finally(() => {})
      } else {
        this.publisher = this.$store.getters.uidToUser[this.notification.aid].name
      }
    },
    handleDownloadAppendix() {
      setTimeout(() => {
        downloadFileCheckByIDs(this.fileId).then(res => {
          this.downloadProgressDialogVisible = true
          downloadFileByIDs(this.fileId, (e) => {
            this.downloadProgress = Math.round(e.loaded / e.total * 100)
          })
            .then(res => {
              setTimeout(() => {
                this.downloadProgressDialogVisible = false
                this.downloadProgress = 0
              }, 1000)
              const blob = res.data
              const reader = new FileReader()
              reader.readAsDataURL(blob)
              reader.onload = e => {
                // 模拟a标签点击
                const a = document.createElement('a')
                // // 后端设置的文件名称在res.headers的 "content-disposition": "form-data; name=\"attachment\"; filename=\"name.zip\""
                a.download = this.fileName
                a.href = e.target.result
                document.body.appendChild(a)
                a.click()
                document.body.removeChild(a)
              }
              return res
            })
            .finally(() => {
              // this.loading = false
            })
        })
      }, 500)
    }
  }
}
</script>

<style scoped>
.el-row-inline {
  /*display: flex;*/
  /*flex-flow: row wrap;*/
  height: 100% !important;
  width: 100% !important;
  /*flex-wrap: wrap;*/
  /*height: 100% !important;*/
}

.el-col {
  height: 96% !important;
}

.viewer-container {
  position: absolute !important;
  height: 100% !important;
  min-width: 100% !important;
}

.el-card {
  min-width: 100%;
  min-height: 100%;
  height: 100% !important;
}
</style>
