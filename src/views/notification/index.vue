// Made by Zhang Son.
// Supervisored by Peng Son.
// Powered by Wang Editor.
<template>
  <div class="notification-container">
    <div v-if="tableVisible">

      <div style="width: 98%; margin: 0 auto">
        <div class="asset-detail-tabs">
          <el-tabs v-model="activeActivity" tab-position="top" :stretch="true" type="card" @tab-click="handleTabClick">
            <el-tab-pane v-for="item in activityType " :key="item.id" :label="item.namezh" :name="item.id + ''" />
            <!--            <el-tab-pane label="学术动态" name="1" />-->
            <!--            <el-tab-pane label="体育动态" name="2" />-->
            <!--            <el-tab-pane label="团建动态" name="3" />-->
            <!--            <el-tab-pane label="其他动态" name="4" />-->
          </el-tabs>
        </div>
        <div class="search-container">
          <el-input v-model="titleChosen" style="width: 200px; margin-right: 15px" placeholder="请输入标题" />
          <el-date-picker v-model="dateRange" type="daterange" style="margin-right: 15px" format="yyyy 年 MM 月 dd 日" value-format="yyyy-MM-dd" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" />
          <el-button type="primary" icon="el-icon-search" circle class="el-button-divider" @click="select" />
          <el-button type="danger" icon="el-icon-close" round class="el-button-divider" @click="clearFilter">
            重置筛选
          </el-button>
        </div>
        <div class="table-container">
          <el-table ref="filterTable" v-loading="fullscreenLoading" :data="tableData" style="width: 98%" highlight-current-row>
            <el-table-column prop="title" width="500px" label="标题" header-align="center" align="center">
              <template slot-scope="scope">
                <router-link style="color: #0a84ff; text-decoration: underline" :to="getRouterLink(scope.row)"> {{ scope.row.title }} </router-link>
              </template>
            </el-table-column>
            <el-table-column prop="date" label="发布时间" header-align="center" align="center" />
            <el-table-column prop="name" label="发布人" header-align="center" align="center">
              <template slot-scope="scope">
                <!-- <el-tag :type="success"> {{ uidToName[scope.row.aid] }}</el-tag> -->
                <el-tag type="success"> {{ uidToName[scope.row.aid] }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="clicks" label="点击次数" header-align="center" align="center">
              <template slot-scope="scope">
                <el-tag effect="dark" :type="getClicksType(scope.row.clicks)"> {{ scope.row.clicks }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
          <MyPagination ref="childPagination" style="margin-top: 10px; text-align: center" :top-current-page="currentPage" @selectByPage="selectPublished" />
        </div>
      </div>
    </div>
  </div>

</template>

<script>
import '@wangeditor/editor/dist/css/style.css'
import MyPagination from '@/views/public/MyPagination'
import { getAllUsersNoPages } from '@/api/user'

import { getActivityType } from '@/api/activities'
import { getPublishedTitle } from '@/api/notification'

const TeacherType = {
  李长河: 'primary',
  刘小波: 'success',
  曾三友: 'info',
  朱媛: 'warning'
}

export default {
  name: 'Notification',
  components: {
    MyPagination
  },
  data() {
    return {
      fullscreenLoading: false,
      allUsers: [],
      uidToName: {},
      editor: null,
      html: '',
      toolbarConfig: {},
      editorConfig: {
        placeholder: '请在此处输入正文，请注意：正文中请勿超过4张图片，否则会造成卡顿',
        MENU_CONF: {
          uploadImage: {
            server: '/files/upload',
            base64LimitSize: 1024 * 1024 // 10 MB大小直接搞成base64
          }
        }
      },
      author: '',
      lastModifiedDate: '',
      mode: 'default', // or 'simple'
      TeacherType,
      content: '<p>第一行默认为标题</p>',
      markdown: '',
      defaultOptions: {
        minHeight: '1000px',
        language: 'zh_CN',
        useCommandShortcut: true,
        usageStatistics: false,
        hideModeSwitch: false,
        toolbarItems: [['heading', 'bold', 'italic', 'strike'], ['hr', 'quote'], ['ul', 'ol', 'task', 'indent', 'outdent'], ['table', 'image', 'link'], ['code', 'codeblock'], ['scrollSync']]
      },
      editorVisible: false,
      createDialogVisible: false,
      tableVisible: true,
      titleChosen: '',
      tableData: [],
      tableDataInside: [],
      dateRange: [],
      beforeTitle: '<h1 style="text-align: center;"><strong>',
      afterTitle: '</strong></h1>',
      activityType: {},
      createData: {
        name: '',
        teachers: [],
        tid: '',
        date: '',
        title: ''
      },
      teachers: [],
      rules: {
        title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
        name: [{ required: true, message: '请输入发布人', trigger: 'blur' }],
        date: [{ required: true, message: '请输入发布时间', trigger: 'blur' }],
        tid: [{ required: true, message: '请选择公告类型', trigger: 'change' }],
        teachers: [{ type: 'array', required: true, message: '请至少选择一个公告对象', trigger: 'change' }]
      },
      selectedNotification: {},
      currentPage: 1,
      viewerVisible: false,
      uploadFileButtonVisible: true,
      fileList: [],
      returnFileList: [],
      fileId: null,
      fileName: '',
      downloadButtonVisible: false,
      typeChosen: 1,
      activeActivity: '1',
      insideFlag: false,
      normalColor: '#00BFFF',
      selectedColor: '#FF0000',
      loading: {}
    }
  },
  computed: {
    getClicksType() {
      return click => {
        if (click % 2 === 0) {
          return 'success'
        } else {
          return 'primary'
        }
      }
    },
    getRouterLink() {
      return row => {
        return '/notification/information/' + row.id
      }
    }
  },
  watch: {
    fileList: {
      handler(newVal) {
        if (newVal.length === 0) {
          this.uploadFileButtonVisible = true
        } else {
          this.uploadFileButtonVisible = false
        }
      },
      deep: true,
      immediate: true
    }
  },
  mounted() {
    if (this.$route.query.activity !== undefined) {
      this.activeActivity = this.$route.query.activity
      this.typeChosen = parseInt(this.activeActivity)
    }
  },
  created() {
    this.initPage()
  },
  beforeDestroy() {
    const editor = this.editor
    if (editor == null) return
    editor.destroy() // 组件销毁时，及时销毁编辑器
  },
  methods: {
    async initPage() {
      this.openLoading()
      await this.getAllActivityType()
      await this.getAllUserInfo()
      await this.selectPublished()
      this.closeLoading()
    },
    async select() {
      await this.selectPublished()
    },
    clearFilter() {
      this.titleChosen = ''
      this.dateRange = ''
      setTimeout(() => {
        this.select()
      }, 0)
    },
    handleTabClick(tab, event) {
      // console.log(parseInt(tab.name), event)
      this.typeChosen = parseInt(tab.name)
      setTimeout(() => {
        this.select()
      }, 0)
    },
    async getAllUserInfo() {
      const { data: res } = await getAllUsersNoPages()
      this.allUsers = res
      for (const user of res) {
        if (user.roleId.includes(1)) {
          this.uidToName[user.id] = '管理员'
        } else {
          this.uidToName[user.id] = user.name
        }
        if (user.roleId.includes(2)) {
          this.teachers.push(user)
        }
      }
    },
    getAllActivityType() {
      getActivityType()
        .then(res => {
          for (let i = 0; i < res.data.length; i++) {
            this.activityType[res.data[i].id] = res.data[i]
            this.activityType[res.data[i].id].type = i + 1
          }
        })
        .catch(() => {})
    },
    selectPublished() {
      this.fullscreenLoading = true
      const conditionData = {
        condition: {
          title: this.titleChosen,
          date: this.dateRange[0],
          date2: this.dateRange[1],
          tid: this.typeChosen
        },
        currentPage: this.$refs.childPagination.currentPage,
        pageSize: this.$refs.childPagination.pageSize
      }
      getPublishedTitle(conditionData).then(res => {
        this.tableData = res.data.rows
        this.$refs.childPagination.totalCount = res.data.totalCount
        this.fullscreenLoading = false
      })
    },
    openLoading() {
      this.loading = this.$loading({
        lock: true,
        text: '数据加载中，请稍后',
        spinner: 'el-icon-loading',
        background: 'rgba(255, 255, 255, 1)'
      })
    },
    closeLoading() {
      this.loading.close()
    }
  }
}
</script>

<style>
.editor-container > div:nth-child(2) {
  width: 98%;
  margin: 0 auto;
  height: 700px !important;
}

.notification-container {
  width: 100%;
  height: 100%;
  /* background-color: #f5f5f5; */
}

.search-container {
  width: 98%;
  margin: 0 auto;
  margin-top: 20px !important;
}

.el-card {
  background-color: rgb(255, 255, 255);
}

.table-container {
  width: 100%;
  margin: 0 auto;
  margin-top: 20px;
}

.el-dialog__wrapper {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  overflow: auto;
  margin: 0;
}
.el-tabs__item {
  /* 修改为您想要的文字大小 */
  font-size: 16px !important;
}

.asset-detail-tabs {
  display: inline-block;
  vertical-align: top;
  width: 100%;
  /* min-height: 400px; */
  margin: 0px;
  margin-top: 20px;
  background-color: #fff;
}

/* 修改tab-item样式 */
.asset-detail-tabs .el-tabs__item {
  width: 166px;
  height: 47px;
  line-height: 47px;
  text-align: center;
  font-size: 16px;
  font-weight: bold;
}

/* 修改nav背景色 */
.asset-detail-tabs .el-tabs__nav-scroll {
  background-color: #eceef3;
}

/* 去除顶部线 */
.asset-detail-tabs .el-tabs--card .el-tabs__header .el-tabs__nav {
  border: none;
}

.asset-detail-tabs .el-tabs--card .el-tabs__header {
  margin-bottom: 0 !important;
}

/* 内容区 */
.asset-detail-tabs .el-tabs__content {
  text-align: center !important;
}

/* 选中时样式设置 */
.asset-detail-tabs .el-tabs--card .el-tabs__header .el-tabs__item.is-active {
  background-color: rgba(128, 128, 128, 100);
  color: rgba(255, 255, 255, 100);
}
</style>
