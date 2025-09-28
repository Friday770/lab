<template>
  <div>
    <leave-card />
    <el-form :inline="true" class="demo-form-inline">
      <el-form-item label="姓名" class="form-item">
        <el-select v-model="selectedStudent" placeholder="姓名" class="search-input-width" clearable filterable>
          <el-option-group
            v-for="group in studentLists"
            :key="group.teacher.id"
            :label="group.teacher.username + group.teacher.name"
          >
            <el-option
              v-for="item in group.student"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            >
              <span style="float: left">{{ item.name }}</span>
              <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh }}</span>
            </el-option>
          </el-option-group>
        </el-select>
      </el-form-item>
      <el-form-item label="时间" class="form-item">
        <el-date-picker
          v-model="getLeaveTimeCondition"
          value-format="yyyy-MM-dd HH:mm:ss"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :picker-options="pickerOptions"
          class="search-datepicker-width"
        />
      </el-form-item>
      <el-form-item label="类型" class="form-item">
        <el-select v-model="selectedLeaveType" placeholder="请假类型" class="search-input-width" clearable>
          <el-option v-for="(leave) in leaveTypes" :key="leave.id" :label="leaveTypeMap[leave.leaveType]" :value="leave.id">
            {{ leaveTypeMap[leave.leaveType] }}
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="小组" class="form-item">
        <el-select v-model="selectedTeacher" clearable placeholder="请选择" class="search-input-width">
          <el-option
            v-for="item in teacherLists"
            :key="item.id"
            :label="item.username + item.name"
            :value="item.id"
          >
            <span style="float: left">{{ item.username + item.name }}</span>
            <span style="float: right; color: #8492a6; font-size: 13px">组</span>
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item style="margin-left: 1%;margin-top: 2%">
        <el-button class="filter-item" type="primary" icon="el-icon-search" @click="getLeaveSubmitAndPage">
          查询
        </el-button>
      </el-form-item>
    </el-form>
    <el-tabs v-model="activeName" @tab-click="handleTabClick">
      <el-tab-pane name="first" label="待审批">
        <el-card v-loading="loading" class="card-radius">
          <el-table :data="pendingArr">
            <el-table-column align="center" prop="name" label="学生姓名" />
            <el-table-column align="center" prop="startDate" label="开始时间" />
            <el-table-column align="center" prop="endDate" label="结束时间" />
            <el-table-column align="center" prop="reason" label="请假理由">
              <template slot-scope="scope">
                <div class="scrollable-text">{{ scope.row.reason }}</div>
              </template>
            </el-table-column>
            <el-table-column align="center" prop="leaveType" label="请假类型">
              <template slot-scope="scope">
                <el-tag :type="transferLeaveType(scope.row.leaveType).type">{{ transferLeaveType(scope.row.leaveType).status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column align="center" label="审核" min-width="90" class-name="el-table-column--actions">
              <template slot-scope="scope">
                <el-button
                  v-if="scope.row.status === 'PENDING' || scope.row.status === 'REPENDING'"
                  size="small"
                  type="success"
                  @click="handleApprove(scope.row)"
                >同意</el-button>
                <el-button
                  v-if="scope.row.status === 'PENDING' || scope.row.status === 'REPENDING'"
                  size="small"
                  type="danger"
                  @click="handleOverrule(scope.row)"
                >退回</el-button>
                <el-button
                  v-if="scope.row.status === 'PENDING' || scope.row.status === 'REPENDING'"
                  size="small"
                  type="danger"
                  @click="handleReject(scope.row)"
                >拒绝</el-button>
              </template>
            </el-table-column>
          </el-table>
          <!-- 分页组件 -->
          <div class="block">
            <MyPagination ref="childPaginationPending" :top-total-count="pendingTotalCount" :top-current-page="currentPage" :top-page-size="pageSize" @selectByPage="getLeaveSubmitAndPage" />
          </div>
        </el-card>
      </el-tab-pane>
      <el-tab-pane name="second" label="已审批">
        <el-card v-loading="loading" class="card-radius">
          <el-table :data="handleArr">
            <el-table-column align="center" prop="name" label="学生姓名" />
            <el-table-column align="center" prop="startDate" label="开始时间" />
            <el-table-column align="center" prop="endDate" label="结束时间" />
            <el-table-column align="center" prop="reason" label="请假理由">
              <template slot-scope="scope">
                <div class="scrollable-text">{{ scope.row.reason }}</div>
              </template>
            </el-table-column>
            <el-table-column align="center" prop="leaveType" label="请假类型" width="120">
              <template slot-scope="scope">
                <el-tag :type="transferLeaveType(scope.row.leaveType).type">{{ transferLeaveType(scope.row.leaveType).status }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column align="center" label="审核状态" min-width="180">
              <template slot-scope="scope">
                <el-button
                  v-if="scope.row.status === 'AGREE'"
                  size="small"
                  type="success"
                  disabled
                >已同意</el-button>
                <el-button
                  v-if="scope.row.status === 'REJECT'"
                  size="small"
                  type="danger"
                  disabled
                >已拒绝</el-button>
                <el-button
                  v-if="scope.row.status === 'OVERRULE'"
                  size="small"
                  type="warning"
                  disabled
                >已退回</el-button>
                <el-button
                  v-if="scope.row.status === 'AGREE' || scope.row.status === 'REJECT' || scope.row.status === 'OVERRULE'"
                  size="small"
                  type="success"
                  @click="handleWithdraw(scope.row)"
                >撤回</el-button>
              </template>
            </el-table-column>
          </el-table>
          <div class="block">
            <MyPagination ref="childPaginationHandle" :top-total-count="handleTotalCount" :top-page-size="pageSize" :top-current-page="currentPage" @selectByPage="getLeaveSubmitAndPage" />
          </div>
        </el-card>
      </el-tab-pane>
    </el-tabs>
    <!-- 退回理由弹窗 -->
    <div>
      <el-dialog
        :visible.sync="dialogVisible"
        :width="DialogWidth">
        <el-input v-model="amendments" type="textarea" placeholder="请输入审批意见，可为空" rows="4" />
        <span slot="footer" class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitHandle">确认</el-button>
        </span>
      </el-dialog>
    </div>
  </div>
</template>

<script>
import {
  handleLeave,
  sendLeaveHandleMail,
  getLeaveByConditionAndPage, fetchLeaveTypes, withdrawLeave
} from '@/api/attendance'
import { getTeacherList } from '@/api/user'
import LeaveCard from '@/views/attendance/components/LeaveCard'
import { preSemester, thisSemester } from '@/api/semester'
import MyPagination from '@/views/public/MyPagination'
import { width } from '@tailwindcss/postcss7-compat/lib/plugins'
export default {
  name: 'LeaveDate',
  components: {
    MyPagination,
    LeaveCard
  },
  data() {
    var _this = this
    return {
      activeName: 'first',
      selectedStudent: '',
      vmUserList: [],
      studentLists: [],
      teacherLists: [],
      userList: [],
      getLeaveTimeCondition: [],
      thisSemester: [],
      preSemester: [],
      pendingTotalCount: 0,
      handleTotalCount: 0,
      currentPage: 1,
      pageSize: 10,
      leaveArr: [],
      pendingArr: [],
      handleArr: [],
      originCondition: {},
      selectedLeaveType: '',
      leaveTypes: [],
      leaveTypeMap: {
        personal: '事假',
        sick: '病假',
        'business trip': '出差'
      },
      selectedTeacher: '',
      fullscreenLoading: {},
      loading: false,
      dialogVisible: false,
      amendments: '',
      hangleForm: {
        id: '',
        uid: '',
        leaveType: '',
        amendments: '',
        startDate: '',
        endDate: '',
        status: ''
      },
      DialogWidth: '30%',
      pickerOptions: {
        shortcuts: [{
          text: '本年度',
          onClick(picker) {
            const curTime = new Date()
            var nowYear = curTime.getYear()
            nowYear += (nowYear < 2000) ? 1900 : 0
            const start = new Date(nowYear, 0, 1)
            const end = new Date(nowYear, 11, 31)
            picker.$emit('pick', [start, end])
          }
        }, {
          text: '本学期',
          onClick(picker) {
            const start = new Date(_this.thisSemester[0])
            const end = new Date(_this.thisSemester[1])
            picker.$emit('pick', [start, end])
          }
        }, {
          text: '上学期',
          onClick(picker) {
            const start = new Date(_this.preSemester[0])
            const end = new Date(_this.preSemester[1])
            picker.$emit('pick', [start, end])
          }
        }]
      }
    }
  },
  mounted() {
    this.init()
  },
  methods: {
    width() {
      return width
    },
    transferLeaveType(status) {
      switch (status) {
        case 'personal':
          return { status: '事假', type: 'info' }
        case 'sick':
          return { status: '病假', type: 'info' }
        case 'business trip':
          return { status: '出差', type: 'primary' }
        default:
          return { status: '未知状态', type: 'danger' }
      }
    },
    async init() {
      await this.getUserLists()
      await this.getThisSemester()
      await this.getPreSemester()
      await this.getLeaveTypes()
      this.checkMobile()
    },
    checkMobile() {
      this.windowWidth = window.innerWidth
      const mediaQuery = window.matchMedia('(max-width: 700px)')
      this.isMobile = mediaQuery.matches// 判断是否匹配条件
      if (this.windowWidth > 800) {
        this.DialogWidth = '30%'
      } else this.DialogWidth = '100%'
    },
    async handleTabClick(tab) {
      this.loading = true
      setTimeout(() => {
        if (tab.paneName === 'second') {
          this.originHandleQuery()
        } else {
          this.originPendingQuery()
        }
        this.loading = false
      }, 500)
    },
    async getUserLists() {
      // console.log('getUserLists')
      getTeacherList().then((res) => {
        // console.log('getTeacherLists')
        this.teacherLists = res.data ? res.data : []
        for (let i = 0; i < this.teacherLists.length; i++) {
          this.selectedTeacher = localStorage.getItem('selectedRole') == 2 ? this.$store.getters.id : this.teacherLists[0].id
          this.studentLists.push({ teacher: this.teacherLists[i], student: [] })
        }
        this.getStudentLists()
        this.originPendingQuery()
      }).catch(() => {
      })
    },
    getStudentLists() {
      this.$store.dispatch('users/getAllUsersNoPages').then((res) => {
        this.vmUserList = res
        for (let i = 0; i < this.vmUserList.length; i++) {
          if (this.vmUserList[i].roleszh.includes('博士研究生') || this.vmUserList[i].roleszh.includes('硕士研究生')) {
            for (let j = 0; j < this.teacherLists.length; j++) {
              if (this.vmUserList[i].supervisor === this.studentLists[j].teacher.id) {
                this.studentLists[j].student.push(this.vmUserList[i])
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
          return item.roleszh.includes('博士研究生') || item.roleszh.includes('硕士研究生')
        })
        this.vmUserList = newArr
      }).catch(() => {
      })
    },
    getThisSemester() {
      thisSemester().then((res) => {
        this.$set(this.thisSemester, 0, res.data.start)
        this.$set(this.thisSemester, 1, res.data.end)
      })
    },
    getPreSemester() {
      preSemester().then((res) => {
        this.preSemester[0] = res.data.start
        this.preSemester[1] = res.data.end
      })
    },
    // 初始条件查询，先查未审核的，已审核的在这个方法里未查询
    originPendingQuery() {
      const currentPage = this.currentPage
      const pageSize = this.pageSize
      this.originCondition.supervisor = this.selectedTeacher
      this.originCondition.isHandle = false
      getLeaveByConditionAndPage(currentPage, pageSize, this.originCondition).then((res) => {
        this.pendingArr = res.data.rows
        this.pendingTotalCount = res.data.totalCount
      })
    },
    originHandleQuery() {
      const currentPage = this.currentPage
      const pageSize = this.pageSize
      this.originCondition.supervisor = this.selectedTeacher
      this.originCondition.isHandle = true
      getLeaveByConditionAndPage(currentPage, pageSize, this.originCondition).then((res) => {
        this.handleArr = res.data.rows
        this.handleTotalCount = res.data.totalCount
      })
    },
    getLeaveSubmitAndPage() {
      this.fullscreenLoading = this.$loading({
        lock: true,
        text: 'Loading',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)'
      })
      setTimeout(() => {
        this.fullscreenLoading.close()
        const leaveData = {}
        const currentPage = this.$refs.childPaginationPending.currentPage
        const pageSize = this.$refs.childPaginationPending.pageSize
        leaveData.uid = this.selectedStudent
        leaveData.supervisor = this.selectedTeacher
        if (this.getLeaveTimeCondition[0] != null && this.getLeaveTimeCondition[1] != null) {
          leaveData.startDate = this.getLeaveTimeCondition[0].toString()
          leaveData.endDate = this.getLeaveTimeCondition[1].toString()
        }
        leaveData.leaveType = this.selectedLeaveType
        leaveData.supervisor = this.selectedTeacher
        if (this.activeName === 'first') {
          leaveData.isHandle = false
          getLeaveByConditionAndPage(currentPage, pageSize, leaveData).then((res) => {
            this.pendingArr = res.data.rows
            this.pendingTotalCount = res.data.totalCount
          })
        } else {
          leaveData.isHandle = true
          getLeaveByConditionAndPage(currentPage, pageSize, leaveData).then((res) => {
            this.handleArr = res.data.rows
            this.handleTotalCount = res.data.totalCount
          })
        }
      }, 500)
    },
    async getLeaveTypes() {
      await fetchLeaveTypes().then((res) => {
        this.leaveTypes = res.data
      })
    },
    async submitHandle() {
      this.hangleForm.amendments = this.amendments
      this.fullscreenLoading = this.$loading({
        lock: true,
        text: 'Loading',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)'
      })
      await handleLeave(this.hangleForm).then((res) => {
        if (res.data) {
          sendLeaveHandleMail(this.hangleForm)
        } else {
          this.$message.error(res.message || '操作失败')
        }
      })
      setTimeout(() => {
        this.pendingArr = ''
        this.handleArr = ''
        this.amendments = ''
        this.fullscreenLoading.close()
        this.originPendingQuery()
      }, 500)
      this.dialogVisible = false
    },
    async handleApprove(row) {
      this.dialogVisible = true
      this.hangleForm.leaveType = row.leaveType
      this.hangleForm.startDate = row.startDate
      this.hangleForm.endDate = row.endDate
      this.hangleForm.uid = row.uid
      this.hangleForm.id = row.id
      this.hangleForm.status = 'AGREE'
      this.hangleForm.passId = this.$store.getters.id
    },
    async handleOverrule(row) {
      this.dialogVisible = true
      this.hangleForm.leaveType = row.leaveType
      this.hangleForm.startDate = row.startDate
      this.hangleForm.endDate = row.endDate
      this.hangleForm.uid = row.uid
      this.hangleForm.id = row.id
      this.hangleForm.status = 'OVERRULE'
      this.hangleForm.passId = this.$store.getters.id
    },
    async handleReject(row) {
      this.dialogVisible = true
      this.hangleForm.leaveType = row.leaveType
      this.hangleForm.startDate = row.startDate
      this.hangleForm.endDate = row.endDate
      this.hangleForm.uid = row.uid
      this.hangleForm.id = row.id
      this.hangleForm.status = 'REJECT'
      this.hangleForm.passId = this.$store.getters.id
    },
    async handleWithdraw(row) {
      this.fullscreenLoading = this.$loading({
        lock: true,
        text: 'Loading',
        spinner: 'el-icon-loading',
        background: 'rgba(0, 0, 0, 0.7)'
      })
      await withdrawLeave(row.id).then(() => {
        this.pendingArr = ''
        this.handleArr = ''
        this.originPendingQuery()
        this.originHandleQuery()
      }).finally(() => {
        setTimeout(() => {
          this.fullscreenLoading.close()
        }, 500)
      })
    }
  }
}

</script>
<style scoped>
.form-item {
  margin-right: 1%;
  margin-top: 2%;
}

.card-radius {
  border-radius: 10px;
  margin-left: 1%;
  margin-right: 1%;
}

.scrollable-text {
  height: 40px;
  overflow-y: auto;
  white-space: normal;
  word-wrap: break-word;
}

@media screen and (min-width: 1250px) {
  .search-input-width {
    width: 150px;
  }
  .search-datepicker-width {
    width: 300px;
  }
  .el-table-column--actions .el-button {
    padding: 8px 13px;
    font-size: 13px;
    margin: 2px;
  }
  .el-dialog {
    width: 50%;
  }
}

@media screen and (max-width: 1250px) and (min-width: 800px) {
  .search-input-width {
    width: 290px;
  }

  .search-datepicker-width {
    width: 390px;
  }

  .el-table-column--actions .el-button {
    padding: 6px 10px;
    font-size: 11px;
    margin: 1px;

  }
}
@media screen and (max-width: 950px) {
  .el-table-column--actions .el-button {
    width: 100%;
    padding: 4px 6px;
    font-size: 10px;
    margin: 2px;
  }
  .el-dialog {
    width: 100%;
  }
}
@media screen and (max-width: 800px) {
  .search-input-width {
    width: 300px;
  }
  .search-datepicker-width {
    width: 300px;
  }
  .el-dialog {
    width: 100%;
  }
}
</style>
