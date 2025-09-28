<template>
  <div class="leave-tab">

    <!-- 流程弹窗 -->
    <el-dialog
      title="请假流程"
      :visible.sync="processDialogVisible"
      :close-on-click-modal="false"
      :width="processDialogWidth"
      :before-close="handelCloseProcessDialog"
    >
      <div v-if="processList.length === 0">流程数据加载失败或为空</div>

      <el-timeline>
        <el-timeline-item
          v-for="process in processList"
          :key="process.id"
        >
          <el-descriptions v-if="process.handleType === 'Request'" :column="1" size="mini" border>
            <el-descriptions-item :label-style="descriptionLabelStyle">
              <template slot="label">
                <i class="el-icon-user" />
                申请人
              </template>
              {{ userMap[process.uid].name }}
            </el-descriptions-item>
            <el-descriptions-item :label-style="descriptionLabelStyle">
              <template slot="label">
                <i class="el-icon-time" />
                请假时间
              </template>
              {{ process.startDate }} 至 {{ process.endDate }}
            </el-descriptions-item>
            <el-descriptions-item :label-style="descriptionLabelStyle">
              <template slot="label">
                <i class="el-icon-aim" />
                请假类型
              </template>
              <el-tag :type="transferLeaveType(process.leaveType).type">{{ transferLeaveType(process.leaveType).status }}</el-tag>
            </el-descriptions-item>
            <el-descriptions-item :label-style="descriptionLabelStyle">
              <template slot="label">
                <i class="el-icon-tickets" />
                请假理由
              </template>
              {{ process.note }}
            </el-descriptions-item>
            <el-descriptions-item :label-style="descriptionLabelStyle">
              <template slot="label">
                <i class="el-icon-circle-check" />
                状态
              </template>
              <el-tag :type="getStepTitle(process.status).type">{{ getStepTitle(process.status).status }}</el-tag>
            </el-descriptions-item>
          </el-descriptions>
          <el-descriptions v-else-if="process.handleType === 'Response'" class="margin-top" :column="1" size="mini" border>
            <el-descriptions-item :label-style="descriptionLabelStyle">
              <template slot="label">
                <i class="el-icon-user" />
                审批人
              </template>
              {{ userMap[process.passId].name }}
            </el-descriptions-item>
            <el-descriptions-item :label-style="descriptionLabelStyle">
              <template slot="label">
                <i class="el-icon-aim" />
                审批备注
              </template>
              {{ process.note }}
            </el-descriptions-item>
            <el-descriptions-item :label-style="descriptionLabelStyle">
              <template slot="label">
                <i class="el-icon-circle-check" />
                状态
              </template>
              <el-tag :type="getStepTitle(process.status).type">{{ getStepTitle(process.status).status }}</el-tag>
            </el-descriptions-item>
          </el-descriptions>
        </el-timeline-item>
      </el-timeline>
    </el-dialog>

    <el-tabs v-model="activeName" @tab-click="handleTabClick">
      <el-tab-pane name="first">
        <span slot="label">请假申请</span>
        <div v-if="!isMobile">
          <el-card class="leave-apply-card">
            <div slot="header">
              <span>请假申请</span>
            </div>
            <el-form ref="leaveForm" :model="leaveForm" label-position="right" label-width="100px">

              <el-row class="row-style" :gutter="0">
                <el-col :span="12">
                  <el-form-item label="学生姓名" :prop="selectedRole != 1 ? 'name' : 'uid'" :rules="selectedRole != 1 ? [{ required: true, message: '请输入学生姓名', trigger: 'blur' }]: [{ required: true, message: '请选择学生', trigger: 'change' }]">
                    <el-input
                      v-if="selectedRole != 1"
                      v-model="leaveForm.name"
                      class="leave-apply-form-input-width"
                      placeholder="学生姓名"
                      :disabled="true"
                    />
                    <el-select v-else v-model="leaveForm.uid" class="leave-apply-form-input-width" placeholder="学生姓名" clearable filterable>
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
                          <span>{{ item.name }}</span>
                        </el-option>
                      </el-option-group>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="请假类型" prop="leaveType" :rules="[{ required: true, message: '请选择请假类型', trigger: 'change' }]">
                    <el-select v-model="leaveForm.leaveType" class="leave-apply-form-input-width" placeholder="请假类型">
                      <el-option v-for="(leave) in leaveTypes" :key="leave.id" :label="leaveTypeMap[leave.leaveType]" :value="leave.id">
                        {{ leaveTypeMap[leave.leaveType] }}
                      </el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
              </el-row>

              <el-row class="row-style" :gutter="0">
                <el-col :span="12">
                  <el-form-item label="开始日期" prop="startDate" :rules="[{ required: true, message: '请选择开始日期', trigger: 'change' }, { validator: validateStartDate, trigger: 'change' }]">
                    <el-date-picker v-model="leaveForm.startDate" value-format="yyyy-MM-dd HH:mm:ss" class="leave-apply-form-input-width" type="datetime" placeholder="开始日期" />
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="结束日期" prop="endDate" :rules="[{ required: true, message: '请选择结束日期', trigger: 'change' }, { validator: (rule, value, callback) => validateEndDate(rule, value, callback, leaveForm) , trigger: 'change' }]">
                    <el-date-picker v-model="leaveForm.endDate" value-format="yyyy-MM-dd HH:mm:ss" class="leave-apply-form-input-width" type="datetime" placeholder="结束日期" />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item label="请假原因" prop="reason" :rules="[{ required: true, message: '请输入请假原因', trigger: 'blur' }]">
                <el-input v-model="leaveForm.reason" class="leave-apply-form-input-width" type="textarea" placeholder="请假原因" />
              </el-form-item>
              <!-- 邮件信息 -->
              <el-divider><i class="el-icon-message" />邮件提醒
                <el-switch
                  v-model="mailSend"
                  active-color="#13ce66"
                  inactive-color="#ff4949"
                />
              </el-divider>
              <el-collapse-transition>
                <div v-if="mailSend === true">
                  <div>
                    <span>如果您激活了该功能，请至少选择一位老师：</span>
                    <el-checkbox-group
                      v-model="mailSendTo"
                    >
                      <el-checkbox v-for="(item, index) in teacherLists ? teacherLists : []" :key="index" :label="item" :value="item">
                        {{ item.username + item.name }}
                      </el-checkbox>
                    </el-checkbox-group>
                  </div>
                </div>
              </el-collapse-transition>

              <!-- 邮件信息结束 -->
              <el-row :gutter="50">
                <el-col :span="12" style="text-align: right">
                  <el-button type="primary" @click="submitForm">提交</el-button>
                </el-col>
                <el-col :span="12" style="text-align: left">
                  <el-button @click="resetForm">重置</el-button>
                </el-col>
              </el-row>
            </el-form>
          </el-card>
        </div>
        <div v-if="isMobile">
          <div class="leave-apply-card">
            <el-form ref="leaveForm" :model="leaveForm" label-position="right" label-width="100px">
              <el-form-item label="学生姓名" :prop="selectedRole != 1 ? 'name' : 'uid'" :rules="selectedRole != 1 ? [{ required: true, message: '请输入学生姓名', trigger: 'blur' }]: [{ required: true, message: '请选择学生', trigger: 'change' }]">
                <el-input
                  v-if="selectedRole != 1"
                  v-model="leaveForm.name"
                  class="leave-apply-form-input-width"
                  placeholder="学生姓名"
                  :disabled="true"
                />
                <el-select v-else v-model="leaveForm.uid" class="leave-apply-form-input-width" placeholder="学生姓名" clearable>
                  <!-- <el-option v-for="item in this.$store.state.users.selectUsersInfo.rows?this.$store.state.users.selectUsersInfo.rows.filter(items => items.roleszh ==='博士研究生' || items.roleszh ==='硕士研究生'):[]" :key="item.id" :label="item.name" :value="item.id" /> -->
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
                      <span>{{ item.name }}</span>
                      <span>{{ item.roleszh }}</span>
                    </el-option>
                  </el-option-group>
                </el-select>
              </el-form-item>
              <el-form-item label="请假类型" prop="leaveType" :rules="[{ required: true, message: '请选择请假类型', trigger: 'change' }]">
                <el-select v-model="leaveForm.leaveType" class="leave-apply-form-input-width" placeholder="请假类型">
                  <el-option v-for="(leave) in leaveTypes" :key="leave.id" :label="leaveTypeMap[leave.leaveType]" :value="leave.id">
                    {{ leaveTypeMap[leave.leaveType] }}
                  </el-option>
                </el-select>
              </el-form-item>
              <el-form-item label="开始日期" prop="startDate" :rules="[{ required: true, message: '请选择开始日期', trigger: 'change' }, { validator: validateStartDate, trigger: 'change' }]">
                <el-date-picker v-model="leaveForm.startDate" value-format="yyyy-MM-dd HH:mm:ss" class="leave-apply-form-input-width" type="datetime" placeholder="开始日期" />
              </el-form-item>
              <el-form-item label="结束日期" prop="endDate" :rules="[{ required: true, message: '请选择结束日期', trigger: 'change' }, { validator: (rule, value, callback) => validateEndDate(rule, value, callback, leaveForm) , trigger: 'change' }]">
                <el-date-picker v-model="leaveForm.endDate" value-format="yyyy-MM-dd HH:mm:ss" class="leave-apply-form-input-width" type="datetime" placeholder="结束日期" />
              </el-form-item>
              <el-form-item label="请假原因" prop="reason" :rules="[{ required: true, message: '请输入请假原因', trigger: 'blur' }]">
                <el-input v-model="leaveForm.reason" class="leave-apply-form-input-width" type="textarea" placeholder="请假原因" />
              </el-form-item>
              <!-- 邮件信息 -->
              <el-divider><i class="el-icon-message" />邮件提醒
                <el-switch
                  v-model="mailSend"
                  active-color="#13ce66"
                  inactive-color="#ff4949"
                />
              </el-divider>
              <el-collapse-transition>
                <div v-if="mailSend === true">
                  <div>
                    <span>如果您激活了该功能，请至少选择一位老师：</span>
                    <el-checkbox-group
                      v-model="mailSendTo"
                    >
                      <el-checkbox v-for="(item, index) in teacherLists ? teacherLists : []" :key="index" :label="item" :value="item">
                        {{ item.username + item.name }}
                      </el-checkbox>
                    </el-checkbox-group>
                  </div>
                </div>
              </el-collapse-transition>

              <!-- 邮件信息结束 -->
              <el-row :gutter="50">
                <el-col :span="12" style="text-align: right">
                  <el-button type="primary" @click="submitForm">提交</el-button>
                </el-col>
                <el-col :span="12" style="text-align: left">
                  <el-button @click="resetForm">重置</el-button>
                </el-col>
              </el-row>
            </el-form>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane name="second">
        <span slot="label">申请列表</span>
        <el-card>
          <div v-if="!loading" slot="header">
            <el-form :inline="true" class="search-form">
              <el-form-item label="姓名" class="search-item">
                <el-select v-if="selectedRole != 1" v-model="selectedStudent" placeholder="请选择姓名" filterable clearable class="search-input-width" disabled>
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
                <el-select v-if="selectedRole == 1" v-model="selectedStudent" placeholder="请选择姓名" filterable clearable class="search-input-width">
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
              <el-form-item label="时间" class="search-item">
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
              <el-form-item label="类型" class="search-item">
                <el-select v-model="selectedLeaveType" placeholder="请假类型" class="search-input-width" clearable>
                  <el-option v-for="(leave) in leaveTypes" :key="leave.id" :label="leaveTypeMap[leave.leaveType]" :value="leave.id">
                    {{ leaveTypeMap[leave.leaveType] }}
                  </el-option>
                </el-select>
              </el-form-item>

              <el-form-item label="小组" class="search-item">
                <el-select v-if="selectedRole != 1" v-model="selectedTeacher" clearable placeholder="请选择" class="search-input-width" disabled>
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

                <el-select v-if="selectedRole == 1" v-model="selectedTeacher" clearable placeholder="请选择" class="search-input-width">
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
                <el-button type="primary" icon="el-icon-search" @click="getLeaveSubmitAndPage">
                  查询
                </el-button>
                <el-button type="success" icon="el-icon-top-right" @click="exportToExcel">导出</el-button>
              </el-form-item>
            </el-form>
          </div>
          <div
            v-loading="loading"
            element-loading-text="拼命加载中"
            element-loading-spinner="el-icon-loading"
            element-loading-background="rgba(255, 255, 255, 0.6)"
          >
            <!-- <h1>请假申请列表</h1> -->
            <el-table v-if="!loading" :data="leaveApplications">

              <el-table-column align="center" prop="name" label="姓名" width="90" />
              <el-table-column align="center" prop="startDate" label="开始时间" min-width="180" />
              <el-table-column align="center" prop="endDate" label="结束时间" min-width="180" />
              <el-table-column align="center" label="审核状态" min-width="180">
                <template slot-scope="scope">
                  <div :class="['status-badge', scope.row.status.toLowerCase()]">
                    <span v-if="scope.row.status === 'AGREE'">请假申请已通过</span>
                    <span v-else-if="scope.row.status === 'OVERRULE'">{{ scope.row.amendments }}</span>
                    <span v-else-if="scope.row.status === 'REPENDING'">重新提交</span>
                    <span v-else-if="scope.row.status === 'REJECT'">请假申请被拒绝</span>
                    <span v-else>待审核</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column align="center" label="操作" width="360">
                <template slot-scope="scope">
                  <el-button v-if="scope.row.status === 'PENDING' || scope.row.status === 'OVERRULE' || scope.row.status === 'REPENDING'" size="small" type="primary" @click="handleEdit(scope.row)">修改</el-button>
                  <el-button v-if="scope.row.status === 'PENDING' || scope.row.status === 'OVERRULE' || scope.row.status === 'REPENDING'" size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
                  <el-button v-else-if="scope.row.status === 'AGREE'" size="small" type="success" disabled>已通过</el-button>
                  <el-button v-else-if="scope.row.status === 'REJECT'" size="small" type="danger" disabled>已拒绝</el-button>
                  <!-- 查看流程按钮 -->
                  <el-button size="small" type="info" @click="viewLeaveProcess(scope.row)">查看流程</el-button>
                </template>
              </el-table-column>
            </el-table>

            <!-- 分页组件 -->
            <div v-if="!loading" class="block">
              <MyPagination ref="childPagination" :top-total-count="totalCount" :top-current-page="currentPage" @selectByPage="getLeaveSubmitAndPage" />
            </div>
          </div>
        </el-card>
        <!-- </div> -->
        <!-- 编辑表单弹窗 -->
        <el-dialog title="编辑请假信息" :visible.sync="editDialogVisible" width="50%">
          <el-form ref="editForm" :model="editForm" label-width="120px">
            <el-form-item label="请假类型" prop="leaveType" :rules="[{ required: true, message: '请选择请假类型', trigger: 'change' }]">
              <el-select v-model="editForm.leaveType" placeholder="请选择请假类型">
                <el-option label="事假" value="personal" />
                <el-option label="病假" value="sick" />
                <el-option label="出差" value="business trip" />
              </el-select>
            </el-form-item>
            <el-form-item label="开始时间" prop="startDate" :rules="[{ required: true, message: '请选择结束日期', trigger: 'change' }, { validator: validateStartDate, trigger: 'change' }]">
              <el-date-picker v-model="editForm.startDate" value-format="yyyy-MM-dd HH:mm:ss" type="datetime" placeholder="开始日期" />
            </el-form-item>
            <el-form-item label="结束时间" prop="endDate" :rules="[{ required: true, message: '请选择结束日期', trigger: 'change' }, { validator: (rule, value, callback) => validateEndDate(rule, value, callback, editForm) , trigger: 'change' }]">
              <el-date-picker v-model="editForm.endDate" value-format="yyyy-MM-dd HH:mm:ss" type="datetime" placeholder="结束日期" />
            </el-form-item>
            <el-form-item label="请假原因" prop="reason" :rules="[{ required: true, message: '请输入请假原因', trigger: 'blur' }]">
              <el-input v-model="editForm.reason" type="textarea" placeholder="请假原因" rows="4" />
            </el-form-item>
            <el-form-item>
              <el-button @click="editDialogVisible = false">取消</el-button>
              <el-button type="primary" @click="submitEdit">确认</el-button>
            </el-form-item>
          </el-form>
        </el-dialog>

      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import {
  applicationOfLeave,
  deleteLeave,
  fetchLeaveTypes,
  getLeaveByConditionAndPage,
  leaveProcess,
  sendLeaveSubmitMail,
  updateLeave
} from '@/api/attendance'
import MyPagination from '@/views/public/MyPagination'
import { getTeacherList } from '@/api/user'
import moment from 'moment'
import * as XLSX from 'xlsx'
import activities from '@/store/modules/activities'
import { thisSemester, preSemester } from '@/api/semester'
export default {
  name: 'LeaveDate',
  components: { MyPagination },
  data() {
    var _this = this
    return {
      processDialogVisible: false,
      processDialogWidth: '50%',
      descriptionLabelStyle: {
        'width': '90px',
        'word-break': 'break-all'
      },
      selectedRole: localStorage.getItem('selectedRole'),
      getLeaveTimeCondition: [],
      selectedStudent: '',
      show3: false,
      // 邮件信息
      mailSend: false,
      mailSendTo: [],
      // 邮件信息
      activeName: 'first',
      leaveTypeMap: {
        personal: '事假',
        sick: '病假',
        'business trip': '出差'
      },
      leaveForm: {
        name: '',
        uid: '',
        role: '',
        leaveType: '',
        startDate: '',
        endDate: '',
        reason: '',
        status: 'PENDING',
        amendments: ''
      },
      disableName: this.$store.state.user.name,
      leaveTypes: [],
      vmUserList: [],
      studentLists: [],
      teacherLists: [],
      selectedTeacher: '',
      selectedLeaveType: '',
      userList: [],
      leaveApplications: [],
      allLeaveApplications: [], // 用来存储汇总的所有数据
      totalCount: 0,
      currentPage: 1,
      pageSize: 10,
      editDialogVisible: false,
      editForm: {
        id: this.$store.state.user.id,
        role: this.$store.state.user.roleId[0],
        leaveType: '',
        startDate: '',
        endDate: '',
        status: '',
        reason: '',
        amendments: ''
      },
      loading: false,
      fullscreenLoading: {},
      currentEditRow: null,
      // 流程
      // isLoading: false, // 加载状态标志
      dialogVisible: false, // 控制弹窗的显示与隐藏
      processList: [], // 存储流程数据
      currentStep: 0, // 当前步骤
      userMap: {}, // 本地缓存用户信息
      windowWidth: window.innerWidth,
      testWidth: 180,
      isMobile: false,
      thisSemester: [],
      preSemester: [],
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
  computed: {
    activities() {
      return activities
    }
  },
  created() {
  // 初始化用户数据到本地缓存
    this.userMap = this.$store.getters.uidToUser
  },
  mounted() {
    this.init()
  },
  beforeDestroy() {
    // 清除事件监听
    window.removeEventListener('resize', this.checkMobile)
  },
  methods: {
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
    handelCloseProcessDialog() {
      this.processDialogVisible = false
    },
    checkMobile() {
      this.windowWidth = window.innerWidth
      const mediaQuery = window.matchMedia('(max-width: 700px)')
      this.isMobile = mediaQuery.matches// 判断是否匹配条件
      if (this.windowWidth > 700) {
        this.processDialogWidth = '50%'
      } else this.processDialogWidth = '100%'
    },
    exportToExcel() {
      // 提取需要的字段
      const filteredData = this.leaveApplications.map(application => ({
        name: application.name,
        leaveType: application.leaveType.toString(),
        startDate: application.startDate.toString(),
        endDate: application.endDate,
        reason: application.reason
      }))
      // 将筛选后的数据转为 Excel 表格
      const ws = XLSX.utils.json_to_sheet(filteredData)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, 'Leave Applications')

      // 导出 Excel 文件
      const fileName = `请假记录${new Date().toLocaleDateString()}.xlsx`
      XLSX.writeFile(wb, fileName)
    },
    handleTabClick(tab) {
      if (tab.name === 'second') {
        this.showTabContent = !this.showTabContent
        setTimeout(() => {
          this.selectedLeaveType = ''
          this.getLeaveSubmitAndPage()
        }, 500)
      }
    },

    getUserLists() {
      getTeacherList().then((res) => {
        this.teacherLists = res.data ? res.data : []
        for (let i = 0; i < this.teacherLists.length; i++) {
          this.studentLists.push({ teacher: this.teacherLists[i], student: [] })
        }
        this.getStudentLists()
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
    async init() {
      await this.confirmSelectStudentAndSupervisor()
      await this.getUserLists()
      await this.getLeaveTypes()
      await this.getThisSemester()
      await this.getPreSemester()
      this.checkMobile()
      window.addEventListener('resize', this.checkMobile)
    },
    async confirmSelectStudentAndSupervisor() {
      if (localStorage.getItem('selectedRole') != 1) {
        this.selectedStudent = this.$store.getters.id
        if (this.$store.getters.supervisor != '' && this.$store.getters.supervisor != undefined && this.$store.getters.supervisor != null) {
          this.selectedTeacher = this.$store.getters.supervisor
        }
        this.leaveForm.name = this.$store.state.user.name
        this.leaveForm.uid = this.$store.state.user.id
        this.leaveForm.role = localStorage.getItem('selectedRole')
        this.leaveForm.status = 'PENDING'
      } else {
        this.leaveForm.role = localStorage.getItem('selectedRole')
        this.leaveForm.status = 'PENDING'
      }
    },

    async getLeaveTypes() {
      await fetchLeaveTypes().then((res) => {
        this.leaveTypes = res.data
      })
    },

    isValidStartDate(value) {
      const now = new Date()
      now.setHours(0, 0, 0, 0)
      return value && new Date(value) >= now
    },

    isValidEndDate(startDate, endDate) {
      // 检查结束日期是否大于等于开始日期且不相同
      return startDate && endDate && new Date(endDate) > new Date(startDate)
    },

    validateStartDate(rule, value, callback) {
      if (localStorage.getItem('selectedRole') == 1) { callback() }
      if (!this.isValidStartDate(value)) {
        callback(new Error('开始日期不能早于今天'))
      } else {
        callback()
      }
    },

    validateEndDate(rule, value, callback, form) {
      if (!this.isValidEndDate(form.startDate, value)) {
        if (form.startDate === value) {
          callback(new Error('结束日期不能与开始日期相同'))
        } else if (form.startDate === '' || form.startDate === undefined || form.startDate === null) {
          callback(new Error('您尚未选择开始时间'))
        } else {
          callback(new Error('结束日期不能早于开始日期'))
        }
      } else {
        callback()
      }
    },

    async submitForm() {
      this.$refs.leaveForm.validate(async(valid) => {
        if (valid) {
          const leaveData = {
            name: this.leaveForm.name,
            uid: this.leaveForm.uid,
            role: this.$store.state.user.roleId[0],
            leaveType: this.leaveForm.leaveType,
            startDate: this.leaveForm.startDate.toString(),
            endDate: this.leaveForm.endDate.toString(),
            reason: this.leaveForm.reason,
            status: this.leaveForm.status
          }
          try {
            await applicationOfLeave(leaveData).then(() => {
              this.fullscreenLoading = this.$loading({
                lock: true,
                text: 'Loading',
                spinner: 'el-icon-loading',
                background: 'rgba(0, 0, 0, 0.7)'
              })
            })
            setTimeout(() => {
              this.fullscreenLoading.close()
              this.getLeaveTimeCondition = []
              this.activeName = 'second'
            }, 500)
            await this.getLeaveSubmitAndPage()
            this.resetForm()
            // 邮件信息开始
            // 发送邮件给老师
            const sendMailTo = {}
            if (this.mailSend === true) {
              const startDate = leaveData.startDate
              const endDate = leaveData.endDate
              const leaveType = this.leaveTypeMap[this.leaveTypes.find(leave => leave.id === leaveData.leaveType)?.leaveType]
              for (let i = 0; i < this.mailSendTo.length; i++) {
                sendMailTo.to = this.mailSendTo[i].email
                sendMailTo.toName = this.mailSendTo[i].name
                sendMailTo.subject = '新的请假申请提醒'
                sendMailTo.startTime = startDate
                sendMailTo.endTime = endDate
                sendMailTo.uploader = this.leaveForm.name
                sendMailTo.leaveType = leaveType
                sendMailTo.reason = leaveData.reason
                sendMailTo.content = `请假类型: ${leaveType}<br> 请假时间: ${startDate} 至 ${endDate}<br> 请假原因: ${leaveData.reason}<br>`
              }
              sendLeaveSubmitMail(sendMailTo).then(() => {})
            }
          } catch (error) {
            // this.$message.error('提交失败');
          }
        } else {
          this.$message.error('请正确填写表单')
        }
        setTimeout(() => {
          this.loading = false
        }, 500) // 假设加载过程是 2 秒
      })
    },
    resetForm() {
      const studentName = this.leaveForm.name;
      this.$refs.leaveForm.resetFields()
      this.leaveForm.name = studentName;
    },
    handleEdit(row) {
      // console.log('编辑的行数据:', row); // 检查 row 是否有 id
      this.editForm = {
        leaveType: row.leaveType,
        startDate: row.startDate, // 确保转换为 Date 对象
        endDate: row.endDate,
        reason: row.reason

      }
      this.currentEditRow = row // 赋值当前行数据
      // console.log('当前编辑行:', this.currentEditRow); // 确认 currentEditRow
      this.editDialogVisible = true
    },
    async submitEdit() {
      this.$refs.editForm.validate(async(valid) => {
        if (valid) {
          this.fullscreenLoading = this.$loading({
            lock: true,
            text: 'Loading',
            spinner: 'el-icon-loading',
            background: 'rgba(0, 0, 0, 0.7)'
          })
          if (!this.currentEditRow) {
            this.$message.error('无法找到当前编辑的行，请刷新页面后重试')
            return
          }

          const id = this.currentEditRow.id // 从 currentEditRow 获取 id
          try {
            const updatedData = {
              id: 1,
              name: this.editForm.name,
              leaveType: this.editForm.leaveType,
              uid: this.selectedStudent,
              role: this.$store.state.user.roleId[0],
              startDate: this.editForm.startDate.toString(),
              endDate: this.editForm.endDate.toString(),
              status: this.currentEditRow.status,
              reason: this.editForm.reason
            }
            setTimeout(() => {
              this.fullscreenLoading.close()
            }, 500)
            await updateLeave(id, updatedData) // 提交更新
            await this.getLeaveSubmitAndPage()
            this.editDialogVisible = false
          } catch (error) {
            console.error('修改失败:', error)
          }
        }
      })
    },
    async handleDelete(row) {
      try {
        await this.$confirm('确定要删除这条请假记录吗?', '删除确认', {
          confirmButtonText: '删除',
          cancelButtonText: '取消',
          type: 'warning'
        })

        await deleteLeave(row.id)
        this.getLeaveSubmitAndPage()
      } catch (error) {
        if (error === 'cancel') {
          this.$message.info('删除已取消')
        } else {
          this.$message.error('删除失败')
        }
      }
    },
    // 打开弹窗并获取流程数据
    async viewLeaveProcess(row) {
      this.processDialogVisible = true // 打开弹窗
      await this.fetchProcessData(row.id) // 调用接口获取数据
      // this.processList = []; // 清空现有流程数据
    },

    // 获取步骤标题
    getStepTitle(status) {
      switch (status) {
        case 'PENDING':
          return { status: '提交申请', type: 'info' }
        case 'AGREE':
          return { status: '审核通过', type: 'success' }
        case 'REJECT':
          return { status: '审核拒绝', type: 'danger' }
        case 'OVERRULE':
          return { status: '退回修改', type: 'warning' }
        case 'REPENDING':
          return { status: '重新提交', type: 'info' }
        case 'DELETE':
          return { status: '已经删除', type: 'danger' }
        case 'SKIPPING':
          return { status: '待审核', type: 'normal' }
        default:
          return { status: '未知状态', type: 'info' }
      }
    },

    transferLeaveType(status) {
      switch (status) {
        case 'personal':
          return { status: '事假', type: 'info' }
        case 'sick':
          return { status: '病假', type: 'info' }
        case 'business trip':
          return { status: '出差', type: 'success' }
        default:
          return { status: '未知状态', type: 'warning' }
      }
    },

    fetchProcessData(id) {
      leaveProcess({ id })
        .then((response) => {
          this.processList = response.data.sort(
            (a, b) => new Date(a.updateTime) - new Date(b.updateTime)
          )
        })
        .catch((error) => {
          console.error('Error fetching leave process:', error)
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
        const currentPage = this.$refs.childPagination.currentPage
        const pageSize = this.$refs.childPagination.pageSize
        leaveData.uid = this.selectedStudent
        if (this.getLeaveTimeCondition[0] != null && this.getLeaveTimeCondition[1] != null) {
          leaveData.startDate = this.getLeaveTimeCondition[0].toString()
          leaveData.endDate = this.getLeaveTimeCondition[1].toString()
        }
        leaveData.leaveType = this.selectedLeaveType
        leaveData.supervisor = this.selectedTeacher
        this.leaveApplications = []
        getLeaveByConditionAndPage(currentPage, pageSize, leaveData).then((res) => {
          this.leaveApplications = res.data.rows.map(application => ({
            ...application
            // startDate: application.startDate.replace('T', ' '),
            // endDate: application.endDate.replace('T', ' ')
          }))
          this.totalCount = res.data.totalCount
        })
      }, 500)
    }
  }
}
</script>
<style scoped>

@media screen and (min-width: 1250px) {
  .search-input-width {
    width: 150px;
  }
  .search-datepicker-width {
    width: 300px;
  }
}

@media screen and (max-width: 1250px) and (min-width: 800px) {
  .search-input-width {
    width: 290px;
  }
  .search-datepicker-width {
    width: 390px;
  }
}

@media screen and (max-width: 800px) {
  .search-input-width {
    width: 300px;
  }
  .search-datepicker-width {
    width: 300px;
  }
}

@media screen and (min-width: 700px) {
  .leave-tab {
    margin-top: 20px;
    margin-left: 20px;
  }

  .leave-apply-card {
    //width: 40%;
    width:640px;
    //padding: 20px 20px 10px 20px;
    margin-top: 5%;
    margin-left: auto;
    margin-right: auto;
    border-radius: 30px;
  }
  .leave-apply-form-input-width {
    width: 100%;
  }

  .row-style {
    margin-bottom: 20px;
  }

  .search-item {
    margin-right: 1%;
    margin-top: 2%;
  }

}

@media screen and (max-width: 700px) {
  .leave-tab {
    margin-top: 20px;
    //margin-left: 20px;
  }

  .leave-apply-card {
    width: 100%;
    min-width:300px;
    padding: 0 0 0 0;
    //margin-top: 5%;
    //border-radius: 30px;
  }
  .leave-apply-form-input-width {
    width: 90%;
  }

}

</style>
<style>
/** 移动端展示 **/
@media screen and (max-width: 700px) {
  .el-picker-panel__sidebar {
    width: 100%;
  }
  .el-picker-panel {
    width: 350px!important;
  }
  .el-picker-panel__content {
    width: 100%;
  }
  .el-picker-panel__body{
    margin-left: 0!important;
    display: flex;
    flex-direction: column;
    min-width: auto!important;
  }
  .el-picker-panel__sidebar {
    position: relative;
  }
  .el-picker-panel__body-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}
</style>
