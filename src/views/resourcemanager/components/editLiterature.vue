
<template>
  <div>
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
    <!-- 导入BibTex弹窗 -->
    <el-dialog
      title="导入 BibTex 条目"
      width="600px"
      :visible.sync="dialogImportVisible"
    >
      <el-input v-model="externalBibTexContent" type="textarea" :autosize="{ minRows: 8}" :placeholder="bibTexPlaceholder" />
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" plain @click="importBibTexEntry">导 入</el-button>
        <el-button type="primary" @click="dialogImportVisible=false">关 闭</el-button>
      </span>
    </el-dialog>
    <!-- 编辑文档信息弹窗 -->
    <el-dialog
      :title="dialogTitle"
      width="600px"
      :visible.sync="dialogVisible"
    >
      <el-form label-width="70px">
        <el-form-item label="标签">
          <el-select
            v-model="tmpLiter.tags"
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
        <el-divider content-position="right">
          <el-button style="float: right; padding: 3px 0" type="text" @click="dialogImportVisible=true">导入 BibTex 条目</el-button>
        </el-divider>
        <el-form-item label="条目">
          <el-select
            v-model="tmpLiter.note.eid"
            style="width: 100%"
            @change="handleEditEntryChange"
          >
            <el-option
              v-for="item in allEntries"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
              <span style="float: left">{{ item.name }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">{{ item.type }}</span>
            </el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <!-- <el-divider content-position="center">字段</el-divider> -->
      <el-form label-width="80px">
        <el-form-item
          v-for="(field, index) in tmpLiter.requiredFields"
          :key="index"
          :label="field.name"
          :rules="[{ required: true}]"
        >
          <el-date-picker
            v-if="field.type==='year'"
            v-model="tmpLiter.note.fields['year']"
            type="year"
            placeholder="year"
            style="width: 100%"
            @input="change($event)"
          />
          <el-input
            v-if="field.type==='title'"
            v-model="tmpLiter.note.fields['title']"
            clearable
            placeholder="非首字母的大写字母请外包花括号（例：A niching {CMA-ES}）"
            @input="change($event)"
          />
          <el-select
            v-if="field.type==='author'"
            v-model="tmpLiter.authors"
            multiple
            filterable
            allow-create
            placeholder="选择已有作者或创建新作者（新作者请输入全名）"
            style="width: 100%"
          >
            <el-option
              v-for="item in allAuthors"
              :key="item.id"
              :label="item.namezh || item.name"
              :value="item.namezh || item.name"
            />
          </el-select>
          <el-input
            v-if="field.type!=='year' && field.type!=='author' && field.type!=='title' && field.type!=='pages'"
            v-model="tmpLiter.note.fields[field.type]"
            clearable
            :placeholder="field.type"
            @input="change($event)"
          />
          <el-input
            v-if="field.type==='pages'"
            v-model="tmpLiter.note.fields['pages']"
            clearable
            placeholder="页码间用双连接符连接（例：95--98）"
            @input="change($event)"
          />
        </el-form-item>
      </el-form>
      <el-form label-width="80px">
        <el-form-item
          v-for="(field, index) in tmpLiter.optionalFields"
          :key="index"
          :label="field.name"
        >
          <el-date-picker
            v-if="field.type==='year'"
            v-model="tmpLiter.note.fields['year']"
            type="year"
            placeholder="year"
            style="width: 100%"
            @input="change($event)"
          />
          <el-input
            v-if="field.type==='title'"
            v-model="tmpLiter.note.fields['title']"
            clearable
            placeholder="非首字母的大写字母请外包花括号（例：A niching {CMA-ES}）"
            @input="change($event)"
          />
          <el-select
            v-if="field.type==='author'"
            v-model="tmpLiter.authors"
            multiple
            filterable
            allow-create
            placeholder="选择已有作者或创建新作者（新作者请输入全名）"
            style="width: 100%"
          >
            <el-option
              v-for="item in allAuthors"
              :key="item.id"
              :label="item.namezh || item.name"
              :value="item.namezh || item.name"
            />
          </el-select>
          <el-input
            v-if="field.type!=='year' && field.type!=='author' && field.type!=='title' && field.type!=='pages'"
            v-model="tmpLiter.note.fields[field.type]"
            clearable
            :placeholder="field.type"
            @input="change($event)"
          />
          <el-input
            v-if="field.type==='pages'"
            v-model="tmpLiter.note.fields['pages']"
            clearable
            placeholder="页码间用双连接符连接（例：95--98）"
            @input="change($event)"
          />
        </el-form-item>
      </el-form>
      <el-divider content-position="center">附件</el-divider>
      <el-upload
        drag
        action=""
        :auto-upload="false"
        :limit="1"
        :on-exceed="handleFileExceed"
        :on-change="handleFileChange"
        :on-remove="handleFileRemove"
        :file-list="tmpLiter.fileList"
        align="center"
      >
        <i class="el-icon-upload">
          <div class="el-upload__text">将文件拖到此处，或点击上传</div>
        </i>
      </el-upload>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="confirmInfo">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import { saveDocument, updateDocumentById } from '@/api/document'
import { deleteFile, uploadFile } from '@/api/upload'
import { parseBibFile, normalizeFieldValue } from 'bibtex'
export default {
  props: {
    dialogTitle: {
      type: String,
      required: true
    },
    handleLiteratureAdded: {
      type: Function,
      default: () => {}
    },
    handleLiteratureUpdated: {
      type: Function,
      default: (doc) => {}
    }
  },
  data() {
    return {
      uploadProgress: 0,
      uploadProgressDialogVisible: false,
      dialogVisible: false,
      dialogImportVisible: false,
      bibTexPlaceholder: '例如：\n' +
      ' @article{deb2002fast,\n' +
      '     title = {A fast and elitist multiobjective genetic algorithm: {NSGA-II}},\n' +
      '     author = {Deb, Kalyanmoy and Pratap, Amrit and Agarwal, Sameer and Meyarivan, TAMT},\n' +
      '     journal = {IEEE Transactions on Evolutionary Computation},\n' +
      '     volume = {6},\n' +
      '     number = {2},\n' +
      '     pages = {182--197},\n' +
      '     year = {2002}\n' +
      ' }',
      externalBibTexContent: '',
      typeToEid: {},
      aidToName: {},
      aidToNamezh: {},
      tidToName: {},
      tmpLiter: {
        id: -1,
        tags: [],
        authors: [],
        fid: -1,
        fileList: [],
        requiredFields: [],
        optionalFields: [],
        note: {
          eid: 1,
          fields: {}
        }
      },
      trimSpecialPattern: /[{}\\\"\']/g
    }
  },
  computed: {
    ...mapGetters({
      allFields: 'allDocFields',
      allEntries: 'allDocEntries',
      allAuthors: 'allDocAuthors',
      allTags: 'allDocTags'
    }),
    ...mapGetters([
      'entriesToRequiredFields',
      'entriesToOptionalFields'
    ])
  },
  async mounted() {
    this.updateAllTags()
    this.updateAllAuthors()
    if (this.allFields.length === 0) {
      await this.$store.dispatch('document/getAllFields')
    }
    this.allFields.map(field => {
      this.tmpLiter.note.fields[field.type] = ''
    })
    if (this.allEntries.length === 0) {
      await this.$store.dispatch('document/getAllEntries')
    }
    this.allEntries.map(entry => {
      this.typeToEid[entry.type] = entry.id
    })
    if (JSON.stringify(this.entriesToRequiredFields) === '{}') {
      await this.$store.dispatch('document/getEntriesToFields')
    }
    this.resetTmpLiterInfo()
  },
  methods: {
    updateAllTags() {
      this.$store.dispatch('document/getAllTags').then(() => {
        for (const tag of this.allTags) {
          this.tidToName[tag.id] = tag.namezh
        }
      }).catch(() => {})
    },
    updateAllAuthors() {
      this.$store.dispatch('document/getAllAuthors').then(() => {
        for (const author of this.allAuthors) {
          this.aidToName[author.id] = author.name
          this.aidToNamezh[author.id] = author.namezh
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
    handleEditEntryChange() {
      this.tmpLiter.requiredFields = this.entriesToRequiredFields[this.tmpLiter.note.eid]
      this.tmpLiter.optionalFields = this.entriesToOptionalFields[this.tmpLiter.note.eid]
    },
    change(event) {
      this.$forceUpdate()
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
        this.tmpLiter.fileList = fileList
      }
    },
    handleFileRemove(file, fileList) {
      this.tmpLiter.fileList = []
    },
    loadFromDoc(doc) {
      this.tmpLiter.tags = []
      if (doc.tids) {
        for (const tid of doc.tids) {
          this.tmpLiter.tags.push(this.tidToName[tid])
        }
      }
      this.tmpLiter.authors = []
      if (doc.aids) {
        for (const aid of doc.aids) {
          if (this.aidToNamezh[aid] === null) {
            this.tmpLiter.authors.push(this.aidToName[aid])
          } else {
            this.tmpLiter.authors.push(this.aidToNamezh[aid])
          }
        }
      }
      if (doc.fid) {
        this.tmpLiter.fid = doc.fid
        this.tmpLiter.fileList = [{ name: doc.fileName, fid: doc.fid }]
      } else {
        this.tmpLiter.fid = -1
        this.tmpLiter.fileList = []
      }
      this.tmpLiter.note = JSON.parse(doc.note)
      this.handleEditEntryChange()
      this.tmpLiter.id = doc.id
    },
    confirmInfo() {
      if ('year' in this.tmpLiter.note.fields) {
        this.tmpLiter.note.fields['year'] = this.getYear(this.tmpLiter.note.fields['year']).toString()
      }
      for (let i = 0; i < this.tmpLiter.authors.length; ++i) {
        const author = this.tmpLiter.authors[i].trimStart().trimEnd()
        if (author.includes(', ')) {
          const nameparts = author.split(', ')
          if (nameparts.length === 2) {
            this.tmpLiter.authors[i] = nameparts[1] + ' ' + nameparts[0]
          } else if (nameparts.length === 3) {
            this.tmpLiter.authors[i] = nameparts[2] + ' ' + nameparts[0] + ' ' + nameparts[1]
          }
        }
      }
      if (this.tmpLiter.authors.length > 0) {
        this.tmpLiter.note.fields['author'] = 'to do in back end'
      }
      let allFilled = true
      for (const field of this.tmpLiter.requiredFields) {
        if (!(field.type in this.tmpLiter.note.fields) || this.tmpLiter.note.fields[field.type] === '') {
          allFilled = false
          break
        }
      }
      if (!allFilled) {
        this.$message.warning(`缺少必填字段`)
      } else {
        const docData = {}
        docData['type'] = '文献资料'
        const fields = {}
        for (const field of this.tmpLiter.requiredFields) {
          fields[field.type] = this.tmpLiter.note.fields[field.type]
        }
        for (const field of this.tmpLiter.optionalFields) {
          if (field.type in this.tmpLiter.note.fields && this.tmpLiter.note.fields[field.type] !== '') {
            fields[field.type] = this.tmpLiter.note.fields[field.type]
          }
        }
        this.tmpLiter.note.fields = fields
        docData['note'] = JSON.stringify(this.tmpLiter.note)
        if ('title' in fields) {
          docData['title'] = this.trimSpecial('title', fields['title'])
        } else {
          docData['title'] = ''
        }
        if ('year' in fields) {
          docData['year'] = fields['year']
        } else {
          docData['year'] = ''
        }
        docData['authors'] = this.tmpLiter.authors
        docData['tags'] = this.tmpLiter.tags
        if (this.tmpLiter.id === -1) { // 如果正在添加文档
          docData['uid'] = this.$store.state.user.id
          if (this.tmpLiter.fileList.length === 0) { // 如果文件列表没有文件
            saveDocument(docData).then(() => {
              this.handleLiteratureAdded()
              this.updateAllTags()
              this.updateAllAuthors()
              this.resetTmpLiterInfo()
              this.dialogVisible = false
            }).catch(() => {})
          } else { // 如果文件列表有文件
            const fileData = new FormData()
            fileData.append('uploadFile', this.tmpLiter.fileList[0].raw)
            fileData.append('fileName', this.tmpLiter.fileList[0].name)
            fileData.append('type', '文献资料')
            fileData.append('uid', this.$store.state.user.id)
            fileData.append('uidzh', this.$store.state.user.name)
            fileData.append('uploadTime', this.getMyTime(new Date()))
            fileData.append('fileSize', this.tmpLiter.fileList[0].size)
            this.uploadProgressDialogVisible = true
            uploadFile(fileData, (e) => {
              this.uploadProgress = Math.round(e.loaded / e.total * 100)
            }).then((response) => {
              setTimeout(() => {
                this.uploadProgressDialogVisible = false
                this.uploadProgress = 0
              }, 1000)
              docData['fid'] = response.data
              saveDocument(docData).then(() => {
                this.handleLiteratureAdded()
                this.updateAllTags()
                this.updateAllAuthors()
                this.resetTmpLiterInfo()
                this.dialogVisible = false
              }).catch(() => {})
            }).catch(() => {})
          }
        } else { // 如果正在更新文档
          docData['id'] = this.tmpLiter.id
          if (this.tmpLiter.fileList.length === 0) { // 如果文件列表没有文件
            if (this.tmpLiter.fid !== -1) { // 如果文档有附件
              deleteFile([this.tmpLiter.fid]).then(() => {
                docData['fid'] = -1
                updateDocumentById(docData).then((response) => {
                  this.handleLiteratureUpdated(response.data)
                  this.updateAllTags()
                  this.updateAllAuthors()
                  this.resetTmpLiterInfo()
                  this.dialogVisible = false
                }).catch(() => {})
              }).catch(() => {})
            } else { // 如果文档没有附件
              updateDocumentById(docData).then((response) => {
                this.handleLiteratureUpdated(response.data)
                this.updateAllTags()
                this.updateAllAuthors()
                this.resetTmpLiterInfo()
                this.dialogVisible = false
              }).catch(() => {})
            }
          } else { // 如果文件列表有文件
            if (this.tmpLiter.fid !== -1) { // 如果文档有附件
              if (this.tmpLiter.fileList[0].fid) { // 如果文件列表文件就是附件
                updateDocumentById(docData).then((response) => {
                  this.handleLiteratureUpdated(response.data)
                  this.updateAllTags()
                  this.updateAllAuthors()
                  this.resetTmpLiterInfo()
                  this.dialogVisible = false
                }).catch(() => {})
              } else { // 如果文件列表文件不是附件
                deleteFile([this.tmpLiter.fid]).then(() => {
                  const fileData = new FormData()
                  fileData.append('uploadFile', this.tmpLiter.fileList[0].raw)
                  fileData.append('fileName', this.tmpLiter.fileList[0].name)
                  fileData.append('type', '文献资料')
                  fileData.append('uid', this.$store.state.user.id)
                  fileData.append('uidzh', this.$store.state.user.name)
                  fileData.append('uploadTime', this.getMyTime(new Date()))
                  fileData.append('fileSize', this.tmpLiter.fileList[0].size)
                  this.uploadProgressDialogVisible = true
                  uploadFile(fileData, (e) => {
                    this.uploadProgress = Math.round(e.loaded / e.total * 100)
                  }).then((response1) => {
                    setTimeout(() => {
                      this.uploadProgressDialogVisible = false
                      this.uploadProgress = 0
                    }, 1000)
                    docData['fid'] = response1.data
                    updateDocumentById(docData).then((response2) => {
                      this.handleLiteratureUpdated(response2.data)
                      this.updateAllTags()
                      this.updateAllAuthors()
                      this.resetTmpLiterInfo()
                      this.dialogVisible = false
                    }).catch(() => {})
                  })
                }).catch(() => {})
              }
            } else { // 如果文档没有附件
              const fileData = new FormData()
              fileData.append('uploadFile', this.tmpLiter.fileList[0].raw)
              fileData.append('fileName', this.tmpLiter.fileList[0].name)
              fileData.append('type', '文献资料')
              fileData.append('uid', this.$store.state.user.id)
              fileData.append('uidzh', this.$store.state.user.name)
              fileData.append('uploadTime', this.getMyTime(new Date()))
              fileData.append('fileSize', this.tmpLiter.fileList[0].size)
              this.uploadProgressDialogVisible = true
              uploadFile(fileData, (e) => {
                this.uploadProgress = Math.round(e.loaded / e.total * 100)
              }).then((response1) => {
                setTimeout(() => {
                  this.uploadProgressDialogVisible = false
                  this.uploadProgress = 0
                }, 1000)
                docData['fid'] = response1.data
                updateDocumentById(docData).then((response2) => {
                  this.handleLiteratureUpdated(response2.data)
                  this.updateAllTags()
                  this.updateAllAuthors()
                  this.resetTmpLiterInfo()
                  this.dialogVisible = false
                }).catch(() => {})
              })
            }
          }
        }
      }
    },
    importBibTexEntry() {
      const bibFile = parseBibFile(this.externalBibTexContent)
      if (bibFile.entries_raw.length > 0) {
        const bibEntry = bibFile.getEntry(bibFile.entries_raw[0]._id)
        this.tmpLiter.note.eid = this.typeToEid[bibEntry.type]
        this.handleEditEntryChange()
        for (const field of this.tmpLiter.requiredFields) {
          if (field.type in bibEntry.fields) {
            this.tmpLiter.note.fields[field.type] = normalizeFieldValue(bibEntry.getField(field.type))
          } else {
            this.tmpLiter.note.fields[field.type] = ''
          }
        }
        for (const field of this.tmpLiter.optionalFields) {
          if (field.type in bibEntry.fields) {
            this.tmpLiter.note.fields[field.type] = normalizeFieldValue(bibEntry.getField(field.type))
          } else {
            this.tmpLiter.note.fields[field.type] = ''
          }
        }
        this.$message({ message: '导入成功', type: 'success' })
        this.externalBibTexContent = ''
        this.dialogImportVisible = false
      } else {
        this.$message({ message: '导入失败', type: 'error' })
      }
    },
    trimSpecial(type, value) {
      if (type === 'pages') {
        return value.replace('--', '-')
      } else if (type === 'title') {
        return value.replace(this.trimSpecialPattern, '')
      } else {
        return value
      }
    },
    resetTmpLiterInfo() {
      this.tmpLiter.tags = []
      this.tmpLiter.authors = []
      this.tmpLiter.fid = -1
      this.tmpLiter.fileList = []
      this.tmpLiter.note.eid = 1
      this.handleEditEntryChange()
      for (const field of this.allFields) {
        this.tmpLiter.note.fields[field.type] = ''
      }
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
    }
  }
}
</script>
