// Made by Zhang Son.
// Supervisored by Peng Son.
// Powered by Wang Editor.
<template>
  <div class="notification-container">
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
    <!-- 上传进度条 -->
    <el-dialog
      title="上传进度"
      :visible.sync="uploadProgressDialogVisible"
    >
      <el-alert
        v-if="uploadProgress < 100"
        show-icon
        title="正在上传中，请耐心等待..."
        type="info"
      />
      <el-progress v-if="uploadProgress < 100" :percentage="uploadProgress" color="#409eff" />
      <el-alert
        v-if="uploadProgress === 100"
        show-icon
        title="上传完成，正在处理文件，请勿关闭此窗口..."
        type="success"
      />
      <el-progress v-if="uploadProgress === 100" :percentage="uploadProgress" color="#9ACD32" />
    </el-dialog>
    <div v-if="tableVisible">
      <el-card style="border-radius: 10px; width: 98%; margin: 0 auto; margin-top: 20px" body-style="padding: 15px;">
        <div style="width: 98%; margin: 0 auto; text-align: left">
          <h2 v-if="$store.getters.roleId.includes(1) || $store.getters.roleId.includes(2)" style="color:red">您可以管理以下所有公告</h2>
          <h2 v-if="$store.getters.roleId.includes(3) || $store.getters.roleId.includes(4)" style="color:red">您可以管理以下您创建的公告</h2>
        </div>

        <div class="search-container">
          <el-input v-model="titleChosen" style="width: 200px; margin-right: 15px" placeholder="请输入标题" />
          <el-date-picker v-model="dateRange" type="daterange" style="margin-right: 15px" format="yyyy 年 MM 月 dd 日" value-format="yyyy-MM-dd" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" />
          <el-select v-model="typeChosen" style="width: 200px; margin-right: 15px" clearable collapse-tags placeholder="公告类型">
            <el-option v-for="item in activityType" :key="item.id" :label="item.namezh" :value="item.id" />
          </el-select>
          <el-button type="primary" icon="el-icon-search" circle class="el-button-divider" @click="select" />
          <el-button type="danger" icon="el-icon-close" round class="el-button-divider" @click="clearFilter">重置筛选
          </el-button>
          <el-button type="success" icon="el-icon-plus" round class="el-button-divider" @click="addNotification()">
            创建公告
          </el-button>
        </div>
      </el-card>
      <div class="table-container">
        <el-table ref="filterTable" v-loading="containerLoading" :data="tableData" style="width: 98%" highlight-current-row>
          <!-- 标题页查看 -->
          <el-table-column prop="title" width="500px" label="标题" header-align="center" align="center">
            <template slot-scope="scope">
              <el-button type="text" @click="showNotification(scope)"> {{ scope.row.title }}</el-button>
            </template>
          </el-table-column>
          <el-table-column prop="title" width="200px" label="发布人" header-align="center" align="center">
            <template slot-scope="scope">
              {{ uidToName[scope.row.aid] }}
            </template>
          </el-table-column>
          <el-table-column prop="tid" label="公告类型" header-align="center" align="center">
            <template slot-scope="scope">
              <el-tag :type="ActivityType[scope.row.tid].tag_type"> {{ setNotificationType(scope.row.tid) }}</el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="teachers" label="公告对象" width="300px" header-align="center" align="center">
            <template slot-scope="scope">
              <el-tag v-for="item in getSplitedTeachers(scope.row.teachers) " :key="item.id" style="margin-right: 5px;" :type="teacherNameToType[item]"> {{ item }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="date" label="创建时间" width="200px" header-align="center" align="center" />
          <el-table-column prop="clicks" label="点击次数" width="100px" header-align="center" align="center" />
          <el-table-column prop="published" label="发布状态" header-align="center" align="center">
            <template slot-scope="scope">
              <el-tag :type="ActivityType[scope.row.published + 1].tag_type">
                {{ setNotificationPublished(scope.row.published) }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column fixed="right" label="操作" width="150px" header-align="center" align="center">
            <template slot-scope="scope">
              <el-tooltip effect="dark" content="修改公告" placement="top" open-delay.number="300">
                <el-button type="primary" icon="el-icon-edit" circle @click="editNotification(scope)" />
              </el-tooltip>
              <el-tooltip effect="dark" content="删除公告" placement="top" open-delay.number="300">
                <el-button type="danger" icon="el-icon-delete" circle @click="deleteNotification(scope)" />
              </el-tooltip>
            </template>
          </el-table-column>

          <el-table-column fixed="right" label="" width="120px" header-align="center" align="center">
            <template slot-scope="scope">
              <el-button v-if="scope.row.published === 0" type="text" circle @click="publish(scope.row)"> <span style="color: darkturquoise;font-weight: bold"> 发布公告 </span> </el-button>
              <el-button v-if="scope.row.published === 1" type="text" circle @click="unpublish(scope.row)"> <span style="color: red"> 撤销公告 </span> </el-button>
            </template>
          </el-table-column>

        </el-table>
        <MyPagination ref="childPagination" style="margin-top: 10px; text-align: center" :top-current-page="currentPage" @selectByPage="selectSelfAdd" />
      </div>
    </div>

    <div v-if="editorVisible" class="editor-container">
      <div style="width: 98%; margin: 0 auto; margin-top: 10px">
        <el-card style="border-radius: 10px" body-style="padding: 15px;">
          <el-button type="text" icon="el-icon-back" @click="backToTable"> 返回上页</el-button>
          <el-form ref="createData1" :model="selectedNotification" :rules="rules" label-width="80px" label-position="left">
            <el-form-item label="标题" prop="title" style="display: inline-block; margin-bottom: 10px !important;">
              <el-input v-model="selectedNotification.title" style="width: 508px; margin-right: 50px " @input="change($event)" />
            </el-form-item>
            <el-form-item label="发布人" style="display: inline-block; width: 280px; margin-bottom: 0px !important; margin-right: 28px" prop="name">
              <el-input v-model="uidToName[selectedNotification.aid]" style="width: 200px;" disabled />
            </el-form-item>
            <el-form-item label="发布时间" style="display: inline-block; width: 280px; margin-bottom: 0px !important;" prop="date">
              <el-date-picker v-model="selectedNotification.date" type="datetime" disabled style="width: 200px" />
            </el-form-item>
            <br>
            <el-form-item label="公告对象" style="display: inline-block; margin-right: 50px; margin-bottom: 0px !important;" prop="teachers">
              <el-checkbox-group v-model="selectedNotification.teachers">
                <el-checkbox v-for="teacher in teachers" :key="teacher.id" :label="teacher.id" :value="teacher.id">
                  {{ teacher.username + teacher.name }}老师组
                </el-checkbox>
              </el-checkbox-group>
            </el-form-item>
            <el-form-item label="通知类型" style="display: inline-block; margin-bottom: 0px !important;" prop="tid">
              <el-radio-group v-model="selectedNotification.tid" disabled>
                <el-radio v-for="item in activityType" :key="item.id" :label="item.id">{{ item.namezh }}</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item v-if="selectedNotification.tid===2" label="成果选择" :prop="selectedNotification.fid === null?selectedNotification.fid:selectedNotification.fid.toString()">
              <el-cascader
                v-model="selectedNotification.fid"
                placeholder="请选择您的成果"
                :options="trainOptions"
                style="width: 50%"
                :props=" { emitPath:false } "
                clearable
              />
              <br>
              <span style="color: red; font-weight: bold">(Tip:如果您未在培养环节中确定最终版本，成果将不会在此处显示)</span>
            </el-form-item>
          </el-form>
          <el-upload v-if="selectedNotification.tid!==2" ref="uploadFile" :file-list.sync="fileList" style="display: inline-block; margin-left: 0px;" :auto-upload="false" action accept=".*" :limit="1" :on-remove="handleFileRemove" :on-change="handleFileChange">
            <el-button v-if="uploadFileButtonVisible" slot="trigger" size="medium" round type="primary">选取附件</el-button>
          </el-upload>
        </el-card>
      </div>
      <div>
        <el-row>
          <el-col :span="12">
            <el-card style="margin-top: 10px; margin-right: 3px; border-radius: 10px" body-style="padding: 5px">
              <div style="border: 1px solid #ccc;">
                <Toolbar style="border-bottom: 1px solid #ccc" :editor="editor" :default-config="toolbarConfig" :mode="mode" />
                <Editor v-model="html" style="height: 800px; overflow-y: auto;" :default-config="editorConfig" :mode="mode" @onChange="onChange" @onCreated="onCreated" />
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card style="margin-top: 10px; height: 893px; border-radius: 10px; overflow-y:auto" body-style="padding: 5px">
              <p v-html="getHTML" />
            </el-card>
          </el-col>
        </el-row>
      </div>
      <div style="text-align:center; margin: 10px auto;">
        <el-button v-loading.fullscreen.lock="fullScreenLoading" style="align-items:center" type="primary" round size="medium" @click="update('createData1')">保存修改</el-button>
      </div>
    </div>

    <div v-if="viewerVisible" class="viewer-container">
      <el-button type="text" style="margin-left: 15px;" icon="el-icon-back" @click="backToTable"> 返回上页</el-button>
      <el-row type="flex" justify="center" align="middle">
        <!-- <el-col :xs="24" :sm="24" :lg="4">
          <el-card class="box-card" style="margin-left:20px; height: 800px">
            <div slot="header" class="clearfix">
              <span>通知列表</span>
              <el-button style="float: right; padding: 3px 0" type="text">操作按钮</el-button>
            </div>
          </el-card>
        </el-col> -->

        <el-card class="box-card" style="width: 70%; border-radius: 10px; height: 840px; overflow-y:auto">
          <div>
            <p v-html="getHTML" />
            <div v-if="downloadButtonVisible">
              <hr>
              <p><strong>附件下载</strong></p>
              <el-button type="text" @click="handleDownloadAppendix">{{ fileName }}</el-button>
            </div>

          </div>
        </el-card>

        <!-- <el-col :xs="24" :sm="24" :lg="4">
          <el-card class="box-card" style="margin-right:20px; height: 840px">
            <div slot="header" class="clearfix">
              <span>通知附件</span>
            </div>
            <div>
              <el-button v-if="downloadButtonVisible" type="text" @click="handleDownloadAppendix">{{ fileName }}</el-button>
            </div>
          </el-card>
        </el-col> -->
      </el-row>
    </div>

    <!-- 创建表单 -->
    <el-dialog class="el-dialog__wrapper" title="创建新公告" append-to-body :visible.sync="createDialogVisible" width="650px" :before-close="handleClose">
      <el-form ref="createData2" :model="createData" :rules="rules" label-width="auto" label-position="left">
        <el-form-item label="标题" prop="title" style="margin-bottom: 20px !important;">
          <el-input v-model="createData.title" style="width: 515px; margin-right: 15px" />
        </el-form-item>
        <el-row>
          <el-col :span="12">
            <el-form-item label="发布人" prop="name" style="margin-bottom: 15px !important;">
              <el-input v-model="createData.name" style="width: 200px; margin-right: 15px" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发布时间" prop="date" style="margin-bottom: 15px !important;">
              <el-date-picker v-model="createData.date" type="datetime" disabled style="width: 200px" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="公告对象" style="margin-bottom: 10px !important;" prop="teachers">
          <el-checkbox-group v-model="createData.teachers">
            <el-checkbox v-for="teacher in teachers" :key="teacher.id" :label="teacher.id" :value="teacher.id">
              {{ teacher.username + teacher.name }}老师组
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="通知类型" style="margin-bottom: 0 !important;" prop="tid">
          <el-radio-group v-model="createData.tid">
            <el-radio v-for="item in activityType" :key="item.id" style="width: 108px" :label="item.id">{{ item.namezh }}</el-radio>
          </el-radio-group>
        </el-form-item>

      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button v-loading.fullscreen.lock="fullScreenLoading" type="primary" @click.native="createConfirm('createData2')">确 定</el-button>
        <el-button @click.native="createDialogVisible = false">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import '@wangeditor/editor/dist/css/style.css'
import MyPagination from '@/views/public/MyPagination'

import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { getActivityType } from '@/api/activities'
import {
  saveNotification,
  updateNotification,
  deleteByIds,
  getSelfAddTitle,
  getNotificationById
} from '@/api/notification'
import { uploadFile, downloadFileCheckByIDs, downloadFileByIDs, deleteFile, getFilesByIds } from '@/api/upload'
import { getSelfPublished, getTrainsNoPages, getTrainTypes } from '@/api/training'

const ActivityType = {
  1: { tag_type: 'danger' },
  2: { tag_type: 'success' },
  3: { tag_type: 'warning' },
  4: { tag_type: 'info' }
}

export default {
  name: 'CreateNotification',
  components: {
    MyPagination,
    Editor,
    Toolbar
  },
  data() {
    return {
      downloadProgress: 0,
      uploadProgress: 0,
      downloadProgressDialogVisible: false,
      uploadProgressDialogVisible: false,
      containerLoading: false,
      fullScreenLoading: false,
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
      ActivityType,
      teacherNameToType: {}, // 教师名称到颜色的映射
      // content: '<p>第一行默认为标题</p>',
      content: '',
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
      dateRange: '',
      beforeTitle: '<h1 style="text-align: center;"><strong>',
      titleHtml: '',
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
        aid: [{ required: true, message: '请输入发布人', trigger: 'blur' }],
        date: [{ required: true, message: '请输入发布时间', trigger: 'blur' }],
        tid: [{ required: true, message: '请选择公告类型', trigger: 'change' }],
        fid: [{ required: true, message: '请选择公告的成果链接', trigger: 'change' }],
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
      typeChosen: [],
      trainOptions: [],
      allTrainType: []
    }
  },
  computed: {
    setNotificationType() {
      return tid => {
        return this.activityType[tid].namezh
      }
    },
    setNotificationPublished() {
      return published => {
        if (published === 0) {
          return '未发布'
        } else {
          return '已发布'
        }
      }
    },
    getHTML() {
      return this.beforeTitle + this.selectedNotification.title + this.afterTitle + '<h4 style="text-align: center; font-family: 楷体;"> 发布人：' + this.uidToName[this.selectedNotification.aid] + '&nbsp&nbsp&nbsp&nbsp发布时间：' + this.selectedNotification.date + '</h4>' + this.html

      // return this.beforeTitle + this.titleHtml + this.afterTitle + '<h4 style="text-align: center; font-family: 楷体;"> 发布人：' + this.uidToName[this.selectedNotification.aid] + '&nbsp&nbsp&nbsp&nbsp发布时间：' + this.selectedNotification.date + '</h4>' + this.html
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
  created() {},
  mounted() {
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
      await this.getTeachers()
      await this.selectSelfAdd()
      this.closeLoading()
    },
    change(e) {
      this.$forceUpdate()
    },
    onChange(editor) {},
    onCreated(editor) {
      this.editor = Object.seal(editor) // 一定要用 Object.seal() ，否则会报错
    },
    async select() {
      this.containerLoading = true
      await this.selectSelfAdd()
      setTimeout(() => {
        this.containerLoading = false
      }, 500)
    },
    clearFilter() {
      this.titleChosen = ''
      this.dateRange = ''
      this.typeChosen = ''
      setTimeout(() => {
        this.select()
      }, 0)
    },
    resetSelectedNotification() {
      this.selectedNotification = {
        name: '',
        teachers: [],
        tid: '',
        date: '',
        title: '',
        clicks: 0,
        published: 0,
        contents: ''
      }
    },
    addNotification() {
      this.createData.name = this.$store.getters.name
      this.createData.date = this.getCurrentTime()
      this.createDialogVisible = true
      while (this.$refs['createData2']) {
        this.$refs['createData2'].resetFields()
        break
      }
    },
    handleFileChange(file, fileList) {
      if (file.size / 1024 / 1024 > 20) {
        this.$message({
          type: 'error',
          message: '上传文件大小不能超过20MB'
        })
        fileList.pop()
      } else {
        this.fileList = fileList
      }
    },
    handleFileRemove(file, fileList) {
      this.fileList = fileList
    },
    getSplitedTeachers(teachers) {
      const teachersName = []
      teachers = teachers.split(',').reverse()
      for (let i = 0; i < teachers.length; i++) {
        teachersName.push(this.$store.getters.uidToUser[parseInt(teachers[i])].name)
      }
      return teachersName
    },
    async update(formName) {
      this.$refs[formName].validate(async(valid) => {
        if (valid) {
          if (this.selectedNotification.tid !== 2) {
            // this.containerLoading = true
            // this.fullScreenLoading = true
            const dataToSend = JSON.parse(JSON.stringify(this.selectedNotification))
            if (this.fileList.length === 0) {
              if (this.selectedNotification.fid) {
                // delete file
                deleteFile(this.selectedNotification.fid).then(() => {
                })
                dataToSend.fid = -1
              }
            } else {
              // eslint-disable-next-line no-prototype-builtins
              if (!this.fileList[0].hasOwnProperty('fid')) {
                if (this.selectedNotification.fid) {
                  // delete & upload
                  deleteFile(this.selectedNotification.fid).then(() => {
                  })
                }
                const file = this.fileList[0]
                const formData = new FormData()
                formData.append('uploadFile', file.raw)
                formData.append('fileName', file.name)
                formData.append('type', '公告附件')
                formData.append('uid', this.selectedNotification.aid)
                formData.append('uploadTime', this.getMyTime(new Date()))
                formData.append('fileSize', file.size)
                formData.append('note', '')
                this.uploadProgressDialogVisible = true
                await uploadFile(formData, (e) => {
                  this.uploadProgress = Math.round(e.loaded / e.total * 100)
                }).then(res => {
                  dataToSend.fid = res.data
                  setTimeout(() => {
                    this.uploadProgressDialogVisible = false
                    this.uploadProgress = 0
                  }, 1000)
                })
              }
            }
            dataToSend.aid = this.selectedNotification.aid
            dataToSend.teachers = dataToSend.teachers.join(',')
            dataToSend.contents = this.html
            dataToSend.date = this.getCurrentTime()
            // dataToSend.title = this.editor.getText().trim().split('\n')[0]
            dataToSend.title = this.selectedNotification.title
            await updateNotification(dataToSend).then(() => {
              setTimeout(() => {
                this.editorVisible = false
                this.tableVisible = true
                // this.containerLoading = false
                // this.fullScreenLoading = false
                setTimeout(() => {
                  this.select()
                }, 0)
              }, 500)
            })
            setTimeout(() => {
            }, 500)
          } else if (this.selectedNotification.tid === 2) {
            // this.fullScreenLoading = true
            const dataToSend = JSON.parse(JSON.stringify(this.selectedNotification))
            dataToSend.aid = this.selectedNotification.aid
            dataToSend.teachers = dataToSend.teachers.join(',')
            dataToSend.contents = this.html
            dataToSend.date = this.getCurrentTime()
            // dataToSend.title = this.editor.getText().trim().split('\n')[0]
            dataToSend.title = this.selectedNotification.title
            dataToSend.fid = this.selectedNotification.fid
            updateNotification(dataToSend).then(() => {
              setTimeout(() => {
                this.editorVisible = false
                this.tableVisible = true
                // this.containerLoading = false
                setTimeout(() => {
                  this.select()
                }, 0)
                // this.fullScreenLoading = false
              }, 500)
            })
            setTimeout(() => {
            }, 500)
          }
        } else {
          this.$message.error('您正在发布论文动态，请链接您的论文成果！')
        }
      })
    },
    publish(row) {
      const dataToSend = {}
      dataToSend.id = row.id
      dataToSend.aid = row.aid
      dataToSend.date = this.getCurrentTime()
      dataToSend.published = 1
      updateNotification(dataToSend).then(() => {
        this.select()
      })
    },
    unpublish(row) {
      const dataToSend = {}
      dataToSend.id = row.id
      dataToSend.aid = row.aid
      // dataToSend.date = this.getCurrentTime()
      dataToSend.published = 0
      updateNotification(dataToSend).then(() => {
        this.select()
      })
    },
    createConfirm(formName) {
      this.$refs[formName].validate(async valid => {
        if (valid) {
          this.resetSelectedNotification()
          // this.fullScreenLoading = true
          setTimeout(() => {
            // this.fullScreenLoading = false
            const dataToSend = JSON.parse(JSON.stringify(this.createData))
            dataToSend.aid = this.$store.getters.id
            dataToSend.teachers = dataToSend.teachers.join(',')
            dataToSend.clicks = 0
            dataToSend.published = 0
            saveNotification(dataToSend).then(res => {
              this.selectedNotification.id = res.data
              this.selectedNotification.date = this.createData.date
              this.selectedNotification.title = this.createData.title
              this.selectedNotification.tid = this.createData.tid
              this.selectedNotification.aid = dataToSend.aid
              this.selectedNotification.teachers = this.createData.teachers
              this.selectedNotification.fid = null // ?
              this.selectedNotification.clicks = 0
              this.html = ''
              this.$alert('请填写公告内容', '', {
                confirmButtonText: '确认',
                callback: () => {
                  this.createDialogVisible = false
                  if (this.selectedNotification.tid === 2) {
                    this.getSelfTrains().then(() => {
                      this.editorVisible = true
                      this.tableVisible = false
                    })
                  } else {
                    this.editorVisible = true
                    this.tableVisible = false
                  }
                }
              })
            }).finally(() => {
              // this.fullScreenLoading = false
            })
          }, 1000)
        }
      })
    },
    backToTable() {
      this.editorVisible = false
      this.tableVisible = true
      this.viewerVisible = false
      this.downloadButtonVisible = false
      setTimeout(() => {
        this.select()
      }, 0)
    },
    async getAllActivityType() {
      await getActivityType()
        .then(res => {
          for (let i = 0; i < res.data.length; i++) {
            this.activityType[res.data[i].id] = res.data[i]
            this.activityType[res.data[i].id].type = i + 1
          }
        })
        .catch(() => {})
    },
    async getTeachers() {
      const hasAllUsers = this.$store.getters.alluserflag
      if (!hasAllUsers) {
        await this.$store
          .dispatch('users/getAllUsersNoPages')
          .then(() => {
            this.allUsers = this.$store.state.users.selectUsersInfo
            for (let i = 0; i < this.allUsers.length; i++) {
              this.uidToName[this.allUsers[i].id] = this.allUsers[i].name
              // 含有教师
              if (this.allUsers[i].roleId.includes(2)) {
                this.teachers.push(this.allUsers[i])
              }
            }
          })
          .catch(() => {})
      } else {
        this.allUsers = this.$store.state.users.selectUsersInfo
        for (let i = 0; i < this.allUsers.length; i++) {
          this.uidToName[this.allUsers[i].id] = this.allUsers[i].name
          if (this.allUsers[i].roleId.includes(2)) {
            this.teachers.push(this.allUsers[i])
          }
        }
      }
      const allTypes = ['primary', 'success', 'info', 'warning']
      // 用教师在教师数组的index取模建立一份名称到颜色类型的映射
      for (let i = 0; i < this.teachers.length; i++) {
        this.teacherNameToType[this.teachers[i].name] = allTypes[i % allTypes.length]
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
    },
    handleClose(done) {
      done()
    },
    async selectSelfAdd() {
      const conditionData = {
        condition: {
          title: this.titleChosen,
          tid: this.typeChosen,
          aid: this.$store.getters.id
        },
        currentPage: this.$refs.childPagination.currentPage,
        pageSize: this.$refs.childPagination.pageSize
      }
      if (this.dateRange !== null) {
        if (this.dateRange[0] !== undefined) {
          conditionData.condition.date = this.dateRange[0] + ' 00:00:00'
        }
        if (this.dateRange[1] !== undefined) {
          conditionData.condition.date2 = this.dateRange[1] + ' 23:59:59'
        }
      }
      this.containerLoading = true
      await getSelfAddTitle(conditionData).then(res => {
        this.tableData = res.data.rows
        this.$refs.childPagination.totalCount = res.data.totalCount
        this.containerLoading = false
      }).catch(() => {
        this.containerLoading = false
      })
    },
    editNotification(scope) {
      // this.fullScreenLoading = true
      getNotificationById(scope.row.id).then((res) => {
        this.selectedNotification = res.data
        this.selectedNotification.teachers = this.selectedNotification.teachers.split(',')
        for (let i = 0; i < this.selectedNotification.teachers.length; i++) {
          this.selectedNotification.teachers[i] = parseInt(this.selectedNotification.teachers[i])
        }
        this.html = this.selectedNotification.contents
        this.fileList.length = 0
        this.uploadFileButtonVisible = true
        if (this.selectedNotification.tid === 2) {
          // 如果是论文动态，查询培养环节
          this.getSelfTrains()
        }
        if (this.selectedNotification.fid !== null) {
          if (this.selectedNotification.tid !== 2) {
            // 如果是非论文动态，查询文件名称
            getFilesByIds([this.selectedNotification.fid]).then(res => {
              this.fileList.push({
                name: res.data[0].fileName,
                fid: res.data[0].id
              })
            })
          }
        }
        this.editorVisible = true
        this.tableVisible = false
        // this.fullScreenLoading = false
        console.log('selectedNotification', this.selectedNotification)
        console.log('selectedNotification.tid', this.selectedNotification.tid)
        console.log('selectedNotification.fid', this.selectedNotification.fid)
      })
    },
    async deleteNotification(scope) {
      await deleteByIds([scope.row.id]).then(() => {
        this.select()
      })
    },
    getTrainType() {
      getTrainTypes().then((res) => {
        console.log('res', res)
        this.allTrainType = res.data
      })
    },
    async getSelfTrains() {
      this.trainOptions = []
      const dataToSend = {}
      dataToSend.uid = this.selectedNotification.aid
      if (this.allTrainType.length === 0) {
        await this.getTrainType()
      }
      await getSelfPublished(dataToSend).then(res => {
        console.log('allTrainType', this.allTrainType)
        for (let i = 0; i < this.allTrainType.length; i++) {
          this.trainOptions.push({
            value: this.allTrainType[i].id,
            label: this.allTrainType[i].namezh,
            children: []
          })
        }
        for (let i = 0; i < res.data.length; i++) {
          for (let j = 0; j < this.trainOptions.length; j++) {
            if (res.data[i].tid === this.trainOptions[j].value) {
              this.trainOptions[j].children.push({
                value: res.data[i].id,
                label: res.data[i].title
              })
            }
          }
        }
        console.log('trainOptions', this.trainOptions)
      })
    },
    async showNotification(scope) {
      // this.fullScreenLoading = true
      getNotificationById(scope.row.id).then((res) => {
        this.selectedNotification = res.data
        if (this.selectedNotification.fid !== null) {
          this.downloadButtonVisible = true
          if (this.selectedNotification.tid !== 2) {
            getFilesByIds([this.selectedNotification.fid]).then((fileRes) => {
              this.fileName = fileRes.data[0].fileName
              this.fileId = fileRes.data[0].id
            })
          } else if (this.selectedNotification.tid === 2) {
            const dataToSend = {}
            dataToSend.id = this.selectedNotification.fid
            getTrainsNoPages(dataToSend).then((res) => {
              this.fileName = res.data[0].title + '.pdf'
              this.fileId = res.data[0].last
            })
          }
        }
        this.editorVisible = false
        this.tableVisible = false
        this.html = this.selectedNotification.contents
        this.viewerVisible = true
        // this.fullScreenLoading = false
      }).catch(() => {})
    },
    getCurrentTime() {
      const date = new Date()
      const Y = date.getFullYear() + '-'
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ' '
      const h = (date.getHours() < 10 ? '0' + date.getHours() : date.getHours()) + ':'
      const m = (date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()) + ':'
      const s = date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds()
      return Y + M + D + h + m + s
    },
    getMyTime(timestamp) {
      const date = new Date(timestamp)
      const Y = date.getFullYear() + '-'
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ' '
      const h = (date.getHours() < 10 ? '0' + date.getHours() : date.getHours()) + ':'
      const m = (date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()) + ':'
      const s = date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds()
      return Y + M + D + h + m + s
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
  height: 900px !important;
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
  width: 98%;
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

/*.el-row {*/
/*  !*margin-bottom: 20px;*!*/
/*  display: flex;*/
/*  flex-wrap: wrap*/
/*}*/
/*.el-row .el-card {*/
/*  min-width: 100%;*/
/*  height: 100%;*/
/*}*/
</style>
