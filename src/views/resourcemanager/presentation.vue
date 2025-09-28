<template>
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
    <el-dialog
      :fullscreen="true"
      :visible.sync="prsntViewDialogVisible"
    >
      <PDFViewer :url="tmpPrsntPDFUrl" />
    </el-dialog>

    <el-dialog
      title="演示报告属性"
      width="600px"
      :visible.sync="prsntInfoDialogVisible"
    >
      <el-descriptions :column="1">
        <el-descriptions-item label="年份" label-style="font-weight: bold;">
          {{ tmpPrsntInfo.year }}
        </el-descriptions-item>
        <el-descriptions-item label="标题" label-style="font-weight: bold;">
          {{ tmpPrsntInfo.title }}
        </el-descriptions-item>
        <el-descriptions-item v-if="tmpPrsntInfo.tags.length > 0" label="标签" label-style="font-weight: bold;">
          <div v-for="(tag, index) in tmpPrsntInfo.tags" :key="index">
            <el-tag type="warning" effect="plain" size="mini">
              {{ tag }}
            </el-tag>
          </div>
        </el-descriptions-item>
        <el-descriptions-item v-if="tmpPrsntInfo.authors.length > 0" label="作者" label-style="font-weight: bold;">
          <div v-for="(author, index) in tmpPrsntInfo.authors" :key="index">
            <el-tag type="info" effect="plain" size="mini">
              {{ author }}
            </el-tag>
          </div>
        </el-descriptions-item>
        <el-descriptions-item label="上传者" label-style="font-weight: bold;">
          <el-tag size="small" type="success" effect="plain">{{ uidToName[tmpPrsntInfo.row.uid] }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <span slot="footer" class="dialog-footer">
        <el-button v-if="$store.state.user.id===tmpPrsntInfo.row.uid || $store.state.user.roles.includes('admin')" type="danger" @click="handleEdit(tmpPrsntInfo.row)">修 改</el-button>
        <el-button type="primary" @click="prsntInfoDialogVisible=false">关 闭</el-button>
      </span>
    </el-dialog>

    <el-dialog
      :title="editPrsntDialogTitle"
      width="600px"
      :visible.sync="editPrsntDialogVisible"
    >
      <el-form label-width="70px">
        <el-form-item label="年份">
          <el-date-picker
            v-model="tmpPrsntEdit.year"
            type="year"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="标题" :rules="[{ required: true}]">
          <el-input
            v-model="tmpPrsntEdit.title"
            clearable
          />
        </el-form-item>
        <el-form-item label="作者">
          <el-select
            v-model="tmpPrsntEdit.authors"
            multiple
            filterable
            allow-create
            placeholder="选择已有作者或创建新作者"
            style="width: 100%"
          >
            <el-option
              v-for="item in allAuthors"
              :key="item.id"
              :label="item.name"
              :value="item.name"
            >
              <span style="float: left; white-space: pre;">{{ item.restofname + ' ' }}</span>
              <span style="float: left; font-weight: bold;">{{ item.lastname }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">{{ item.namezh }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="标签">
          <el-select
            v-model="tmpPrsntEdit.tags"
            multiple
            filterable
            allow-create
            placeholder="选择已有标签或创建新标签"
            style="width: 100%"
          >
            <el-option
              v-for="item in allTags"
              :key="item.id"
              :label="item.namezh"
              :value="item.namezh"
            >
              <span style="float: left">{{ item.namezh }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <el-divider content-position="center"><span style="color:red">*</span> 附件</el-divider>
      <el-upload
        drag
        action=""
        :auto-upload="false"
        :limit="1"
        :on-exceed="handleFileExceed"
        :on-change="handleFileChange"
        :on-remove="handleFileRemove"
        :file-list="tmpPrsntEdit.fileList"
        align="center"
      >
        <i class="el-icon-upload">
          <div class="el-upload__text">将文件拖到此处，或点击上传</div>
        </i>
      </el-upload>
      <span slot="footer" class="dialog-footer">
        <el-button @click="editPrsntDialogVisible=false">取 消</el-button>
        <el-button type="primary" @click="confirmInfo">确 定</el-button>
      </span>
    </el-dialog>

    <div v-show="showSearchCondition" class="condition-layout">
      <el-card class="condition-container">
        <div slot="header" class="clearfix">
          <span style="font-size: 20px; font-weight: bold;">演示报告检索</span>
          <el-button style="float: right; padding: 3px 0" type="text" @click="handleAdd">添加演示报告</el-button>
        </div>
        <el-form>
          <el-form-item label="标题">
            <el-input v-model="condition.title" clearable style="width: 580px" />
          </el-form-item>
          <el-form-item label="作者">
            <el-select v-model="selectedAIds" multiple filterable style="width: 500px">
              <el-option
                v-for="item in allAuthors"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              >
                <span style="float: left; white-space: pre;">{{ item.restofname + ' ' }}</span>
                <span style="float: left; font-weight: bold;">{{ item.lastname }}</span>
                <span style="float: right; color: #8492a6; font-size: 13px">{{ item.namezh }}</span>
              </el-option>
            </el-select>
            <el-select v-model="condition.alogic" style="width: 80px">
              <el-option key="1" label="OR" value="1" />
              <el-option key="2" label="AND" value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="标签">
            <el-select v-model="selectedTIds" multiple filterable style="width: 500px">
              <el-option
                v-for="item in allTags"
                :key="item.id"
                :label="item.namezh"
                :value="item.id"
              >
                <span style="float: left">{{ item.namezh }}</span>
                <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
              </el-option>
            </el-select>
            <el-select v-model="condition.tlogic" style="width: 80px">
              <el-option key="1" label="OR" value="1" />
              <el-option key="2" label="AND" value="2" />
            </el-select>
          </el-form-item>
        </el-form>
        <el-form :inline="true">
          <el-form-item label="年份">
            <el-date-picker
              v-model="condition.year"
              type="year"
              placeholder="开始"
              style="width: 180px"
            />
            至
            <el-date-picker
              v-model="condition.year2"
              type="year"
              placeholder="结束"
              style="width: 180px"
            />
          </el-form-item>
          <el-form-item>
            <el-button plain type="primary" icon="el-icon-close" @click="clearCondition">清除</el-button>
          </el-form-item>
          <el-form-item>
            <el-button v-loading.fullscreen.lock="fullscreenLoading" type="primary" icon="el-icon-search" @click="searchByCondition">检索</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>

    <div v-show="showSearchResult" class="result-layout">
      <span style="float: right;">
        <el-dropdown split-button plain size="medium" @command="handleBatchCommand">
          <div style="font-weight: bold">批量操作</div>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item icon="el-icon-download" command="download">
              批量下载
            </el-dropdown-item>
            <el-dropdown-item v-if="$store.state.user.roles.includes('admin')" icon="el-icon-delete" command="delete">
              批量删除
            </el-dropdown-item>
          </el-dropdown-menu>
        </el-dropdown>
      </span>
      <el-page-header content="检索结果" title="返回检索" @back="goBackSeach" />
      <el-divider />
      <el-table
        :data="tableData"
        stripe
        :default-sort="{prop: 'year', order: 'descending'}"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column
          prop="year"
          label="年份"
          sortable
          width="60"
          align="center"
        >
          <template slot-scope="scope">
            {{ scope.row.year }}
          </template>
        </el-table-column>
        <el-table-column
          prop="title"
          label="标题"
          align="center"
        >
          <template slot-scope="scope">
            {{ scope.row.title }}
          </template>
        </el-table-column>
        <el-table-column
          prop="author"
          label="作者"
          align="center"
          width="200"
        >
          <template slot-scope="scope">
            <div v-if="scope.row.aids">
              <div v-for="aid in scope.row.aids" :key="aid">
                <el-tag type="info" effect="plain" size="mini">
                  {{ abbreviateName(aidToName[aid]) }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="tag"
          label="标签"
          align="center"
          width="200"
        >
          <template slot-scope="scope">
            <div v-if="scope.row.tids">
              <div v-for="tid in scope.row.tids" :key="tid">
                <el-tag type="warning" effect="plain" size="mini">
                  {{ tidToName[tid] }}
                </el-tag>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          align="center"
          label="操作"
          width="250"
        >
          <template slot-scope="scope">
            <el-button :disabled="!scope.row.fid" circle icon="el-icon-reading" type="primary" @click="handleView(scope.row)" />
            <el-button circle icon="el-icon-document" type="warning" @click="handleInfo(scope.row)" />
            <el-button :disabled="!scope.row.fid" circle icon="el-icon-download" type="success" @click="handleDownload(scope.row)" />
            <el-button :disabled="$store.state.user.id!==scope.row.uid && $store.state.user.roles.includes('admin')" circle icon="el-icon-delete" type="danger" @click="handleDelete(scope.row)" />
          </template>
        </el-table-column>
      </el-table>
      <div style="margin-top: 20px" align="center">
        <MyPagination ref="childPagination" @selectByPage="searchByCondition" />
      </div>
    </div>
  </div>
</template>

<script>
import { saveDocument, updateDocumentById, deleteDocumentByIds } from '@/api/document'
import { deleteFile, uploadFile, downloadFileCheckByIDs, downloadFileByIDs } from '@/api/upload'
import MyPagination from '@/views/public/MyPagination'
import PDFViewer from '@/views/public/PDFViewer'
export default {
  components: {
    MyPagination,
    PDFViewer
  },
  data() {
    return {
      downloadProgress: 0,
      downloadProgressDialogVisible: false,
      uploadProgress: 0,
      uploadProgressDialogVisible: false,
      fullscreenLoading: false,
      prsntViewDialogVisible: false,
      prsntInfoDialogVisible: false,
      editPrsntDialogTitle: '',
      editPrsntDialogVisible: false,
      showSearchCondition: true,
      showSearchResult: false,
      tmpPrsntPDFUrl: '',
      tableData: [],
      selectedRows: [],
      selectedAIds: [],
      selectedTIds: [],
      condition: {
        type: '演示报告',
        year: '',
        year2: '',
        title: '',
        aids: [],
        alogic: '1',
        tids: [],
        tlogic: '1'
      },
      allAuthors: [],
      allTags: [],
      aidToName: {},
      tidToName: {},
      uidToName: {},
      tmpPrsntEdit: {
        id: -1,
        year: '',
        title: '',
        authors: [],
        tags: [],
        fid: -1,
        fileList: []
      },
      tmpPrsntInfo: {
        row: {},
        year: '',
        title: '',
        authors: [],
        tags: []
      }
    }
  },
  mounted() {
    this.updateAllTags()
    this.updateAllAuthors()
    if (!this.$store.getters.alluserflag) {
      this.$store.dispatch('users/getAllUsersNoPages').then(() => {
        for (const user of this.$store.state.users.selectUsersInfo) {
          this.uidToName[user.id] = user.name
        }
      }).catch(() => {})
    } else {
      for (const user of this.$store.state.users.selectUsersInfo) {
        this.uidToName[user.id] = user.name
      }
    }
  },
  methods: {
    goBackSeach() {
      this.showSearchResult = false
      this.$refs.childPagination.currentPage = 1
      this.showSearchCondition = true
    },
    updateAllTags() {
      this.$store.dispatch('document/getAllTags').then(() => {
        this.allTags = this.$store.getters.allDocTags
        for (const tag of this.allTags) {
          this.tidToName[tag.id] = tag.namezh
        }
      }).catch(() => {})
    },
    updateAllAuthors() {
      this.$store.dispatch('document/getAllAuthors').then(() => {
        this.allAuthors = this.$store.getters.allDocAuthors
        for (const author of this.allAuthors) {
          this.aidToName[author.id] = author.name
          const nameparts = author.name.split(' ')
          author.lastname = nameparts.pop()
          author.restofname = nameparts.join(' ')
        }
        this.allAuthors.sort((a, b) => {
          const nameA = a.lastname.toUpperCase()
          const nameB = b.lastname.toUpperCase()
          if (nameA < nameB) {
            return -1
          }
          if (nameA > nameB) {
            return 1
          }
          return 0
        })
      }).catch(() => {})
    },
    clearCondition() {
      this.condition.year = ''
      this.condition.year2 = ''
      this.condition.title = ''
      this.selectedAIds = []
      this.condition.aids = []
      this.condition.alogic = '1'
      this.selectedTIds = []
      this.condition.tids = []
      this.condition.tlogic = '1'
    },
    searchByCondition() {
      this.condition.aids = this.selectedAIds
      this.condition.tids = this.selectedTIds
      const conditionData = {
        condition: this.condition,
        currentPage: this.$refs.childPagination.currentPage,
        pageSize: this.$refs.childPagination.pageSize
      }
      this.fullscreenLoading = true
      setTimeout(() => {
        this.$store.dispatch('document/getDocumentByPageCondition', conditionData).then((response) => {
          this.fullscreenLoading = false
          this.tableData = response.rows
          this.$refs.childPagination.totalCount = response.totalCount
          this.showSearchCondition = false
          this.showSearchResult = true
        }).catch(() => {
        })
      }, 500)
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
    getYear(timestamp) {
      return new Date(timestamp).getFullYear()
    },
    handleSelectionChange(rows) {
      this.selectedRows = rows
    },
    handleFileExceed() {
      this.$message.warning(`最多上传1个文件`)
    },
    handleFileChange(file, fileList) {
      if (file.size / 1024 / 1024 > 20) {
        this.$message({
          type: 'error',
          message: '上传文件大小不能超过20MB'
        })
        fileList.pop()
      } else if (file.name.split('.').pop().toLowerCase() !== 'pdf') {
        this.$message({
          type: 'error',
          message: '请上传PDF格式文件'
        })
        fileList.pop()
      } else {
        this.tmpPrsntEdit.fileList = fileList
      }
    },
    handleFileRemove(file, fileList) {
      this.tmpPrsntEdit.fileList = []
    },
    handleAdd() {
      if (this.tmpPrsntEdit.id !== -1) {
        this.resetTmpPrsntInfo()
      }
      this.tmpPrsntEdit.id = -1
      this.editPrsntDialogTitle = '添加演示报告'
      this.editPrsntDialogVisible = true
    },
    handleEdit(row) {
      if (row.year) {
        this.tmpPrsntEdit.year = row.year
      }
      if (row.title) {
        this.tmpPrsntEdit.title = row.title
      }
      this.tmpPrsntEdit.tags = []
      if (row.tids) {
        for (const tid of row.tids) {
          this.tmpPrsntEdit.tags.push(this.tidToName[tid])
        }
      }
      this.tmpPrsntEdit.authors = []
      if (row.aids) {
        for (const aid of row.aids) {
          this.tmpPrsntEdit.authors.push(this.aidToName[aid])
        }
      }
      if (row.fid) {
        this.tmpPrsntEdit.fid = row.fid
        this.tmpPrsntEdit.fileList = [{ name: row.fileName, fid: row.fid }]
      } else {
        this.tmpPrsntEdit.fid = -1
        this.tmpPrsntEdit.fileList = []
      }
      this.tmpPrsntEdit.id = row.id
      this.prsntInfoDialogVisible = false
      this.editPrsntDialogTitle = '修改演示报告'
      this.editPrsntDialogVisible = true
    },
    handleInfo(row) {
      if (row.year) {
        this.tmpPrsntInfo.year = row.year
      }
      if (row.title) {
        this.tmpPrsntInfo.title = row.title
      }
      this.tmpPrsntInfo.tags = []
      if (row.tids) {
        for (const tid of row.tids) {
          this.tmpPrsntInfo.tags.push(this.tidToName[tid])
        }
      }
      this.tmpPrsntInfo.authors = []
      if (row.aids) {
        for (const aid of row.aids) {
          this.tmpPrsntInfo.authors.push(this.aidToName[aid])
        }
      }
      this.tmpPrsntInfo.row = row
      this.prsntInfoDialogVisible = true
    },
    confirmInfo() {
      if (this.tmpPrsntEdit.title === '' && this.tmpPrsntEdit.fileList.length === 0) {
        this.$message.warning(`缺少标题和附件`)
      } else if (this.tmpPrsntEdit.title === '' && this.tmpPrsntEdit.fileList.length > 0) {
        this.$message.warning(`缺少标题`)
      } else if (this.tmpPrsntEdit.fileList.length === 0) {
        this.$message.warning(`缺少附件`)
      } else {
        const docData = {}
        docData['type'] = '演示报告'
        docData['year'] = this.getYear(this.tmpPrsntEdit.year)
        docData['title'] = this.tmpPrsntEdit.title
        for (let i = 0; i < this.tmpPrsntEdit.authors.length; ++i) {
          const author = this.tmpPrsntEdit.authors[i]
          if (author.includes(', ')) {
            this.tmpPrsntEdit.authors[i] = author.split(', ')[1] + ' ' + author.split(', ')[0]
          }
        }
        docData['authors'] = this.tmpPrsntEdit.authors
        docData['tags'] = this.tmpPrsntEdit.tags
        console.log(docData)
        if (this.tmpPrsntEdit.id === -1) { // 如果正在添加文件
          docData['uid'] = this.$store.state.user.id
          const fileData = new FormData()
          fileData.append('uploadFile', this.tmpPrsntEdit.fileList[0].raw)
          fileData.append('fileName', this.tmpPrsntEdit.fileList[0].name)
          fileData.append('type', '演示报告')
          fileData.append('uid', this.$store.state.user.id)
          fileData.append('uidzh', this.$store.state.user.name)
          fileData.append('uploadTime', this.getMyTime(new Date()))
          fileData.append('fileSize', this.tmpPrsntEdit.fileList[0].size)
          this.uploadProgressDialogVisible = true
          uploadFile(fileData, (e) => {
            this.uploadProgress = Math.round(e.loaded / e.total * 100)
          }).then((response) => {
            setTimeout(() => {
              this.uploadProgressDialogVisible = false
              this.uploadProgress = 0
            }, 1000)
            docData['fid'] = response.data
            saveDocument(docData).then((response) => {
              this.updateAllAuthors()
              this.updateAllTags()
              this.resetTmpPrsntInfo()
              this.editPrsntDialogVisible = false
            }).catch(() => {})
          }).catch(() => {})
        } else { // 如果正在更新文件
          docData['id'] = this.tmpPrsntEdit.id
          if (this.tmpPrsntEdit.fid !== -1) { // 如果文档有附件
            if (this.tmpPrsntEdit.fileList[0].fid) { // 如果文件列表文件就是附件
              updateDocumentById(docData).then((response) => {
                this.searchByCondition()
                this.updateAllAuthors()
                this.updateAllTags()
                this.resetTmpPrsntInfo()
                this.editPrsntDialogVisible = false
              }).catch(() => {})
            } else { // 如果文件列表文件不是附件
              deleteFile([this.tmpPrsntEdit.fid]).then((response) => {
                const fileData = new FormData()
                fileData.append('uploadFile', this.tmpPrsntEdit.fileList[0].raw)
                fileData.append('fileName', this.tmpPrsntEdit.fileList[0].name)
                fileData.append('type', '演示报告资料')
                fileData.append('uid', this.$store.state.user.id)
                fileData.append('uidzh', this.$store.state.user.name)
                fileData.append('uploadTime', this.getMyTime(new Date()))
                fileData.append('fileSize', this.tmpPrsntEdit.fileList[0].size)
                this.uploadProgressDialogVisible = true
                uploadFile(fileData, (e) => {
                  this.uploadProgress = Math.round(e.loaded / e.total * 100)
                }).then((response) => {
                  setTimeout(() => {
                    this.uploadProgressDialogVisible = false
                    this.uploadProgress = 0
                  }, 1000)
                  docData['fid'] = response.data
                  updateDocumentById(docData).then((response) => {
                    this.searchByCondition()
                    this.updateAllAuthors()
                    this.updateAllTags()
                    this.resetTmpPrsntInfo()
                    this.editPrsntDialogVisible = false
                  }).catch(() => {})
                })
              }).catch(() => {})
            }
          } else { // 如果文档没有附件
            const fileData = new FormData()
            fileData.append('uploadFile', this.tmpPrsntEdit.fileList[0].raw)
            fileData.append('fileName', this.tmpPrsntEdit.fileList[0].name)
            fileData.append('type', '演示报告资料')
            fileData.append('uid', this.$store.state.user.id)
            fileData.append('uidzh', this.$store.state.user.name)
            fileData.append('uploadTime', this.getMyTime(new Date()))
            fileData.append('fileSize', this.tmpPrsntEdit.fileList[0].size)
            this.uploadProgressDialogVisible = true
            uploadFile(fileData, (e) => {
              this.uploadProgress = Math.round(e.loaded / e.total * 100)
            }).then((response) => {
              setTimeout(() => {
                this.uploadProgressDialogVisible = false
                this.uploadProgress = 0
              }, 1000)
              docData['fid'] = response.data
              updateDocumentById(docData).then((response) => {
                this.searchByCondition()
                this.updateAllAuthors()
                this.updateAllTags()
                this.resetTmpPrsntInfo()
                this.editPrsntDialogVisible = false
              }).catch(() => {})
            })
          }
        }
      }
    },
    handleView(row) {
      downloadFileCheckByIDs([row.fid]).then((response1) => {
        this.downloadProgressDialogVisible = true
        downloadFileByIDs(response1.data, (e) => {
          this.downloadProgress = Math.round(e.loaded / e.total * 100)
        }).then((response2) => {
          this.tmpPrsntPDFUrl = this.getObjectURL(response2.data)
          setTimeout(() => {
            this.downloadProgressDialogVisible = false
            this.prsntViewDialogVisible = true
            this.downloadProgress = 0
          }, 1000)
        }).catch(() => {})
      })
    },
    handleDownload(row) {
      downloadFileCheckByIDs([row.fid]).then((response1) => {
        this.downloadProgressDialogVisible = true
        downloadFileByIDs(response1.data, (e) => {
          this.downloadProgress = Math.round(e.loaded / e.total * 100)
        }).then((response2) => {
          setTimeout(() => {
            this.downloadProgressDialogVisible = false
            this.downloadProgress = 0
          }, 1000)
          const blob = response2.data
          const reader = new FileReader()
          reader.readAsDataURL(blob)
          reader.onload = (e) => {
            const a = document.createElement('a')
            a.download = row.fileName
            a.href = e.target.result
            document.body.appendChild(a)
            a.click()
            document.body.removeChild(a)
          }
          this.tableLoading = false
          return response2
        }).catch(() => {})
      })
    },
    handleDelete(row) {
      this.$confirm('确定删除演示报告 "' + row.title + '"?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteDocumentByIds([row.id]).then((response) => {
          this.searchByCondition()
        }).catch(() => {})
      }).catch(() => {})
    },
    handleBatchCommand(command) {
      if (command === 'download') {
        this.handleBatchDownload()
      } else if (command === 'delete') {
        this.handleBatchDelete()
      }
    },
    handleBatchDownload() {
      this.$confirm('确定批量下载演示报告?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        for (const row of this.selectedRows) {
          if (row.fid) {
            downloadFileCheckByIDs([row.fid]).then((response1) => {
              this.downloadProgressDialogVisible = true
              downloadFileByIDs(response1.data, (e) => {
                this.downloadProgress = Math.round(e.loaded / e.total * 100)
              }).then((response2) => {
                setTimeout(() => {
                  this.downloadProgressDialogVisible = false
                  this.downloadProgress = 0
                }, 1000)
                const blob = response2.data
                const reader = new FileReader()
                reader.readAsDataURL(blob)
                reader.onload = (e) => {
                  const a = document.createElement('a')
                  a.download = row.fileName
                  a.href = e.target.result
                  document.body.appendChild(a)
                  a.click()
                  document.body.removeChild(a)
                }
                this.tableLoading = false
                return response2
              }).catch(() => {})
            })
          }
        }
      })
    },
    handleBatchDelete() {
      this.$confirm('确定批量删除演示报告?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const ids = []
        for (const row of this.selectedRows) {
          ids.push(row.id)
        }
        deleteDocumentByIds(ids).then((response) => {
          this.searchByCondition()
        }).catch(() => {})
      }).catch(() => {})
    },
    resetTmpPrsntInfo() {
      this.tmpPrsntEdit.year = ''
      this.tmpPrsntEdit.title = ''
      this.tmpPrsntEdit.tags = []
      this.tmpPrsntEdit.authors = []
      this.tmpPrsntEdit.fid = -1
      this.tmpPrsntEdit.fileList = []
    },
    abbreviateName(name) {
      if (name) {
        var abbr = ''
        const parts = name.split(' ')
        for (var i = 0; i < parts.length - 1; ++i) {
          abbr += parts[i][0] + '. '
        }
        abbr += parts[parts.length - 1]
        return abbr
      } else {
        return name
      }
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
    }
  }
}
</script>

<style scoped>
  .condition-layout {
    background: url(~@/assets/other_images/presentation_background.png);
    background-size: cover;
    height: 100%;
    width: 100%;
    position: absolute;
  }
  .condition-container {
    width: 720px;
    padding: 20px 20px 10px 20px;
    margin-top: 8%;
    margin-left: auto;
    margin-right: auto;
    border-radius: 30px;
  }
  .result-layout {
    margin-top: 20px;
    margin-left: 20px;
    margin-right: 20px;
  }
</style>
