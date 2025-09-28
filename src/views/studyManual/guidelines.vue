<template>
  <!--  <div v-if="$route.path === '/studymanual/introduction'">-->
  <div>
    <div>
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
      <!-- 上传文件对话框 -->
      <el-dialog title="添加办事指南" :visible.sync="saveStudyManualVisible" append-to-body width="500px" center>
        <span>
          <el-divider><i class="el-icon-warning" />基本信息</el-divider>
          <el-form ref="studyManualForm" status-icon :model="studyManual" :rules="rules" label-width="50px">
            <el-form-item label="名称" prop="name">
              <el-input v-model="studyManual.name" />
            </el-form-item>
          </el-form>
          <el-divider><i class="el-icon-warning" />文件上传</el-divider>
          <el-upload
            id="upload-v"
            ref="upload"
            style="text-align: center"
            action="none"
            :limit="1"
            :auto-upload="false"
            :on-change="checkType"
            :on-remove="handleRemove"
            :on-exceed="exceed"
            :file-list="fileList"
            accept=".pdf"
            drag
          >
            <i class="el-icon-upload" />
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            <div slot="tip" class="el-upload__tip">请上传.pdf文件,且不超过100MB</div>
          </el-upload>
        </span>
        <span slot="footer" class="dialog-footer">
          <el-button @click="saveStudyManualVisible = false">取 消</el-button>
          <el-button type="primary" @click="saveStudyManual()">确 定</el-button>
        </span>
      </el-dialog>
      <el-dialog title="更新指南内容" :visible.sync="updateStudyManualVisible" append-to-body width="500px" center>
        <span>
          <el-divider><i class="el-icon-warning" />基本信息</el-divider>
          <el-form ref="studyManualForm" status-icon :model="selectedStudyManual" :rules="rules" label-width="50px">
            <el-form-item label="名称" prop="name">
              <el-input v-model="selectedStudyManual.name" />
            </el-form-item>
          </el-form>
          <el-divider><i class="el-icon-warning" />文件上传</el-divider>
          <el-upload
            id="upload-v"
            ref="upload"
            style="text-align: center"
            action="none"
            :limit="1"
            :auto-upload="false"
            :on-change="checkType"
            :on-remove="handleRemove"
            :on-exceed="exceed"
            :file-list="fileList"
            accept=".pdf"
            drag
          >
            <i class="el-icon-upload" />
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            <div slot="tip" class="el-upload__tip">请上传.pdf文件,且不超过100MB</div>
          </el-upload>
        </span>
        <span slot="footer" class="dialog-footer">
          <el-button @click="updateStudyManualVisible = false">取 消</el-button>
          <el-button type="primary" @click="updateStudyManual()">确 定</el-button>
        </span>
      </el-dialog>
      <el-dialog title="新增附件" :visible.sync="uploadAttachmentVisible" append-to-body width="500px" center>
        <span>
          <el-divider><i class="el-icon-warning" />附件上传</el-divider>
          <el-upload
            id="upload-v"
            ref="upload"
            style="text-align: center"
            action="none"
            :limit="1"
            :auto-upload="false"
            :on-change="checkTypeForAttachment"
            :on-remove="handleRemove"
            :on-exceed="exceed"
            :file-list="fileList"
            accept="*"
            drag
          >
            <i class="el-icon-upload" />
            <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            <div slot="tip" class="el-upload__tip">上传的文件不超过100MB</div>
          </el-upload>
        </span>
        <span slot="footer" class="dialog-footer">
          <el-button @click="uploadAttachmentVisible = false">取 消</el-button>
          <el-button type="primary" @click="uploadAttachment()">确 定</el-button>
        </span>
      </el-dialog>

    </div>
    <el-container>
      <el-menu
        :default-active="selectedChapter"
        class="el-menu-vertical-demo"
        :v-bind="studyManualChapters"
        style="text-align: center"
        @select="handleSelect"
      >
        <el-menu-item v-for="chapter in studyManualChapters" :key="chapter.id" :index="chapter.id">
          <i class="el-icon-menu" />
          <span slot="title"> {{ chapter.name }}</span>
        </el-menu-item>
        <el-button v-if="$store.getters.roles.includes('admin')" type="text" plain style="text-align: center" icon="el-icon-plus" @click="saveStudyManualVisible = true">新增指南</el-button>
      </el-menu>
      <el-main style="text-align: center">
        <!-- <span v-if="studyManualChapters.length === 0" style="color: red; font-size: 40px"> 进入了知识的荒原 </span>-->
        <el-alert
          v-if="viewProgress < 100"
          show-icon
          title="正在加载/下载中，请耐心等待..."
          type="info"
        />
        <el-progress v-if="viewProgress < 100" :percentage="viewProgress" color="#409eff" />
        <el-alert
          v-if="viewProgress === 100"
          show-icon
          title="加載完成..."
          type="success"
        />
        <el-progress v-if="viewProgress === 100" :percentage="viewProgress" color="#9ACD32" />
        <PDFViewer v-if="studyManualChapters.length !== 0" :url="tmpLiterPDFUrl" />
      </el-main>
      <el-aside v-if="screenWidth > 1500 && studyManualChapters.length !== 0" style="margin-top: 20px" width="300px">
        <div v-if="$store.getters.roles.includes('admin')">
          <el-divider> <i class="el-icon-warning" />
            指南管理
          </el-divider>
          <div style="text-align: center">
            <el-button type="warning" icon="el-icon-edit" plain style="text-align: center" @click="updateStudyManualVisible = true">更新</el-button>
            <el-button type="danger" icon="el-icon-delete" plain style="text-align: center;margin-left: 50px" @click="deleteStudyManual">删除</el-button>
          </div>
          <el-divider> <i class="el-icon-warning" />
            附件管理
          </el-divider>
          <div style="text-align: center">
            <el-button type="primary" icon="el-icon-edit" plain style="text-align: center" @click="uploadAttachmentVisible = true">附件上传</el-button>
          </div>
        </div>
        <div v-else>
          <el-divider> <i class="el-icon-warning" />
            附件下载
          </el-divider>
        </div>
        <el-table
          :data="selectedAttachment"
          style="width: 100%"
          :cell-style="{padding:0+'px'}"
          :show-header="false"
        >
          <el-table-column
            prop="fileName"
            label="文件名"
            :show-overflow-tooltip="true"
            width="220px"
          >
            <template slot-scope="scope">
              <!--              <el-button type="text" style="text-decoration: underline;color: #0a84ff" @click="handleDownloadAttachment(scope.row.id)">{{ scope.row.fileName }}</el-button>-->
              <a style="text-decoration: underline;color: #0a84ff" @click="handleDownloadAttachment(scope.row)"> {{ scope.row.fileName }} </a>
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
          >
            <template slot-scope="scope">
              <el-button v-if="$store.getters.roles.includes('admin')" type="text" plain style="text-align: center" @click="deleteAttachments(scope.row)">删除</el-button>
              <el-button v-else type="text" plain style="text-align: center" @click="handleDownloadAttachment(scope.row)">下载</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-divider />
      </el-aside>
      <el-aside v-else-if="screenWidth > 800 && studyManualChapters.length !== 0" style="margin-top: 20px" width="200px">
        <div v-if="$store.getters.roles.includes('admin')">
          <el-divider>
            指南管理
          </el-divider>
          <div style="text-align: center">
            <el-button type="warning" icon="el-icon-edit" plain style="text-align: center" @click="updateStudyManualVisible = true">更新</el-button>
            <el-button type="danger" icon="el-icon-delete" plain style="text-align: center" @click="deleteStudyManual">删除</el-button>
          </div>
          <el-divider>
            附件管理
          </el-divider>
          <div style="text-align: center">
            <el-button type="primary" icon="el-icon-edit" plain style="text-align: center" @click="uploadAttachmentVisible = true">附件上传</el-button>
          </div>
        </div>
        <div v-else>
          <el-divider> <i class="el-icon-warning" />
            附件下载
          </el-divider>
        </div>
        <el-table
          :data="tableData"
          style="width: 100%"
          :show-header="false"
        >
          <el-table
            :data="selectedAttachment"
            style="width: 100%"
            :cell-style="{padding:0+'px'}"
            :show-header="false"
          >
            <el-table-column
              prop="fileName"
              label="文件名"
              :show-overflow-tooltip="true"
              width="220px"
            >
              <template slot-scope="scope">
                <!--              <el-button type="text" style="text-decoration: underline;color: #0a84ff" @click="handleDownloadAttachment(scope.row.id)">{{ scope.row.fileName }}</el-button>-->
                <a style="text-decoration: underline;color: #0a84ff" @click="handleDownloadAttachment(scope.row)"> {{ scope.row.fileName }} </a>
              </template>
            </el-table-column>
            <el-table-column
              label="操作"
            >
              <template slot-scope="scope">
                <el-button v-if="$store.getters.roles.includes('admin')" type="text" plain style="text-align: center" @click="deleteAttachments(scope.row)">删除</el-button>
                <el-button v-else type="text" plain style="text-align: center" @click="handleDownloadAttachment(scope.row)">下载</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-table>
        <el-divider />
      </el-aside>
    </el-container>
  </div>
