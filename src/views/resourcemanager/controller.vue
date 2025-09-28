<template>
  <div class="main-layout">
    <el-dialog title="添加学期信息" :visible.sync="semesterAddVisible" style="width: 100%">
      <el-form ref="addSemesterForm" :model="semesterAddForm" :rules="semesterRules">
        <el-form-item label="学期名称" class="form-update" prop="note">
          <el-input v-model="semesterAddForm.note" autocomplete="off" />
        </el-form-item>
        <el-form-item label="学期开始时间" class="form-update" prop="start">
          <el-date-picker
            v-model="semesterAddForm.start"
            style="width: 100%"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="选择日期"
            clearable
          />
        </el-form-item>
        <el-form-item label="学期结束时间" class="form-update" prop="end">
          <el-date-picker
            v-model="semesterAddForm.end"
            style="width: 100%"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="选择日期"
            clearable
          />
        </el-form-item>
      </el-form>
      <div class="dialog-footer">
        <el-button @click="semesterAddVisible=false">取消</el-button>
        <el-button type="primary" @click="handleSemesterAdd">添加</el-button>
      </div>
    </el-dialog>
    <el-dialog title="编辑学期信息" :visible.sync="semesterUpdateVisible" style="width: 100%">
      <el-form ref="updateSemesterForm" :model="semesterUpdateForm" :rules="semesterRules">
        <el-form-item label="学期名称" class="form-update" prop="note">
          <el-input v-model="semesterUpdateForm.note" autocomplete="off" />
        </el-form-item>
        <el-form-item label="学期开始时间" class="form-update" prop="start">
          <el-date-picker
            v-model="semesterUpdateForm.start"
            style="width: 100%"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="选择日期"
            clearable
          />
        </el-form-item>
        <el-form-item label="学期结束时间" class="form-update" prop="end">
          <el-date-picker
            v-model="semesterUpdateForm.end"
            style="width: 100%"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="选择日期"
            clearable
          />
        </el-form-item>
      </el-form>
      <div class="dialog-footer">
        <el-button @click="semesterUpdateVisible=false">取消</el-button>
        <el-button type="primary" @click="handleSemesterUpdate">保存</el-button>
      </div>
    </el-dialog>
    <el-dialog title="添加两周小结新任务" :visible.sync="weeksummaryAddVisible" style="width: 100%">
      <el-form ref="addWeeksummaryForm" :model="weeksummaryAddForm" :rules="weeksummaryRules">
        <el-form-item label="任务开始时间" class="form-update" prop="start">
          <el-date-picker
            v-model="weeksummaryAddForm.start"
            style="width: 100%"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="选择开始时间"
            clearable
          />
        </el-form-item>
        <el-form-item label="任务结束时间" class="form-update" prop="end">
          <el-date-picker
            v-model="weeksummaryAddForm.end"
            style="width: 100%"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="选择结束时间"
            clearable
          />
        </el-form-item>
        <el-form-item label="补交结束时间" class="form-update" prop="end">
          <el-date-picker
            v-model="weeksummaryAddForm.deadline"
            style="width: 100%"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="选择补交结束时间"
            clearable
          />
        </el-form-item>
      </el-form>
      <div class="dialog-footer">
        <el-button @click="weeksummaryAddVisible=false">取消</el-button>
        <el-button type="primary" @click="handleWeeksummaryAdd">保存</el-button>
      </div>
    </el-dialog>
    <el-dialog title="编辑两周小结任务" :visible.sync="weeksummaryUpdateVisible" style="width: 100%">
      <el-form ref="updateWeeksummaryForm" :model="weeksummaryUpdateForm" :rules="weeksummaryRules">
        <el-form-item label="任务开始时间" class="form-update" prop="start">
          <el-date-picker
            v-model="weeksummaryUpdateForm.start"
            style="width: 100%"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="选择开始时间"
            clearable
          />
        </el-form-item>
        <el-form-item label="任务结束时间" class="form-update" prop="end">
          <el-date-picker
            v-model="weeksummaryUpdateForm.end"
            style="width: 100%"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="选择结束时间"
            clearable
          />
        </el-form-item>
        <el-form-item label="补交结束时间" class="form-update" prop="end">
          <el-date-picker
            v-model="weeksummaryUpdateForm.deadline"
            style="width: 100%"
            type="datetime"
            value-format="yyyy-MM-dd HH:mm:ss"
            placeholder="选择补交结束时间"
            clearable
          />
        </el-form-item>
      </el-form>
      <div class="dialog-footer">
        <el-button @click="weeksummaryUpdateVisible=false">取消</el-button>
        <el-button type="primary" @click="handleWeeksummaryUpdate">保存</el-button>
      </div>
    </el-dialog>
    <el-row :gutter="6">
      <el-col :span="12">
        <el-card style="height: 450px;">
          <div slot="header" class="clearfix">
            <span>学期信息管理</span>
            <el-button style="float: right; padding: 3px 0" type="text" @click="semesterAddVisible=true">添加新学期信息</el-button>
          </div>
          <el-table
            ref="multipleTable"
            :data="semesterTableData"
            tooltip-effect="dark"
            style="width: 100%"
            @selection-change="handleSelectionChange"
          >
            <el-table-column
              type="selection"
              width="55"
            />
            <el-table-column
              align="center"
              prop="note"
              label="学期名称"
              show-overflow-tooltip
            >
              <template slot-scope="scope">
                <span style="color: red; font-weight: bold">{{ scope.row.note }}</span>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="start"
              label="学期开始时间"
            />
            <el-table-column
              align="center"
              prop="end"
              label="学期结束时间"
            />
            <el-table-column
              align="center"
              prop="duration"
              label="学期持续时间"
            />
            <el-table-column align="center" label="操作" width="180px">
              <template slot-scope="scope">
                <!-- 00查看详情按钮 -->
                <el-button type="primary" size="mini" @click="handleSemesterEdit(scope.row)">编辑</el-button>
                <el-button type="danger" size="mini" @click="handleSemesterDelete(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div>
            <MyPagination ref="semesterPagnation" :top-current-page="currentPage" :top-page-size="pageSize" @selectByPage="selectSemester" />
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card style="height: 450px;">
          <div slot="header" class="clearfix">
            <span>两周小结任务管理</span>
            <el-button style="float: right; padding: 3px 0" type="text" @click="weeksummaryAddVisible=true">添加两周小结任务</el-button>
          </div>
          <el-table
            ref="multipleTable"
            :data="weeksummaryTableData"
            tooltip-effect="dark"
            style="width: 100%"
            @selection-change="handleSelectionChange2"
          >
            <el-table-column
              align="center"
              type="selection"
              width="55"
            />
            <el-table-column
              align="center"
              prop="start"
              label="提交开始时间"
            />
            <el-table-column
              align="center"
              prop="end"
              label="提交结束时间"
            />
            <el-table-column
              align="center"
              prop="deadline"
              label="补交结束时间"
            />
            <el-table-column align="center" label="操作" width="180px">
              <template slot-scope="scope">
                <!-- 00查看详情按钮 -->
                <el-button type="primary" size="mini" @click="handleWeeksummaryEdit(scope.row)">编辑</el-button>
                <el-button type="danger" size="mini" @click="handleWeeksummaryDelete(scope.row)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div>
            <MyPagination ref="weeksummaryPagnation" :top-current-page="currentPage" :top-page-size="pageSize" @selectByPage="selectWeeksummary" />
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card style="margin-top: 20px;">
      <div slot="header" class="clearfix">
        <span>作者管理中心</span>
      </div>
      <el-checkbox-group v-model="checkedAIDs">
        <el-tabs type="border-card">
          <el-tab-pane v-for="cap in authorCaps" :key="cap" :label="cap">
            <el-checkbox
              v-for="author in authorsByCap[cap]"
              :key="author.id"
              :label="author.id"
            >
              {{ displayName(author) }}
            </el-checkbox>
          </el-tab-pane>
        </el-tabs>
      </el-checkbox-group>
      <div style="text-align: right; margin-top: 20px;">
        <el-button icon="el-icon-delete" type="danger" @click="deleteCheckedAuthors">删 除</el-button>
      </div>
    </el-card>

    <el-card style="margin-top: 20px;">
      <div slot="header" class="clearfix">
        <span>标签管理中心</span>
      </div>
      <el-checkbox-group v-model="checkedTIDs" style="margin-right: 100px">
        <el-checkbox
          v-for="tag in allTags"
          :key="tag.id"
          :label="tag.id"
          style="margin-bottom: 10px;"
        >
          {{ tag.namezh }}
        </el-checkbox>
      </el-checkbox-group>
      <div style="text-align: right; margin-top: 20px;">
        <el-button icon="el-icon-delete" type="danger" @click="deleteCheckedTags">删 除</el-button>
      </div>
    </el-card>

    <el-card style="margin-top: 20px;">
      <div slot="header" class="clearfix">
        <span>话题类别管理中心</span>
      </div>
      <el-checkbox-group v-model="checkedChatTypes" style="margin-right: 100px">
        <el-checkbox
          v-for="tag in chatTypeList"
          :key="tag.id"
          :label="tag.id"
        >
          {{ tag.type }}
        </el-checkbox>
      </el-checkbox-group>
      <div style="text-align: right; margin-top: 20px;">
        <el-button icon="el-icon-delete" type="danger" @click="handleDeleteChatType">删 除</el-button>
      </div>
    </el-card>

    <el-card style="margin-top: 20px">
      <div slot="header" class="clearfix">
        <span>消息推送管理中心</span>
      </div>
      <div>
        <el-form ref="messageFormRef" :model="messageForm" :rules="messageFormRules" label-width="80px">
          <el-row :gutter="5">
            <el-col :span="12">
              <el-form-item label="标题" prop="title">
                <el-input v-model="messageForm.title" autocomplete="off" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="类型" prop="tid">
                <el-select v-model="messageForm.tid" filterable default-first-option popper-class="popperClass" :popper-append-to-body="false" placeholder="请选择消息类型">
                  <el-option v-for="item in messagesTypeList" :key="item.id" :label="item.namezh" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="参数" prop="param">
                <el-input v-model="messageForm.param" placeholder="请输入参数，默认为null" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-form-item label="内容" prop="content">
            <el-input v-model="messageForm.content" autocomplete="off" />
          </el-form-item>
          <el-form-item label="推送用户" prop="uidList">
            <div>
              <el-cascader
                slot="append"
                v-model="messageForm.uidList"
                style="width: 100%;"
                placeholder="勾选此项代表指定部分用户可见，默认为不勾选代表全部用户可见"
                :show-all-levels="false"
                filterable
                :options="studentLists"
                :props="props"
                clearable
              />
            </div>
          </el-form-item>
        </el-form>
      </div>
      <div style="text-align: right; margin-top: 20px;">
        <el-button icon="el-icon-s-promotion" type="primary" style="margin-top: 10px;" @click="handlePushMessages">推 送</el-button>
      </div>
    </el-card>

    <el-card style="margin-top: 20px">
      <div slot="header" class="clearfix">
        <span>消息类型管理中心</span>
      </div>
      <el-checkbox-group v-model="selectedMessagesTypeList" style="margin-right: 100px">
        <el-checkbox
          v-for="tag in messagesTypeList"
          :key="tag.id"
          :label="tag.id"
        >
          {{ tag.namezh }}
        </el-checkbox>
      </el-checkbox-group>
      <div style="text-align: right; margin-top: 20px;">
        <el-button icon="el-icon-delete" type="danger" @click="handleDeleteMessageType">删 除</el-button>
      </div>
      <el-divider />
      <el-row :gutter="0" style="width: 98%">
        <el-col :span="20">
          <el-input v-model="messageTypeName" placeholder="请输入类型名称" style="width: 98%;" />
        </el-col>
        <el-col :span="4">
          <el-button icon="el-icon-document-add" type="success" @click="handleAddMessageType">添 加</el-button>
        </el-col>
      </el-row>
    </el-card>

    <el-card style="margin-top: 20px; margin-bottom: 500px;">
      <el-row :gutter="6">
        <el-col :span="8">
          <div slot="header" class="clearfix">
            <span>小组管理中心</span>
          </div>
          <el-tabs type="border-card" style="margin-bottom: 10px;">
            <el-tab-pane label="用户总览">
              <div>
                <el-cascader
                  slot="append"
                  v-model="userGroupForm.uidList"
                  style="width: 100%;"
                  :show-all-levels="false"
                  placeholder="选择用户添加到右侧小组中"
                  filterable
                  :options="studentLists"
                  :props="props"
                  clearable
                />
              </div>
            </el-tab-pane>
          </el-tabs>

          <el-button type="primary" size="small" @click="handleAddUserGroup">添加</el-button>
          <el-button type="danger" size="small" @click="handleDeleteUserGroup">删除</el-button>

        </el-col>
        <el-col :span="16">
          <el-tabs type="border-card" @tab-click="userGroupTabsClick">
            <el-tab-pane
              v-for="seminarGroup in seminarGroupList"
              :key="seminarGroup.id"
              :label="seminarGroup.name"
            >
              <div
                v-for="tea in studentLists.filter(item => item.teacher)"
                :key="tea.id"
              >
                <el-tag v-if="userGroupList.filter(userGroup => userGroup.gid === seminarGroup.id).map(userGroup => userGroup.uid).includes(tea.teacher.id)" type="danger" class="flex-b box list-group-item" style="margin: 2px 2px;" size="small">
                  {{ tea.teacher.name }}
                </el-tag>
                <el-tag
                  v-for="stu in tea.student[0].student.filter(item => userGroupList.filter(userGroup => userGroup.gid === seminarGroup.id).map(userGroup => userGroup.uid).includes(item.value))"
                  :key="stu.id"
                  type="success"
                  class="flex-b box list-group-item"
                  style="margin: 2px 2px;"
                  size="small"
                >
                  {{ stu.label }}
                </el-tag>
                <el-tag
                  v-for="stu in tea.student[1].student.filter(item => userGroupList.filter(userGroup => userGroup.gid === seminarGroup.id).map(userGroup => userGroup.uid).includes(item.value))"
                  :key="stu.id"
                  class="flex-b box list-group-item"
                  style="margin: 2px 2px;"
                  size="small"
                >
                  {{ stu.label }}
                </el-tag>
              </div>
            </el-tab-pane>
          </el-tabs>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script>
