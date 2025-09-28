<template>
  <div>
    <!-- 评论弹窗 -->
    <el-dialog
      :visible.sync="commentDialogVisible"
      title="发表评论"
      width="600px"
      height="400px"
      align-items:
      center
    >
      <el-input
        v-model="commentText"
        type="textarea"
        placeholder="请输入评论"
        rows="4"
        :maxlength="300"
        show-word-limit
      />
      <div class="word-count" :class="{ warning: commentText.length >= 300 }">
        <span
          v-if="commentText.length >= 300"
          :style="{ color: 'red' }"
        >已超过最大字数</span>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="commentDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="submitComment">提 交</el-button>
      </span>
    </el-dialog>

    <el-dialog
      :visible.sync="isViewCommentsDialogVisible"
      title="查看评论"
      width="500px"
      align-items:
      center
      @close="closeCommentsDialog"
    >
      <div class="comment-container">
        <ul class="comment-list">
          <li v-for="comment in comments" :key="comment.id" class="comment-item">
            <div class="comment-content">
              <div class="comment-name">
                {{ comment.name }}
                <span class="comment-time">{{ comment.time }}</span>
              </div>
              <div class="comment-text">{{ comment.content }}</div>
            </div>
            <div
              v-if="$store.state.user.id === comment.userId || $store.state.user.id === 313"
              class="comment-hotzone"
            >
              <i
                class="el-icon-delete delete-icon"
                @click="deleteComment(comment.id)"
              />
            </div>
          </li>
        </ul>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="closeCommentsDialog">关闭</el-button>
      </span>
    </el-dialog>
    <!-- 评分对话框 -->
    <el-dialog
      :visible.sync="ratingDialogVisible"
      title="评分"
      width="400px"
      align-items:
      center
      @close="clearRating"
    >
      <div>
        <span
          v-for="n in 5"
          :key="n"
          :class="['rating-star', { active: n <= ratingValue, hover: n <= hoverValue }]"
          align-items:
          center
          @click="handleRating(n)"
          @mouseover="hoverValue = n"
          @mouseleave="hoverValue = 0"
        >
          ★
        </span>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="clearRating">取消</el-button>
        <el-button type="primary" @click="submitRating">提交评分</el-button>
      </span>
    </el-dialog>

    <!-- 下载进度条 -->
    <el-dialog title="加载/下载进度" :visible.sync="downloadProgressDialogVisible">
      <el-alert
        v-if="downloadProgress < 100"
        show-icon
        title="正在加载/下载中，请耐心等待..."
        type="info"
      />
      <el-progress
        v-if="downloadProgress < 100"
        :percentage="downloadProgress"
        color="#409eff"
      />
      <el-alert
        v-if="downloadProgress === 100"
        show-icon
        title="下载完成，正在处理文件，请勿关闭此窗口..."
        type="success"
      />
      <el-progress
        v-if="downloadProgress === 100"
        :percentage="downloadProgress"
        color="#9ACD32"
      />
    </el-dialog>
    <!-- 在线阅览弹窗 -->
    <el-dialog :fullscreen="true" :visible.sync="literViewDialogVisible">
      <PDFViewer :url="tmpLiterPDFUrl" />
    </el-dialog>
    <!-- 属性弹窗 -->
    <el-dialog title="文献属性" width="600px" :visible.sync="literInfoDialogVisible">
      <el-descriptions :column="1">
        <el-descriptions-item label="类型" label-style="font-weight: bold;">
          <el-tag size="small">{{ eidToName[tmpLiterInfo.note.eid] }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item
          v-if="tmpLiterInfo.tags.length > 0"
          label="标签"
          label-style="font-weight: bold;"
          content-style="display: flex; flex-wrap: wrap;"
        >
          <span v-for="(tag, index) in tmpLiterInfo.tags" :key="index">
            <el-tag type="warning" effect="plain" size="mini">
              {{ tag }}
            </el-tag>
          </span>
        </el-descriptions-item>
        <el-descriptions-item
          v-if="tmpLiterInfo.authors.length > 0"
          label="作者"
          label-style="font-weight: bold;"
          content-style="display: flex; flex-wrap: wrap;"
        >
          <span v-for="(author, index) in tmpLiterInfo.authors" :key="index">
            <el-tag type="info" effect="plain" size="mini">
              {{ author }}
            </el-tag>
          </span>
        </el-descriptions-item>
      </el-descriptions>
      <el-descriptions :column="1">
        <el-descriptions-item
          v-for="(field, index) in tmpLiterInfo.requiredFields.filter(
            (item) =>
              item.type in tmpLiterInfo.note.fields &&
              tmpLiterInfo.note.fields[item.type] !== '' &&
              item.type !== 'author'
          )"
          :key="index"
          :label="field.name"
          label-style="font-weight: bold;"
        >
          {{ trimSpecial(field.type, tmpLiterInfo.note.fields[field.type]) }}
        </el-descriptions-item>
      </el-descriptions>
      <el-descriptions :column="1">
        <el-descriptions-item
          v-for="(field, index) in tmpLiterInfo.optionalFields.filter(
            (item) =>
              item.type in tmpLiterInfo.note.fields &&
              tmpLiterInfo.note.fields[item.type] !== '' &&
              item.type !== 'author'
          )"
          :key="index"
          :label="field.name"
          label-style="font-weight: bold;"
        >
          {{ trimSpecial(field.type, tmpLiterInfo.note.fields[field.type]) }}
        </el-descriptions-item>
        <el-descriptions-item label="上传者" label-style="font-weight: bold;">
          <el-tag size="small" type="success" effect="plain">{{
            uidToName[tmpLiterInfo.row.uid]
          }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>

      <span slot="footer" class="dialog-footer">
        <el-button
          v-if="
            $store.state.user.id === tmpLiterInfo.row.uid ||
              $store.state.user.roles[0] === 'admin'
          "
          type="danger"
          @click="handleEdit(tmpLiterInfo.row)"
        >修 改
        </el-button>
        <el-button
          type="primary"
          @click="literInfoDialogVisible = false"
        >关 闭</el-button>
      </span>
    </el-dialog>
    <!-- 引用弹窗 -->
    <el-dialog title="引用文献" width="50%" :visible.sync="dialogCiteVisible">
      <el-tabs v-model="bibFormat">
        <el-tab-pane label="BibTex" name="bibtex">
          <el-input
            v-model="bibContent.bibtex"
            type="textarea"
            autosize
            read-only="true"
          />
        </el-tab-pane>
        <el-tab-pane label="GB/T 7714" name="gbt7714">
          <el-input
            v-model="bibContent.gbt7714"
            type="textarea"
            autosize
            read-only="true"
          />
        </el-tab-pane>
        <el-tab-pane label="IEEE" name="ieee">
          <el-input v-model="bibContent.ieee" type="textarea" autosize read-only="true" />
        </el-tab-pane>
        <el-tab-pane label="APA" name="apa">
          <el-input v-model="bibContent.apa" type="textarea" autosize read-only="true" />
        </el-tab-pane>
        <el-tab-pane label="Vancouver" name="vancouver">
          <el-input
            v-model="bibContent.vancouver"
            type="textarea"
            autosize
            read-only="true"
          />
        </el-tab-pane>
        <el-tab-pane label="Harvard" name="harvard">
          <el-input
            v-model="bibContent.harvard"
            type="textarea"
            autosize
            read-only="true"
          />
        </el-tab-pane>
      </el-tabs>
      <span slot="footer" class="dialog-footer">
        <el-button
          v-clipboard:copy="bibContent[bibFormat]"
          v-clipboard:success="onCopyCiteSuccess"
          type="primary"
          icon="el-icon-copy-document"
          @click="UploadTheData"
        >
          复制
        </el-button>
        <el-button type="primary" @click="dialogCiteVisible = false">关 闭</el-button>
      </span>
    </el-dialog>
    <!-- 修改文献弹窗 -->
    <edit-literature
      ref="editLiterDialog"
      dialog-title="修改文献"
      :handle-literature-updated="handleLiteratureUpdated"
    />
    <!-- 表格内容 -->
    <div v-show="showTable">
      <div style="display: flex; align-items: center">
        <div style="text-align: left; width: 50%">
          <el-page-header
            v-if="enableGoBack"
            :content="tableTitle"
            :title="goBackTitle"
            @back="goBack"
          />
          <div v-else style="font-size: x-large; font-weight: normal">
            {{ tableTitle }}
          </div>
        </div>
        <div style="text-align: right; width: 50%">
          <el-dropdown split-button plain size="medium" @command="handleBatchCommand">
            <div style="font-weight: bold">批量操作</div>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item icon="el-icon-share" command="cite">
                批量引用
              </el-dropdown-item>
              <el-dropdown-item icon="el-icon-download" command="download">
                批量下载
              </el-dropdown-item>
              <el-dropdown-item
                v-if="enableDelete && $store.state.user.roles[0] === 'admin'"
                icon="el-icon-delete"
                command="delete"
              >
                批量删除
              </el-dropdown-item>
              <el-dropdown-item v-if="enableRemove" icon="el-icon-close" command="remove">
                批量移除
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </div>
      <el-divider class="result-divider" />
      <el-table
        :data="literatures"
        stripe

        @selection-change="handleSelectionChange"
      >
        <!-- :default-sort="{ prop: 'popularity', order: 'descending' }"   注掉了这一行，在stripe之后-->
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column prop="title" label="标题" min-width="200" align="center">
          <template slot-scope="scope">
            {{ scope.row.title }}
          </template>
        </el-table-column>
        <el-table-column prop="author" label="作者" align="center">
          <template slot-scope="scope">
            <span v-for="aid in scope.row.aids" :key="aid">
              <el-tag type="info" effect="plain" size="mini">
                {{ displayAbbrAuthorName(scope.row.title, aid) }}
              </el-tag>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="entry" label="类型" align="center">
          <template slot-scope="scope">
            <el-tag>{{ eidToName[JSON.parse(scope.row.note).eid] }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column prop="year" label="年份" sortable align="center">
          <template slot-scope="scope">
            {{ scope.row.year }}
          </template>
        </el-table-column>
        <!-- 热度值部分 -->
        <el-table-column
          prop="popularity"
          label="热度"
          width="75"
          sortable
          align="center"
        >
          <template slot-scope="scope">
            <span
              v-if="scope.row.popularity !== null && scope.row.popularity !== undefined"
            >
              {{ scope.row.popularity }}
            </span>
            <span v-else> 暂无热值 </span>
          </template>
        </el-table-column>

        <el-table-column prop="averageScore" label="评分" align="center">
          <template slot-scope="scope">
            <span v-if="scope.row.averageScore !== null" class="rating">
              {{ scope.row.averageScore }} <span>分</span>
            </span>
            <span v-else>暂无评分</span>
          </template>
        </el-table-column>

        <el-table-column align="center" label="操作">
          <template slot-scope="scope">
            <el-tooltip content="在线阅览" :open-delay="500">
              <el-button
                class="liter-operate-btn"
                :disabled="!scope.row.fid"
                icon="el-icon-view"
                type="text"
                @click="handleView(scope.row)"
              />
            </el-tooltip>
            <el-tooltip content="下载" :open-delay="500">
              <el-button
                class="liter-operate-btn"
                :disabled="!scope.row.fid"
                icon="el-icon-download"
                type="text"
                @click="handleDownload(scope.row)"
              />
            </el-tooltip>

            <el-tooltip content="引用" :open-delay="500">
              <el-button
                class="liter-operate-btn"
                type="text"
                @click="handleCite(scope.row)"
              ><svg-icon
                icon-class="quote"
              /></el-button>
            </el-tooltip>

            <el-tooltip v-if="enableDelete" content="删除" :open-delay="500">
              <el-button
                class="liter-operate-btn"
                :disabled="
                  $store.state.user.id !== scope.row.uid &&
                    $store.state.user.roles[0] !== 'admin'
                "
                icon="el-icon-delete"
                type="text"
                @click="handleDelete(scope.row)"
              />
            </el-tooltip>
            <el-tooltip v-if="enableRemove" content="从收藏夹移除" :open-delay="500">
              <el-button
                class="liter-operate-btn"
                type="text"
                @click="handleRemove(scope.row)"
              ><svg-icon
                icon-class="remove-from-favorite"
              /></el-button>
            </el-tooltip>
            <el-tooltip v-else content="添加到收藏夹" :open-delay="500">
              <el-popover style="margin-left: 10px; margin-right: 10px">
                <div style="font-weight: bold" align="center">添加到...</div>
                <favorite-literature-list
                  :folders="userFolders"
                  :select-folder="handleFavorite"
                  :extra-data="scope.row"
                  :enable-share="false"
                  :enable-update="false"
                  :enable-delete="false"
                />
                <el-button
                  slot="reference"
                  class="liter-operate-btn"
                  type="text"
                ><svg-icon
                  icon-class="add-to-favorite"
                /></el-button>
              </el-popover>
            </el-tooltip>

            <el-tooltip content="属性" :open-delay="500">
              <el-button
                class="liter-operate-btn"
                icon="el-icon-info"
                type="text"
                @click="handleInfo(scope.row)"
              />
            </el-tooltip>

            <el-tooltip content="评论" :open-delay="500">
              <el-button
                class="liter-operate-btn"
                type="text"
                @click="openCommentDialog(scope.row)"
              ><svg-icon
                icon-class="discuss1"
              /></el-button>
            </el-tooltip>
            <el-tooltip content="查看评论" :open-delay="500">
              <el-button
                class="liter-operate-btn"
                icon="el-icon-document"
                type="text"
                @click="viewComments(scope.row)"
              />
            </el-tooltip>
            <!-- 评分图标 -->
            <el-tooltip content="评分" :open-delay="500">
              <el-button
                class="liter-operate-btn"
                type="text"
                @click="openRatingDialog(scope.row)"
              >
                <svg-icon icon-class="rating" />
              </el-button>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
      <div style="margin-top: 20px" align="center">
        <MyPagination ref="childPagination" @selectByPage="selectByPage" />
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import {
  deleteDocumentByIds,
  getFavoriteLiteraturesByUID,
  addDocumentToFavoriteLiterature,
  removeDocumentFromFavoriteLiterature,
  addCommentToDocument,
  getCommentsByDocumentId,
  deleteCommentById,
  addRate
} from '@/api/document'
import { downloadFileCheckByIDs, downloadFileByIDs, UploadToBackend } from '@/api/upload'
import MyPagination from '@/views/public/MyPagination'
import PDFViewer from '@/views/public/PDFViewer'
import favoriteLiteratureList from './favoriteLiteratureList'
import editLiterature from './editLiterature'
import { pinyin } from 'pinyin-pro'
import Cite from 'citation-js'
import axios from 'axios'
import '@/icons'
export default {
  components: {
    MyPagination,
    PDFViewer,
    favoriteLiteratureList,
    editLiterature
  },
  props: {
    row: Object, // 父组件传递的 row 数据
    tableTitle: {
      type: String,
      required: true
    },
    goBackTitle: {
      type: String,
      default: ''
    },
    enableGoBack: {
      type: Boolean,
      default: false
    },
    enableDelete: {
      type: Boolean,
      default: true
    },
    enableRemove: {
      type: Boolean,
      default: false
    },
    openedFolder: {
      type: Object,
      default: null
    },
    showTable: {
      type: Boolean,
      required: true
    },
    literatures: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      tableData: [],
      ratingDialogVisible: false,
      currentDocument: null,
      ratingValue: 0,
      currentDid: [],
      hoverValue: 0,
      commentDialogVisible: false,
      commentText: '',
      currentRow: {},
      comments: {},
      isViewCommentsDialogVisible: false,
      currentDocumentId: 0,
      downloadProgress: 0,
      downloadProgressDialogVisible: false,
      userFolders: [],
      literViewDialogVisible: false,
      literInfoDialogVisible: false,
      dialogCiteVisible: false,
      tmpLiterPDFUrl: '',
      bibFormat: 'bibtex',
      bibContent: {
        bibtex: '',
        gbt7714: '',
        ieee: '',
        apa: '',
        vancouver: '',
        harvard: ''
      },
      selectedRows: [],
      aidToName: {},
      aidToNamezh: {},
      tidToName: {},
      eidToName: {},
      eidToType: {},
      uidToName: {},
      tag: null,
      tmpLiterInfo: {
        row: {},
        tags: [],
        authors: [],
        requiredFields: [],
        optionalFields: [],
        note: {
          eid: 1,
          fields: {}
        }
      }
    }
  },
  computed: {
    ...mapGetters({
      allFields: 'allDocFields',
      allEntries: 'allDocEntries',
      allAuthors: 'allDocAuthors',
      allTags: 'allDocTags'
    }),
    ...mapGetters(['entriesToRequiredFields', 'entriesToOptionalFields'])
  },
  watch: {
    showTable(newValue) {
      this.showTable = newValue
    },
    literatures(newValue) {
      this.literatures = newValue
    },
    openedFolder(newValue) {
      this.openedFolder = newValue
    }
  },
  async mounted() {
    getFavoriteLiteraturesByUID(this.$store.state.user.id)
      .then((response) => {
        this.userFolders = response.data
      })
      .catch(() => {})
    this.updateAllTags()
    this.updateAllAuthors()
    if (this.allFields.length === 0) {
      await this.$store.dispatch('document/getAllFields')
    }
    for (const field of this.allFields) {
      this.tmpLiterInfo.note.fields[field.type] = ''
    }
    if (this.allEntries.length === 0) {
      await this.$store.dispatch('document/getAllEntries')
    }
    for (const entry of this.allEntries) {
      this.eidToName[entry.id] = entry.name
      this.eidToType[entry.id] = entry.type
    }
    if (JSON.stringify(this.entriesToRequiredFields) === '{}') {
      this.$store.dispatch('document/getEntriesToFields')
    }
    if (!this.$store.getters.alluserflag) {
      await this.$store.dispatch('users/getAllUsersNoPages')
    }
    for (const user of this.$store.state.users.selectUsersInfo) {
      this.uidToName[user.id] = user.name
    }
    const config = Cite.plugins.config.get('@csl')
    await axios.get('/citation/gbt7714.csl').then((response) => {
      config.templates.add('gbt7714', response.data)
    })
    await axios.get('/citation/ieee.csl').then((response) => {
      config.templates.add('ieee', response.data)
    })
    await axios.get('/citation/zh_cn.xml').then((response) => {
      config.locales.add('zh-CN', response.data)
    })
  },
  methods: {
    openCommentDialog(row) {
      this.commentDialogVisible = true
      this.currentRow = row.id
    },
    submitComment() {
      console.log('提交评论' + this.currentRow)
      if (this.commentText.trim() === '') {
        this.$message({
          message: '评论内容不能为空！',
          type: 'warning'
        })
        return
      }
      if (this.commentText.length > 300) {
        this.$message({
          message: '评论内容不能超过 300 字！',
          type: 'warning'
        })
        return
      }
      const commentData = {
        content: this.commentText.trim(),
        did: this.currentRow
      }
      this.submitCommentToBackend(commentData)
      this.clearComment()
    },
    submitCommentToBackend(commentData) {
      addCommentToDocument(commentData.content, commentData.did)
        .then(() => {
          this.$message({
            message: '评论提交成功！',
            type: 'success'
          })
        })
        .catch((error) => {
          this.$message({
            message: '评论提交失败，请稍后重试。',
            type: 'error'
          })
        })
    },
    clearComment() {
      this.commentText = ''
      this.commentDialogVisible = false
    },

    viewComments(row) {
      console.log('查看评论' + row.id)
      const did = row.id
      this.fetchComments(did)
    },

    closeCommentsDialog() {
      this.isViewCommentsDialogVisible = false
    },

    async fetchComments(did) {
      this.currentDocumentId = did
      // console.log("获取评论数据", this.currentDocumentId);
      await getCommentsByDocumentId(this.currentDocumentId)
        .then((response) => {
          this.comments = response.data
          this.isViewCommentsDialogVisible = true
          // this.comments.forEach((c, i) => {
          //     console.log(`第${i + 1}条评论的 userId:`, c.userId);
          // });
          // console.log("获取评论成功", this.comments);
        })
        .catch(() => {})

      if (response.data.success) {
        this.comments = response.data.comments
      } else {
        this.comments = []
        this.$message.info('当前文献没有评论')
      }
    },

    deleteComment(commentId) {
      this.$confirm('确定删除该评论?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          deleteCommentById(commentId)
            .then(() => {
              console.log('评论删除成功')
              this.comments = this.comments.filter((comment) => comment.id !== commentId)
              this.$message({
                message: '删除评论成功！',
                type: 'success'
              })
            })
            .catch(() => {
              this.$message({
                message: '删除评论失败，请稍后重试。',
                type: 'error'
              })
            })
        })
        .catch(() => {})
    },

    openRatingDialog(row) {
      this.currentDocument = row
      this.ratingDialogVisible = true
      console.log('打开评分弹窗' + row.id)
    },
    clearRating() {
      this.ratingDialogVisible = false
      this.ratingValue = 0
    },

    handleRating(value) {
      this.ratingValue = value
    },

    handleMouseOver(value) {
      this.hoverValue = value
    },

    handleMouseLeave() {
      this.hoverValue = 0
    },

    submitRating() {
      console.log('提交评分' + this.currentDocument.id + ' ' + this.ratingValue)
      if (this.ratingValue === 0) {
        this.$message({
          message: '请选择评分！',
          type: 'warning'
        })
        return
      }
      this.submitRatingToBackend(this.currentDocument.id, this.ratingValue)
      this.clearRating()
    },

    submitRatingToBackend(documentId, ratingValue) {
      addRate(documentId, ratingValue)
        .then(() => {
          this.$message({
            message: '评分提交成功！',
            type: 'success'
          })
        })
        .catch(() => {})
    },

    selectByPage() {
      this.$emit('selectByPage')
    },
    handleFavorite(folder, row) {
      addDocumentToFavoriteLiterature(row.id, folder)
    },

    onCopyCiteSuccess() {
      this.$message({ message: '复制成功', type: 'success' })
      this.dialogCiteVisible = false
    },
    goBack() {
      this.$refs.childPagination.currentPage = 1
      this.$emit('goBack')
    },
    async updateAllTags() {
      await this.$store
        .dispatch('document/getAllTags')
        .then(() => {
          for (const tag of this.allTags) {
            this.$set(this.tidToName, tag.id, tag.namezh)
          }
        })
        .catch((error) => {
          console.error('Failed to fetch tags:', error)
          this.$message.error('标签加载失败，请稍后再试')
        })
    },
    async updateAllAuthors() {
      await this.$store
        .dispatch('document/getAllAuthors')
        .then(() => {
          for (const author of this.allAuthors) {
            this.$set(this.aidToName, author.id, author.name)
            this.$set(this.aidToNamezh, author.id, author.namezh)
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
        })
        .catch(() => {})
    },
    handleSelectionChange(rows) {
      this.selectedRows = rows
      console.log('选择的行', rows)
    },
    handleInfoEntryChange() {
      this.tmpLiterInfo.requiredFields = this.entriesToRequiredFields[
        this.tmpLiterInfo.note.eid
      ]
      this.tmpLiterInfo.optionalFields = this.entriesToOptionalFields[
        this.tmpLiterInfo.note.eid
      ]
    },
    handleEdit(row) {
      this.$refs.editLiterDialog.loadFromDoc(row)
      this.$refs.editLiterDialog.dialogVisible = true
    },
    handleInfo(row) {
      this.tmpLiterInfo.tags = []
      if (row.tids) {
        for (const tid of row.tids) {
          this.$set(
            this.tmpLiterInfo.tags,
            this.tmpLiterInfo.tags.length,
            this.tidToName[tid]
          )
        }
      }
      this.tmpLiterInfo.authors = []
      if (row.aids) {
        for (const aid of row.aids) {
          this.$set(
            this.tmpLiterInfo.authors,
            this.tmpLiterInfo.authors.length,
            this.displayAuthorName(row.title, aid)
          )
        }
      }
      this.tmpLiterInfo.note = JSON.parse(row.note)
      this.handleInfoEntryChange()
      this.tmpLiterInfo.row = row
      this.literInfoDialogVisible = true
    },
    async handleLiteratureUpdated(doc) {
      await this.updateAllAuthors()
      await this.updateAllTags()
      this.literatures.map((row, i) => {
        if (row.id === doc.id) {
          this.literatures.splice(i, 1, doc)
        }
      })
      await this.handleInfo(doc)
    },
    handleView(row) {
      downloadFileCheckByIDs([row.fid]).then((response1) => {
        this.downloadProgressDialogVisible = true
        console.log('this.downloadProgress', 0)
        const flag = 0
        downloadFileByIDs(response1.data, row.id, flag, (e) => {
          console.log('this.downloadProgress', this.downloadProgress)
          this.downloadProgress = Math.round((e.loaded / e.total) * 100)
        })
          .then((response2) => {
            this.tmpLiterPDFUrl = this.getObjectURL(response2.data)
            console.log('this.downloadProgress', this.downloadProgress)
            setTimeout(() => {
              this.downloadProgressDialogVisible = false
              this.literViewDialogVisible = true
              this.downloadProgress = 0
            }, 1000)
          })
          .catch(() => {})
      })
    },
    UploadTheData() {
      const dids = this.currentDid
      for (const i of dids) {
        const did = i
        UploadToBackend(did).then(() => {
          // console.log("批量上传成功");
        }).catch(() => {
          console.log('向后端传数据出错，类型不匹配！')
        })
      }
    },
    handleCite(row) {
      this.currentDid.splice(0)
      this.currentDid.push(row.id)
      // console.log("确保这里面没有缓存：",this.currentDid);
      const note = JSON.parse(row.note)
      let bibtex = '@' + this.eidToType[note.eid] + '{'
      let authorName = this.aidToName[row.aids[0]]
      const suffix = this.checkNameSuffix(authorName)
      if (suffix != null) {
        authorName = authorName.replace(' ' + suffix, '')
      }
      const nameParts = authorName.split(' ')
      let surname = nameParts[nameParts.length - 1].toLowerCase()
      if (suffix != null) {
        surname += suffix.replace('.', '').toLowerCase()
      }
      bibtex += this.trimSpecial('name', surname) + row.year
      if (this.hasChinese(row.title)) {
        bibtex += pinyin(row.title, { pattern: 'first' })
          .replaceAll(' ', '')
          .substring(0, 5)
      } else {
        const titleParts = row.title.split(' ')
        for (const part of titleParts) {
          if (part !== 'A' && part !== 'An' && part !== 'The') {
            bibtex += part.toLowerCase().split('-')[0]
            break
          }
        }
      }
      for (const field in note.fields) {
        if (note.fields[field] !== '') {
          bibtex += ',\n  ' + field + ' = {' + note.fields[field] + '}'
        }
      }
      bibtex += '\n}'
      const citation = new Cite(bibtex)
      const language = this.hasChinese(row.title) ? 'zh-CN' : 'en-US'
      this.bibContent.bibtex = bibtex
      this.bibContent.gbt7714 = citation
        .format('bibliography', { template: 'gbt7714', lang: language })
        .replace(/^\[[0-9]+\]\s*/g, '')
      this.bibContent.ieee = citation
        .format('bibliography', { template: 'ieee', lang: language })
        .replace(/^\[[0-9]+\]\s*/g, '')
      this.bibContent.apa = citation.format('bibliography', {
        template: 'apa',
        lang: language
      })
      this.bibContent.vancouver = citation
        .format('bibliography', { template: 'vancouver', lang: language })
        .replace(/^[0-9]+\.\s*/g, '')
      this.bibContent.harvard = citation.format('bibliography', {
        template: 'harvard1',
        lang: language
      })
      this.dialogCiteVisible = true
    },
    handleDownload(row) {
      downloadFileCheckByIDs([row.fid]).then((response1) => {
        this.downloadProgressDialogVisible = true
        const flag = 1
        downloadFileByIDs(response1.data, row.id, flag, (e) => {
          this.downloadProgress = Math.round((e.loaded / e.total) * 100)
        })
          .then((response2) => {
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
          })
          .catch(() => {})
      })
    },
    handleDelete(row) {
      this.$confirm('确定删除文献 "' + row.title + '"?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          deleteDocumentByIds([row.id])
            .then((response) => {
              this.selectByPage()
            })
            .catch(() => {})
        })
        .catch(() => {})
    },
    handleRemove(row) {
      removeDocumentFromFavoriteLiterature(row.id, this.openedFolder)
        .then(() => {
          this.selectByPage()
        })
        .catch(() => {})
    },
    handleBatchCommand(command) {
      if (command === 'cite') {
        this.handleBatchCite()
      } else if (command === 'download') {
        this.handleBatchDownload()
      } else if (command === 'delete') {
        this.handleBatchDelete()
      } else if (command === 'remove') {
        this.handleBatchRemove()
      }
    },
    handleBatchCite() {
      if (this.selectedRows.length !== 0) {
        this.bibContent.bibtex = ''
        this.bibContent.gbt7714 = ''
        this.bibContent.ieee = ''
        this.bibContent.apa = ''
        this.bibContent.vancouver = ''
        this.bibContent.harvard = ''
        this.currentDid.splice(0)
        for (const row of this.selectedRows) {
          console.log('这里是批量引用：', row.id)
          this.currentDid.push(row.id)
          console.log('批量的存起来了吗？', this.currentDid)
          const note = JSON.parse(row.note)
          let bibtex = '@' + this.eidToType[note.eid] + '{'
          let authorName = this.aidToName[row.aids[0]]
          const suffix = this.checkNameSuffix(authorName)
          if (suffix != null) {
            authorName = authorName.replace(' ' + suffix, '')
          }
          const nameParts = authorName.split(' ')
          let surname = nameParts[nameParts.length - 1].toLowerCase()
          if (suffix != null) {
            surname += suffix.replace('.', '').toLowerCase()
          }
          bibtex += this.trimSpecial('name', surname) + row.year
          if (this.hasChinese(row.title)) {
            bibtex += pinyin(row.title, { pattern: 'first' })
              .replaceAll(' ', '')
              .substring(0, 5)
          } else {
            const titleParts = row.title.split(' ')
            for (const part of titleParts) {
              if (part !== 'A' && part !== 'An' && part !== 'The') {
                bibtex += part.toLowerCase().split('-')[0]
                break
              }
            }
          }
          for (const field in note.fields) {
            if (note.fields[field] !== '') {
              bibtex += ',\n  ' + field + ' = {' + note.fields[field] + '}'
            }
          }
          bibtex += '\n}'
          const citation = new Cite(bibtex)
          const language = this.hasChinese(row.title) ? 'zh-CN' : 'en-US'
          this.bibContent.bibtex += bibtex + '\n'
          this.bibContent.gbt7714 +=
            citation
              .format('bibliography', { template: 'gbt7714', lang: language })
              .replace(/^\[[0-9]+\]\s*/g, '') + '\n'
          this.bibContent.ieee +=
            citation
              .format('bibliography', { template: 'ieee', lang: language })
              .replace(/^\[[0-9]+\]\s*/g, '') + '\n'
          this.bibContent.apa +=
            citation.format('bibliography', { template: 'apa', lang: language }) + '\n'
          this.bibContent.vancouver +=
            citation
              .format('bibliography', { template: 'vancouver', lang: language })
              .replace(/^[0-9]+\.\s*/g, '') + '\n'
          this.bibContent.harvard +=
            citation.format('bibliography', { template: 'harvard1', lang: language }) +
            '\n'
        }
        this.dialogCiteVisible = true
      }
    },
    handleBatchDownload() {
      this.$confirm('确定批量下载文献?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const flag = 1
        for (const row of this.selectedRows) {
          if (row.fid) {
            downloadFileCheckByIDs([row.fid]).then((response1) => {
              this.downloadProgressDialogVisible = true
              downloadFileByIDs(response1.data, row.id, flag, (e) => {
                this.downloadProgress = Math.round((e.loaded / e.total) * 100)
              })
                .then((response2) => {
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
                })
                .catch(() => {})
            })
          }
        }
      })
    },
    handleBatchDelete() {
      this.$confirm('确定批量删除文献?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          const ids = []
          for (const row of this.selectedRows) {
            ids.push(row.id)
          }
          deleteDocumentByIds(ids)
            .then((response) => {
              this.searchByCondition()
            })
            .catch(() => {})
        })
        .catch(() => {})
    },
    handleBatchRemove() {
      this.$confirm('是否将全部选中的文献从收藏夹移除?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        for (const row of this.selectedRows) {
          this.handleRemove(row)
        }
      })
    },
    abbreviateName(name) {
      if (name) {
        const suffix = this.checkNameSuffix(name)
        if (suffix != null) {
          name = name.replace(' ' + suffix, '')
        }
        let abbr = ''
        const parts = name.split(' ')
        for (let i = 0; i < parts.length - 1; ++i) {
          abbr += parts[i][0] + '. '
        }
        abbr += parts[parts.length - 1]
        if (suffix != null) {
          abbr += ' ' + suffix
        }
        return abbr
      } else {
        return name
      }
    },
    trimSpecial(type, value) {
      if (type === 'pages') {
        return value.replace('--', '-')
      } else if (type === 'title') {
        return value.replace(/[{}\\\"\']/g, '')
      } else if (type === 'name') {
        return value.replace(/\\[`'^"~=.uvHtcdb]/g, '').replace(/[{}\\]/g, '')
      } else {
        return value
      }
    },
    displayAuthorName(title, aid) {
      if (this.hasChinese(title)) {
        return this.aidToNamezh[aid]
      } else {
        return this.trimSpecial('name', this.aidToName[aid])
      }
    },
    displayAbbrAuthorName(title, aid) {
      if (this.hasChinese(title)) {
        return this.aidToNamezh[aid]
      } else {
        return this.abbreviateName(this.trimSpecial('name', this.aidToName[aid]))
      }
    },
    getObjectURL(file) {
      let url = null
      if (window.createObjectURL !== undefined) {
        // basic
        url = window.createObjectURL(file)
      } else if (window.webkitURL !== undefined) {
        // webkit or chrome
        try {
          url = window.webkitURL.createObjectURL(file)
        } catch (error) {
          console.log('An error happend in getObjectURL')
        }
      } else if (window.URL !== undefined) {
        // mozilla(firefox)
        try {
          url = window.URL.createObjectURL(file)
        } catch (error) {
          console.log('An error happend in getObjectURL')
        }
      }
      return url
    },
    hasChinese(str) {
      return /[\u4E00-\u9FA5]+/g.test(str)
    },
    checkNameSuffix(name) {
      const suffixes = ['Jr.', 'Sr.', 'II', 'III']
      for (const suffix of suffixes) {
        if (name.includes(suffix)) {
          return suffix
        }
      }
      return null
    }
  }
}
</script>

<style scoped>
.result-divider.el-divider--horizontal {
  margin-top: 20px;
  margin-bottom: 0px;
}
.liter-operate-btn {
  font-size: large;
}
.word-count {
  font-size: 12px;
  color: #888;
  text-align: right;
  margin-top: 5px;
}
.word-count.warning {
  color: red;
}

.rating-star {
  font-size: 30px;
  cursor: pointer;
  color: #ccc;
  transition: color 0.3s ease;
}

.rating-star.active {
  color: gold;
}

.rating-star.hover {
  color: gold;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

.comment-container {
  max-height: 400px;
  overflow-y: auto;
  padding: 8px 0;
}

.comment-container::-webkit-scrollbar {
  width: 6px;
}

.comment-container::-webkit-scrollbar-thumb {
  background-color: #c1c1c1;
  border-radius: 3px;
}

.comment-container::-webkit-scrollbar-track {
  background-color: #f5f5f5;
  border-radius: 3px;
}

.comment-list {
  padding: 0;
  margin: 0;
  list-style: none;
}

.comment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 12px;
  border-bottom: 1px solid #eaeaea;
  background-color: #fff;
  border-radius: 4px;
  margin-bottom: 8px;
  position: relative;
  transition: background-color 0.3s;
}

.comment-item:hover {
  background-color: #f9f9f9;
}

.comment-content {
  flex-grow: 1;
  overflow: hidden;
}

.comment-name {
  font-weight: bold;
  color: #333;
  margin-bottom: 8px;
}

.comment-text {
  color: #666;
  line-height: 1.5;
  word-break: break-word;
  white-space: normal;
}

.comment-hotzone {
  display: flex;
  align-items: center;
  justify-content: center;
  position: absolute;
  top: 0;
  right: 0;
  width: 50px;
  height: 100%;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.comment-item:hover .comment-hotzone {
  opacity: 1;
}
.comment-time {
  font-size: 12px;
  color: #aaa;
  text-align: right;
}
.delete-icon {
  font-size: 20px;
  color: #ff4d4f;
  cursor: pointer;
  transition: transform 0.3s ease;
}

.comment-hotzone:hover .delete-icon {
  transform: scale(1.2);
}
</style>