</template>

<script>
import PDFViewer from '@/views/public/PDFViewer'
import { downloadFileByIDs, downloadFileCheckByIDs } from '@/api/upload'
import {
  deleteAttachments,
  deleteStudyManual,
  getAttachment,
  getStudyManual,
  saveStudyManual,
  updateStudyManual,
  uploadAttachment
} from '@/api/studyManual'

export default {
  name: 'StudyManual',
  components: {
    PDFViewer
  },
  data() {
    return {
      downloadProgress: 0,
      viewProgress: 0,
      downloadProgressDialogVisible: false,
      screenWidth: 1920,
      asideWidth: 250,
      selectedChapter: 1,
      saveStudyManualVisible: false,
      updateStudyManualVisible: false,
      uploadAttachmentVisible: false,
      studyManual: {},
      selectedStudyManual: {},
      selectedAttachment: [],
      fileList: [],
      studyManuals: [],
      uploadFile: '',
      uploadUrl: '',
      studyManualChapters: [],
      tmpLiterPDFUrl: ''
    }
  },
  mounted() {
    this.initialize()
  },
  methods: {
    initialize() {
      window.addEventListener('resize', this.handleResize)
      this.handleResize()
      this.getStudyManual()
    },
    handleResize() {
      this.screenWidth = window.innerWidth
      this.asideWidth = 250 * (this.screenWidth) / 1920
    },
    handleSelect(index) {
      this.$router.push({
        path: '/guidelines?index=' + index
      })
      this.selectedStudyManual = this.studyManualChapters.filter((el) => el.id === index)[0]
      this.handleView(this.studyManualChapters.filter((el) => el.id === index)[0].fid)
      if (this.selectedStudyManual.aids === null || this.selectedStudyManual.aids === undefined || this.selectedStudyManual.aids === '') {
        this.selectedAttachment = []
      } else {
        getAttachment(this.selectedStudyManual.aids).then((res) => {
          this.selectedAttachment = res.data
        })
      }
    },
    handleDownloadAttachment(file) {
      setTimeout(() => {
        downloadFileCheckByIDs(file.id).then(res => {
          this.downloadProgressDialogVisible = true
          downloadFileByIDs(file.id, (e) => {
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
                a.download = file.fileName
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
    getStudyManual() {
      getStudyManual({ typeName: 'Guidelines' }).then((res) => {
        this.studyManualChapters = res.data
        if (this.$route.query.index !== undefined) {
          this.selectedChapter = this.$route.query.index
        } else {
          if (this.studyManualChapters.length === 0) {
            this.selectedChapter = -1
          } else {
            this.selectedChapter = res.data[0].id
          }
        }
        if (this.studyManualChapters.filter((el) => el.id === parseInt(this.selectedChapter)).length === 0 && this.selectedChapter !== -1) {
          if (this.studyManualChapters.length === 0) {
            this.selectedChapter = -1
          } else {
            this.selectedChapter = res.data[0].id
          }
        }
        if (this.selectedChapter !== -1) {
          this.$router.push({
            path: '/guidelines?index=' + this.selectedChapter
          })
          this.selectedStudyManual = this.studyManualChapters.filter((el) => el.id === parseInt(this.selectedChapter))[0]
          this.handleView(this.studyManualChapters.filter((el) => el.id === parseInt(this.selectedChapter))[0].fid)
          if (this.selectedStudyManual.aids === null || this.selectedStudyManual.aids === undefined || this.selectedStudyManual.aids === '') {
            this.selectedAttachment = []
          } else {
            getAttachment(this.selectedStudyManual.aids).then((res) => {
              this.selectedAttachment = res.data
            })
          }
        } else {
          this.$router.push({
            path: '/guidelines'
          })
        }
      })
    },
    saveStudyManual() {
      this.$confirm('您确定要上传吗？', '温馨提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(res => {
          const formData = new FormData()
          if (this.uploadFile === undefined || this.uploadFile === '') {
            this.$message.error('请选择上传的文件')
            return
          }
          formData.append('uploadFile', this.uploadFile.raw)
          formData.append('fileName', this.studyManual.name)
          formData.append('type', '办事指南')
          formData.append('uid', this.$store.state.user.id)
          formData.append('uidzh', this.$store.state.user.name)
          formData.append('uploadTime', this.getMyTime(new Date()))
          formData.append('fileSize', this.uploadFile.size)
          formData.append('note', '')
          saveStudyManual(this.studyManual.name, 'Guidelines', formData).then((res) => {
            this.saveStudyManualVisible = false
            this.getStudyManual()
            this.$refs.upload.clearFiles()
            this.uploadFile = undefined
            this.fileList = []
          })
        })
    },
    updateStudyManual() {
      this.$confirm('您确定要上传吗？', '温馨提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(res => {
          const formData = new FormData()
          if (this.uploadFile === undefined || this.uploadFile === '') {
            this.$message.error('请选择上传的文件')
            return
          }
          formData.append('uploadFile', this.uploadFile.raw)
          formData.append('fileName', this.selectedStudyManual.name)
          formData.append('type', '办事指南')
          formData.append('uid', this.$store.state.user.id)
          formData.append('uidzh', this.$store.state.user.name)
          formData.append('uploadTime', this.getMyTime(new Date()))
          formData.append('fileSize', this.uploadFile.size)
          formData.append('note', '')
          updateStudyManual(this.selectedStudyManual.id, this.selectedStudyManual.name, formData).then((res) => {
            this.getStudyManual()
            this.uploadFile = undefined
            this.fileList = []
            this.$refs.upload.clearFiles()
            this.updateStudyManualVisible = false
          })
        })
    },
    uploadAttachment() {
      this.$confirm('您确定要上传附件吗？', '温馨提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(res => {
          const formData = new FormData()
          if (this.uploadFile === undefined || this.uploadFile === '') {
            this.$message.error('请选择上传的文件')
            return
          }
          formData.append('uploadFile', this.uploadFile.raw)
          formData.append('fileName', this.uploadFile.name)
          formData.append('type', '办事指南附件')
          formData.append('uid', this.$store.state.user.id)
          formData.append('uidzh', this.$store.state.user.name)
          formData.append('uploadTime', this.getMyTime(new Date()))
          formData.append('fileSize', this.uploadFile.size)
          formData.append('note', '')
          uploadAttachment(this.selectedStudyManual.id, formData).then((res) => {
            this.getStudyManual()
            this.$refs.upload.clearFiles()
            this.uploadFile = undefined
            this.fileList = []
            this.uploadAttachmentVisible = false
          })
        })
    },
    deleteStudyManual() {
      this.$confirm('您确定要删除该内容吗？', '温馨提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        deleteStudyManual(this.selectedStudyManual.id).then((res) => {
          this.getStudyManual()
        })
      })
    },
    deleteAttachments(attachment) {
      this.$confirm('您确定要删除该附件吗？', '温馨提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(res => {
        deleteAttachments(this.selectedStudyManual.id, [attachment.id]).then((res) => {
          this.getStudyManual()
        })
      })
    },
    handleView(fid) {
      downloadFileCheckByIDs(fid).then((response1) => {
        this.viewProgress = 0
        downloadFileByIDs(response1.data, (e) => {
          this.viewProgress = Math.round(e.loaded / e.total * 100)
        }).then((response2) => {
          setTimeout(() => {
          }, 1000)
          this.tmpLiterPDFUrl = this.getObjectURL(response2.data)
        }).catch(() => {})
      })
    },
    checkType(file, fileList) {
      const fileType = file.name.substring(file.name.lastIndexOf('.'))
      if (fileType !== '.pdf') {
        this.$message({
          type: 'error',
          message: '上传文件格式不正确！'
        })
        fileList.pop()
      } else if (file.size / 1024 / 1024 > 100) {
        this.$message({
          type: 'error',
          message: '上传文件大小不能超过100MB！'
        })
        fileList.pop()
      } else {
        this.uploadFile = file
        this.fileList.push(file)
        this.uploadUrl = URL.createObjectURL(this.uploadFile.raw)
      }
    },
    checkTypeForAttachment(file, fileList) {
      if (file.size / 1024 / 1024 > 100) {
        this.$message({
          type: 'error',
          message: '上传文件大小不能超过100MB！'
        })
        fileList.pop()
      } else {
        this.uploadFile = file
        this.fileList.push(file)
        this.uploadUrl = URL.createObjectURL(this.uploadFile.raw)
      }
    },
    exceed(files, fileList) {
      this.$message.error('最多上传1个文件！')
    },
    handleRemove(file, fileList) {
      this.fileList = []
      this.uploadFile = undefined
    },
    getObjectURL(file) {
      let url = null
      if (window.createObjectURL !== undefined) { // basic
        url = window.createObjectURL(file)
      } else if (window.webkitURL !== undefined) { // webkit or chrome
        try {
          url = window.webkitURL.createObjectURL(file)
        } catch (error) {
          console.log('An error happend in getObjectURL')
        }
      } else if (window.URL !== undefined) { // mozilla(firefox)
        try {
          url = window.URL.createObjectURL(file)
        } catch (error) {
          console.log('An error happend in getObjectURL')
        }
      }
      return url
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
    getMyTime2(timestamp) {
      const date = new Date(timestamp)
      const Y = date.getFullYear() - 2000 + ''
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + ''
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ''
      return Y + M + D
    }
  }
}
</script>