import MyPagination from '@/views/public/MyPagination'
import { deleteSemester, getSemesterByPage, saveSemester, updateSemester } from '@/api/semester'
import { deleteAuthorsByIds, deleteTagsByIds, getAllTags } from '@/api/document'
import { getUploadTaskByPage, deleteTasks, setUploadTask, updateUploadTask } from '@/api/upload'
import { getChatType, deleteChatType } from '@/api/chatRoomMenu'
// import { getTeacherList, getUserById } from '@/api/user'
import { getTeacherList } from '@/api/user'
import { getMessagesType, sendMessage, deleteMessagesType, addMessagesType } from '@/api/message'
import { getSeminarGroup } from '@/api/seminar'
import { getUserGroup, addUserGroup, deleteUserGroup } from '@/api/user/userGroup'

export default {
  components: {
    MyPagination
  },
  data() {
    return {
      currentPage: 1,
      pageSize: 5,
      semesterUpdateVisible: false,
      semesterAddVisible: false,
      weeksummaryAddVisible: false,
      weeksummaryUpdateVisible: false,
      semesterAddForm: {
        id: '',
        note: '',
        start: '',
        end: ''
      },
      semesterUpdateForm: {
        id: '',
        note: '',
        start: '',
        end: ''
      },
      semesterRules: {
        note: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        start: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        end: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ]
      },
      weeksummaryRules: {
        start: [
          { required: true, message: '不能为空', trigger: 'change' }
        ],
        end: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ],
        deadline: [
          { required: true, message: '不能为空', trigger: 'blur' }
        ]
      },
      weeksummaryAddForm: {
        id: '',
        start: '',
        end: '',
        deadline: ''
      },
      weeksummaryUpdateForm: {
        id: '',
        start: '',
        end: '',
        deadline: ''
      },
      semesterTableData: [],
      semesterMultipleSelection: [],
      weeksummaryTableData: [],
      weeksummaryMultipleSelection: [],
      allAuthors: [],
      allTags: [],
      chatTypeList: [],
      authorsByCap: {},
      authorCaps: [],
      checkedAIDs: [],
      checkedTIDs: [],
      checkedChatTypes: [],
      studentLists: [],
      teacherLists: [],
      props: { multiple: true, children: 'student' },
      messageForm: {
        title: '',
        content: '',
        tid: '',
        param: null,
        uidList: []
      },
      messagesTypeList: [],
      selectedMessagesTypeList: [],
      messageFormRules: {
        title: [
          { required: true, message: '标题不能为空', trigger: 'blur' }
        ],
        content: [
          { required: true, message: '内容不能为空', trigger: 'blur' }
        ],
        tid: [
          { required: true, message: '类型不能为空', trigger: 'blur' }
        ],
        uidList: [
          { required: true, message: '推送用户不能为空', trigger: 'blur' }
        ]
      },
      messageTypeName: '',
      // 2024.10.08
      seminarGroupList: [],
      userGroupList: [],
      userGroupForm: {
        uidList: []
      },
      currentTabLabel: '团队例会'
    }
  },
  mounted() {
    this.updateAllAuthors()
    this.fetchData()
    this.getUserLists()
    this.handleMessagesType()
    this.getSeminarGroup()
    this.getUserGroup()
  },
  methods: {
    displayName(author) {
      if (author.namezh) {
        return author.namezh
      } else {
        return author.name
      }
    },
    handleMessagesType() {
      const conditionData = {
      }
      getMessagesType(conditionData).then((response) => {
        this.messagesTypeList = response.data
      })
    },
    handleSelectionChange(val) {
      this.semesterMultipleSelection = val
    },
    handleSelectionChange2(val) {
      this.weeksummaryMultipleSelection = val
    },
    fetchData() {
      // 获取学期信息
      this.selectSemester()
      // 两周小结任务信息
      this.selectWeeksummary()
      // 所有标签
      this.getAllTags()
      // 所有话题标签
      this.selectChatType()
    },
    handleSemesterEdit(data) {
      this.semesterUpdateVisible = true
      this.semesterUpdateForm = data
    },
    handleSemesterDelete(data) {
      deleteSemester([data.id]).then((res) => {
        this.selectSemester()
      })
    },
    handleSemesterUpdate() {
      updateSemester(this.semesterUpdateForm).then((res) => {
        this.semesterUpdateVisible = false
      })
    },
    handleSemesterAdd() {
      saveSemester(this.semesterAddForm).then((res) => {
        this.semesterAddVisible = false
        this.selectSemester()
      })
    },
    selectSemester() {
      const dataToSend = {}
      dataToSend.currentPage = this.$refs.semesterPagnation.currentPage
      dataToSend.pageSize = this.$refs.semesterPagnation.pageSize
      dataToSend.semesterCondition = {}
      getSemesterByPage(dataToSend).then((res) => {
        this.semesterTableData = res.data.rows
        this.$refs.semesterPagnation.totalCount = res.data.totalCount
      })
    },
    selectWeeksummary() {
      const dataToSend = {}
      dataToSend.currentPage = this.$refs.weeksummaryPagnation.currentPage
      dataToSend.pageSize = this.$refs.weeksummaryPagnation.pageSize
      getUploadTaskByPage(dataToSend).then((res) => {
        this.weeksummaryTableData = res.data.rows
        this.$refs.weeksummaryPagnation.totalCount = res.data.totalCount
      })
    },
    selectChatType() {
      const dataToSend = {}
      getChatType(dataToSend).then((response) => {
        this.chatTypeList = response.data
      })
    },
    handleWeeksummaryDelete(data) {
      deleteTasks([data.id]).then((res) => {
        this.selectWeeksummary()
      })
    },
    handleWeeksummaryAdd() {
      setUploadTask(this.weeksummaryAddForm).then((res) => {
        this.weeksummaryAddVisible = false
        this.selectWeeksummary()
      })
    },
    handleWeeksummaryEdit(data) {
      this.weeksummaryUpdateVisible = true
      this.weeksummaryUpdateForm = data
    },
    handleWeeksummaryUpdate() {
      updateUploadTask(this.weeksummaryUpdateForm).then((res) => {
        this.weeksummaryUpdateVisible = false
      })
    },
    getAllTags() {
      getAllTags().then((res) => {
        this.allTags = res.data
      })
    },
    updateAllAuthors() {
      this.$store.dispatch('document/getAllAuthors').then(() => {
        this.allAuthors = this.$store.getters.allDocAuthors
        for (const author of this.allAuthors) {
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
        this.authorsByCap = {}
        this.authorCaps = []
        for (const author of this.allAuthors) {
          const cap = author.lastname[0]
          if (!(cap in this.authorsByCap)) {
            this.authorsByCap[cap] = [author]
            this.authorCaps.push(cap)
          } else {
            this.authorsByCap[cap].push(author)
          }
        }
      }).catch(() => {})
    },
    deleteCheckedAuthors() {
      if (this.checkedAIDs.length > 0) {
        this.$confirm('确定删除作者?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          deleteAuthorsByIds(this.checkedAIDs).then((response) => {
            this.updateAllAuthors()
            this.checkedAIDs = []
          }).catch(() => {
            this.updateAllAuthors()
            this.checkedAIDs = []
          })
        }).catch(() => {})
      }
    },
    deleteCheckedTags() {
      if (this.checkedTIDs.length > 0) {
        this.$confirm('确定删除该标签?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          deleteTagsByIds(this.checkedTIDs).then((response) => {
            this.getAllTags()
            this.checkedTIDs = []
          }).catch(() => {
            this.getAllTags()
            this.checkedTIDs = []
          })
        }).catch(() => {})
      }
    },
    handleDeleteChatType() {
      if (this.checkedChatTypes.length > 0) {
        this.$confirm('确定删除该话题类别?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          deleteChatType(this.checkedChatTypes).then((response) => {
            this.selectChatType()
            this.checkedChatTypes = []
          }).catch(() => {
            this.selectChatType()
            this.checkedChatTypes = []
          })
        }).catch(() => {})
      }
    },
    getUserLists() {
      // console.log('getUserLists')
      getTeacherList().then((res) => {
        // console.log('getTeacherLists')
        this.teacherLists = res.data ? res.data : []
        // this.selectedTeacher = this.teacherLists[0].id
        for (let i = 0; i < this.teacherLists.length; i++) {
          this.studentLists.push({ value: i, teacher: this.teacherLists[i], label: this.teacherLists[i].name, student: [] })
          this.studentLists[i].student.push({ value: 1, label: '博士研究生', student: [] })
          this.studentLists[i].student.push({ value: 2, label: '硕士研究生', student: [] })
        }
        this.studentLists.push({ value: this.teacherLists.length, label: '教师组', student: [] })
        for (let i = 0; i < this.teacherLists.length; i++) {
          this.studentLists[this.teacherLists.length].student.push({ value: this.teacherLists[i].id, label: this.teacherLists[i].name })
        }
        // console.log(this.studentLists.length)
        this.getStudentLists()
      }).catch(() => {
      })
    },
    getStudentLists() {
      // console.log('getStudentLists')
      this.$store.dispatch('users/getAllUsersNoPages').then((res) => {
        // console.log('res', res)
        this.vmUserList = res
        // console.log('res', res)
        for (let i = 0; i < this.vmUserList.length; i++) {
          if (this.vmUserList[i].roleszh.includes('博士研究生') || this.vmUserList[i].roleszh.includes('硕士研究生')) {
            for (let j = 0; j < this.teacherLists.length; j++) {
              if (this.vmUserList[i].supervisor === this.studentLists[j].teacher.id) {
                if (this.vmUserList[i].roleszh.includes('博士研究生')) {
                  this.studentLists[j].student[0].student.push({ value: this.vmUserList[i].id, label: this.vmUserList[i].name })
                } else {
                  this.studentLists[j].student[1].student.push({ value: this.vmUserList[i].id, label: this.vmUserList[i].name })
                }
              }
            }
          }
        }
        for (let i = 0; i < this.$store.getters.users.rows ? this.$store.getters.users.rows.length : 0; i++) {
          if (this.$store.getters.users.rows[i].roleszh.includes('博士研究生') || this.$store.getters.users.rows[i].roleszh.includes('硕士研究生')) {
            var user = {
              id: this.$store.getters.users.rows[i].id,
              name: this.$store.getters.users.rows[i].name
            }
            this.userList.push(user)
          }
        }
        const newArr = this.vmUserList.filter((item, index) => {
          return item.roleszh === '博士研究生' || item.roleszh === '硕士研究生'
        })
        this.vmUserList = newArr
        // console.log(this.$store.getters.users)
        // console.log('stu', this.studentLists)
      }).catch(() => {
      })
      console.log('studentLists', this.studentLists)
    },
    handlePushMessages() {
      this.$refs['messageFormRef'].validate((valid) => {
        if (valid) {
          const loading = this.$loading({
            lock: true,
            text: 'Loading'
          })
          const conditionData = {
            'title': this.messageForm.title,
            'content': this.messageForm.content,
            'tid': this.messageForm.tid,
            'uid': 4,
            'status': 1,
            'param': this.messageForm.param,
            'time': this.getMyTime(new Date()),
            'uidList': this.messageForm.uidList.map(item => {
              if (Array.isArray(item)) {
                return item[item.length - 1]
              }
              return item
            })
          }
          setTimeout(() => {
            loading.close()
            this.reload()
          }, 500)
          sendMessage(conditionData).then((response) => {
            this.$message({
              message: '推送成功，本消息已推送向' + response.data + '名用户',
              type: 'success'
            })
          })
          // const conditionData = {
          //   'type': this.chatRoomMenuForm.type,
          //   'date': this.getMyTime(this.current),
          //   'uid': this.$store.getters.id,
          //   'anonymity': this.chatRoomMenuForm.checkbox ? 1 : 0,
          //   'anonymityName': this.getAnonymityName(),
          //   'title': this.chatRoomMenuForm.title
          // }
          // saveChatRoomMenu(conditionData).then((response) => {
          // })
          // setTimeout(() => {
          //   loading.close()
          //   this.reload()
          // }, 500)
        } else {
          return false
        }
      })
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
    handleDeleteMessageType() {
      // console.log(data)
      if (this.selectedMessagesTypeList.length > 0) {
        this.$confirm('确定删除该消息类型?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          deleteMessagesType(this.selectedMessagesTypeList).then((response) => {
            this.handleMessagesType()
            this.selectedMessagesTypeList = []
          }).catch(() => {
            this.handleMessagesType()
            this.selectedMessagesTypeList = []
          })
        }).catch(() => {})
      }
    },
    handleAddMessageType() {
      if (this.messageTypeName !== null) {
        const data = {
          'namezh': this.messageTypeName
        }
        addMessagesType(data).then((response) => {
          this.handleMessagesType()
        }).catch(() => {
          this.handleMessagesType()
        })
      }
    },
    // 2024.10.08
    getSeminarGroup() {
      getSeminarGroup({}).then((res) => {
        this.seminarGroupList = res.data
        // console.log('seminarGroupList', this.seminarGroupList)
      })
    },
    getUserGroup() {
      getUserGroup({}).then((res) => {
        this.userGroupList = res.data
        // console.log('userGroupList', this.userGroupList)
      })
    },
    userGroupTabsClick(tab) {
      this.currentTabLabel = tab.label
      console.log('tab', tab)
    },
    handleAddUserGroup() {
      const data = {
        gid: this.seminarGroupList.filter(item => item.name === this.currentTabLabel)[0].id,
        uid: this.userGroupForm.uidList
      }
      this.$confirm('确定添加到汇报组别【' + this.seminarGroupList.filter(item => item.id === data.gid)[0].name + '】?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const queryData = this.userGroupForm.uidList.map(uid => ({
          id: 0,
          uid: uid[uid.length - 1],
          gid: this.seminarGroupList.filter(item => item.name === this.currentTabLabel)[0].id
        }))
        console.log('queryData', queryData)
        addUserGroup(queryData).then((res) => {
          this.getUserGroup()
        })
      }).catch(() => {})
    },
    handleDeleteUserGroup() {
      const data = {
        gid: this.seminarGroupList.filter(item => item.name === this.currentTabLabel)[0].id,
        uid: this.userGroupForm.uidList
      }
      this.$confirm('确定从汇报组别【' + this.seminarGroupList.filter(item => item.id === data.gid)[0].name + '】中删除?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        // const idList = this.userGroupForm.uidList.map(uid => uid[uid.length - 1])
        const normalData = this.userGroupForm.uidList.map(uid => ({
          uid: uid[uid.length - 1],
          gid: this.seminarGroupList.filter(item => item.name === this.currentTabLabel)[0].id
        }))
        const idList = normalData.map(item => {
          const found = this.userGroupList.find(d => d.uid === item.uid && d.gid === item.gid)
          return found ? found.id : null
        }).filter(id => id !== null)
        if (idList.length === 0) {
          this.$message({
            message: '输入信息有误',
            type: 'error'
          })
        } else {
          console.log('idList', idList)
          deleteUserGroup(idList).then((res) => {
            this.getUserGroup()
          })
        }
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.main-layout {
  margin-top: 20px;
  margin-left: 20px;
  margin-right: 20px;
}
</style>
