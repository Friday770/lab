<template>
  <div style="margin-top: 1%;margin-left: 1%" class="dashboard-editor-container">
    <welcome-card />

    <el-tabs v-model="activeName" class="attendance_tabs">
      <el-tab-pane name="first" style="padding-left: 20px">
        <span slot="label" style="font-size: 20px">团队考勤详情<HelpHint content="能够查询到团队中每人每日的考勤详细情况与考勤排名" /></span>
        <el-form :inline="true" class="demo-form-inline">
          <el-form-item label="考勤日期" style="margin-left: -1%;margin-top: 2%">
            <div class="block">
              <el-date-picker
                v-model="attentionCondition.dateSingle"
                align="right"
                type="date"
                placeholder="选择日期"
                :picker-options="pickerOptions"
              />
            </div>
          </el-form-item>

          <el-form-item label="考勤小组" style="margin-left: 1%;margin-top: 2%">
            <el-select v-model="selectedTeacher" clearable placeholder="请选择">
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
            <el-popover
              v-model="popoverVisible2"
              placement="bottom"
              width="200"
              trigger="manual"
              type="error"
              content="缺省查询信息，不能提交查询"
            >
              <el-button slot="reference" v-loading.fullscreen.lock="fullscreenLoading" class="filter-item" type="success" icon="el-icon-search" @click="onSubmit">
                查询考勤信息
              </el-button>
              <el-button v-if="$store.getters.roleId.includes(1) || $store.getters.roleId.includes('1')" slot="reference" v-loading.fullscreen.lock="fullscreenLoading" class="filter-item" type="warning" icon="el-icon-download" @click="onUpdateData">
                更新本日考勤
              </el-button>
            </el-popover>
          </el-form-item>
        </el-form>
        <div class="chart-wrapper" style="margin-left: -2%">
          <el-table
            class="rankTableDay"
            :data="tableData"
            style="width: 100%"
            :cell-style="cellStyle"
          >
            <el-table-column
              align="center"
              prop="rank"
              label="排名"
              width="75px"
            />
            <el-table-column
              align="center"
              prop="name"
              label="姓名"
              width="75px"
            />
            <el-table-column
              align="center"
              prop="account"
              label="学号"
            />
            <el-table-column
              align="center"
              prop="checktime1"
              label="上午上班卡"
            />
            <el-table-column
              align="center"
              prop="state1"
              label="打卡状态"
            >
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state1 !== undefined" size="mini" :type="signTypeOptions[scope.row.state1].tag_type">{{ signTypeOptions[scope.row.state1].display_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="checktime2"
              label="上午下班卡"
            />
            <el-table-column
              align="center"
              prop="state2"
              label="打卡状态"
            >
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state3 !== undefined" size="mini" :type="signTypeOptions[scope.row.state2].tag_type">{{ signTypeOptions[scope.row.state2].display_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="checktime3"
              label="下午上班卡"
            />
            <el-table-column
              align="center"
              prop="state3"
              label="打卡状态"
            >
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state3 !== undefined" size="mini" :type="signTypeOptions[scope.row.state3].tag_type">{{ signTypeOptions[scope.row.state3].display_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="checktime4"
              label="下午下班卡"
            />
            <el-table-column
              align="center"
              prop="state4"
              label="打卡状态"
            >
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state4 !== undefined" size="mini" :type="signTypeOptions[scope.row.state4].tag_type">{{ signTypeOptions[scope.row.state4].display_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="checktime5"
              label="晚上上班卡"
            />
            <el-table-column
              align="center"
              prop="state5"
              label="打卡状态"
            >
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state5 !== undefined" size="mini" :type="signTypeOptions[scope.row.state5].tag_type">{{ signTypeOptions[scope.row.state5].display_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="checktime6"
              label="晚上下班卡"
            />
            <el-table-column
              align="center"
              prop="state6"
              label="打卡状态"
            >
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state6 !== undefined" size="mini" :type="signTypeOptions[scope.row.state6].tag_type">{{ signTypeOptions[scope.row.state6].display_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="totalTime"
              label="当日总时长"
              sortable
              width="120px"
            >
              <template slot-scope="scope">
                <div :style="{'color': scope.row.totalTime < 6?'red': scope.row.totalTime < 8?'blue': 'green'}">
                  {{ scope.row.totalTime }}
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <el-tab-pane name="second">
        <span slot="label" style="font-size: 20px">个人考勤详情<HelpHint content="能够查询到每个人的考勤详细情况" /></span>
        <el-form :inline="true" class="demo-form-inline">
          <el-form-item label="考勤人" style="margin-top: 2%">
            <el-select v-model="selectedStudent" filterable placeholder="请选择">
              <el-option-group
                v-for="group in studentLists"
                :key="group.teacher.id"
                :label="group.teacher.username + group.teacher.name"
              >
                <el-option
                  v-for="item in group.student"
                  :key="item.dingtalkId"
                  :label="item.name"
                  :value="item.dingtalkId"
                >
                  <span style="float: left">{{ item.name }}</span>
                  <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh }}</span>
                </el-option>
              </el-option-group>
            </el-select>
          </el-form-item>
          <el-form-item label="考勤时间选择" style="margin-top: 2%">
            <div class="block">
              <el-date-picker
                v-model="datePicker2"
                type="daterange"
                align="right"
                unlink-panels
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                :picker-options="pickerOptions2"
              />
            </div>

          </el-form-item>

          <el-form-item style="margin-left: 1%;margin-top: 2%">
            <el-popover
              v-model="popoverVisible2"
              placement="bottom"
              width="200"
              trigger="manual"
              type="error"
              content="缺省查询信息，不能提交查询"
            >
              <el-button slot="reference" v-loading.fullscreen.lock="fullscreenLoading" class="filter-item" type="success" icon="el-icon-search" @click="onSubmitPerson">
                查询考勤信息
              </el-button>
              <el-button v-if="$store.getters.roleId.includes(1) || $store.getters.roleId.includes('1')" slot="reference" v-loading.fullscreen.lock="fullscreenLoading" class="filter-item" type="warning" icon="el-icon-download" @click="onUpdateData">
                更新本日考勤
              </el-button>
            </el-popover>
          </el-form-item>
        </el-form>
        <div class="chart-wrapper">
          <el-table
            :data="personTableData"
            style="width: 100%"
          >
            <el-table-column
              align="center"
              prop="date"
              label="日期"
            />
            <el-table-column
              align="center"
              prop="checktime1"
              label="上午上班卡"
            />
            <el-table-column
              align="center"
              prop="state1"
              label="打卡状态"
            >
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state1 !== undefined" size="mini" :type="signTypeOptions[scope.row.state1].tag_type">{{ signTypeOptions[scope.row.state1].display_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="checktime2"
              label="上午下班卡"
            />
            <el-table-column
              align="center"
              prop="state2"
              label="打卡状态"
            >
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state3 !== undefined" size="mini" :type="signTypeOptions[scope.row.state2].tag_type">{{ signTypeOptions[scope.row.state2].display_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="checktime3"
              label="下午上班卡"
            />
            <el-table-column
              align="center"
              prop="state3"
              label="打卡状态"
            >
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state3 !== undefined" size="mini" :type="signTypeOptions[scope.row.state3].tag_type">{{ signTypeOptions[scope.row.state3].display_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="checktime4"
              label="下午下班卡"
            />
            <el-table-column
              align="center"
              prop="state4"
              label="打卡状态"
            >
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state4 !== undefined" size="mini" :type="signTypeOptions[scope.row.state4].tag_type">{{ signTypeOptions[scope.row.state4].display_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="checktime5"
              label="晚上上班卡"
            />
            <el-table-column
              align="center"
              prop="state5"
              label="打卡状态"
            >
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state5 !== undefined" size="mini" :type="signTypeOptions[scope.row.state5].tag_type">{{ signTypeOptions[scope.row.state5].display_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="checktime6"
              label="晚上下班卡"
            />
            <el-table-column
              align="center"
              prop="state6"
              label="打卡状态"
            >
              <template slot-scope="scope">
                <el-tag v-if="scope.row.state6 !== undefined" size="mini" :type="signTypeOptions[scope.row.state6].tag_type">{{ signTypeOptions[scope.row.state6].display_name }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              align="center"
              prop="totalTime"
              label="当日总时长"
            >
              <template slot-scope="scope">
                <div :style="{'color': scope.row.totalTime < 6?'red': scope.row.totalTime < 8?'blue': 'green'}">
                  {{ scope.row.totalTime }}
                </div>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>

import { getSemesterByPage } from '@/api/semester'

const signTypeOptions = {
  'Not Signed': { key: 1, display_name: '未打卡', tag_type: 'danger' },
  'Special Case': { key: 2, display_name: '正常打卡', tag_type: 'success' },
  'Normal': { key: 3, display_name: '正常打卡', tag_type: 'success' },
  'Class': { key: 4, display_name: '上课', tag_type: 'normal' },
  'No Data': { key: 5, display_name: '没有数据', tag_type: 'warning' },
  'Late': { key: 6, display_name: '迟到', tag_type: 'warning' },
  'business trip': { key: 7, display_name: '出差', tag_type: 'normal' },
  'personal': { key: 8, display_name: '事假', tag_type: 'info' },
  'sick': { key: 9, display_name: '病假', tag_type: 'info' }
}

import WelcomeCard from '@/views/attendance/components/WelcomeCard'
import {
  getDailyRank,
  getPeriodPerson,
  updateAttendance
} from '@/api/attendance'
import HelpHint from '@/views/public/HelpHint'
import { getTeacherList } from '@/api/user'
import store from '@/store'
export default {
  name: 'AttendanceSelf',
  components: {
    HelpHint,
    WelcomeCard
  },
  data() {
    return {
      startTime: '2022-09-05', // 这个时间需要从数据库指定获取
      startStamp: 0,
      popoverVisible: false,
      popoverVisible2: false,
      activeName: 'first',
      fullscreenLoading: false,
      activeUser: '',
      weeksThisYear: [],
      teacherLists: [],
      selectCondition: {
        date: '',
        date2: '',
        dingtalkId: ''
      },
      studentLists: [],
      selectedWeek: '',
      selectedMonth: '',
      selectedTeacher: '',
      selectedStudent: '',
      nowWeekNumber: '',
      nowMonthNumber: '',
      barchartDivHeight: '',
      barchartDivWidth: '',
      userList: [],
      pickerOptions: {
        disabledDate: (time) => {
          return time.getTime() < this.startStamp || time.getTime() > Date.now()
          // return time.getTime() > Date.now()
        },
        shortcuts: [{
          text: '今天',
          onClick(picker) {
            picker.$emit('pick', new Date())
          }
        }, {
          text: '昨天',
          onClick(picker) {
            const date = new Date()
            date.setTime(date.getTime() - 3600 * 1000 * 24)
            picker.$emit('pick', date)
          }
        }, {
          text: '一周前',
          onClick(picker) {
            const date = new Date()
            date.setTime(date.getTime() - 3600 * 1000 * 24 * 7)
            picker.$emit('pick', date)
          }
        }]
      },
      pickerOptions2: {
        disabledDate: (time) => {
          return time.getTime() < this.startStamp || time.getTime() > Date.now()
          // return time.getTime() > Date.now()
        },
        shortcuts: [{
          text: '最近一周',
          onClick(picker) {
            const end = new Date()
            const start = new Date()
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
            picker.$emit('pick', [start, end])
          }
        }, {
          text: '最近一个月',
          onClick(picker) {
            const end = new Date()
            const start = new Date()
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
            picker.$emit('pick', [start, end])
          }
        }, {
          text: '最近三个月',
          onClick(picker) {
            const end = new Date()
            const start = new Date()
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 90)
            picker.$emit('pick', [start, end])
          }
        }]
      },
      signTypeOptions,
      tableData: [],
      personTableData: [],
      datePicker2: '',
      selectDailyByGropu: {
        date: '',
        teacher: ''
      },
      selectPersonCondition: {
        date: '',
        date2: '',
        dingtalkId: ''
      },
      userCondition: {
        name: ''
      },
      attentionCondition: {
        uid: '',
        // 存时间区间
        dateArray: [],
        // 存单个时间
        dateSingle: '',
        dingtalkId: ''
      }
    }
  },
  computed: {
    dateSingle() {
      return this.attentionCondition.dateSingle
    },
    dateArray() {
      return this.attentionCondition.dateArray
    }
  },
  watch: {
    dateSingle(newValue, oldValue) {
      if (this.attentionCondition.dateSingle === '' || this.attentionCondition.dateSingle === null) return
      this.attentionCondition.uid = ''
      this.attentionCondition.dingtalkId = ''
      this.attentionCondition.dateArray = []
    },
    dateArray(newValue, oldValue) {
      if (this.attentionCondition.dateArray === null) return
      if (this.attentionCondition.dateArray === undefined) return
      if (this.attentionCondition.dateArray.length === 0) return
      this.attentionCondition.dateSingle = ''
    }
  },
  mounted() {
    this.getUserLists()
    this.getStartTimeAndStamp()
    this.getActiveUser()
    this.attentionCondition.uid = this.activeUser.uid
    this.attentionCondition.dingtalkId = this.activeUser.dingtalkId
    this.attentionCondition.dateSingle = new Date()
  },
  methods: {
    getUserLists() {
      getTeacherList().then((res) => {
        this.teacherLists = res.data
        this.selectedTeacher = this.teacherLists[0].id
        for (let i = 0; i < this.teacherLists.length; i++) {
          this.studentLists.push({ teacher: this.teacherLists[i], student: [] })
        }
        this.getStudentLists()
      }).catch(() => {
      })
    },
    getStudentLists() {
      const hasAllUsers = store.getters.alluserflag
      if (!hasAllUsers) {
        this.$store.dispatch('users/getAllUsersNoPages').then(() => {
          this.allUsers = this.$store.state.users.selectUsersInfo
          for (let i = 0; i < this.allUsers.length; i++) {
            if (this.allUsers[i].roleszh.includes('博士研究生') || this.allUsers[i].roleszh.includes('硕士研究生')) {
              for (let j = 0; j < this.teacherLists.length; j++) {
                if (this.allUsers[i].supervisor === this.studentLists[j].teacher.id) {
                  this.studentLists[j].student.push(this.allUsers[i])
                }
              }
            }
          }
        }).catch(() => {
        })
      } else {
        this.allUsers = this.$store.state.users.selectUsersInfo
        for (let i = 0; i < this.allUsers.length; i++) {
          if (this.allUsers[i].roleszh.includes('博士研究生') || this.allUsers[i].roleszh.includes('硕士研究生')) {
            for (let j = 0; j < this.teacherLists.length; j++) {
              if (this.allUsers[i].supervisor === this.studentLists[j].teacher.id) {
                this.studentLists[j].student.push(this.allUsers[i])
              }
            }
          }
        }
      }
    },
    getStartTimeAndStamp() {
      this.selectSemester()
    },
    selectSemester() {
      const dataToSend = {}
      dataToSend.currentPage = 1
      dataToSend.pageSize = 1
      dataToSend.semesterCondition = {}
      getSemesterByPage(dataToSend).then((res) => {
        this.startTime = res.data.rows[0].start
        this.startStamp = new Date(parseInt(this.startTime.split('-')[0]), parseInt(this.startTime.split('-')[1]) - 1, parseInt(this.startTime.split('-')[2])).getTime()
        this.monthRange = this.getMonthRange(res.data.rows[0].start, res.data.rows[0].end)

        this.monthRange[0].start = res.data.rows[0].start
        this.monthRange[this.monthRange.length - 1].end = res.data.rows[0].end
        console.log(this.monthRange)
        // const fourWeekTime = 28 * 24 * 60 * 60 * 1000
        // const oneDayTime = 24 * 60 * 60 * 1000
        for (let i = 0; i < this.monthRange.length; i++) {
          const month = {}
          month.month = new Date(this.monthRange[i].start).getMonth() + 1
          month.range = this.monthRange[i].start + '~' + this.monthRange[i].end
          this.monthThisTerm.push(month)
        }
        const currentMonth = new Date().getMonth() + 1
        for (let i = 0; i < this.monthThisTerm.length; i++) {
          if (currentMonth === this.monthThisTerm[i].month) {
            this.selectedMonth = this.monthThisTerm[i].range
          }
        }
      })
    },
    getMyTime(timestamp) {
      const date = new Date(timestamp)
      const Y = date.getFullYear() + '-'
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate())
      return Y + M + D
    },
    getActiveUser() {
      this.activeUser = this.$store.state.user
    },
    getUsers() {
      const conditionData = {
        'userCondition': this.userCondition,
        'currentPage': 1,
        'pageSize': 100
      }
      this.$store.dispatch('users/getSelectedUsers', conditionData).then(() => {
        var count = 0
        for (let i = 0; i < this.$store.getters.users.rows.length; i++) {
          if (this.$store.getters.users.rows[i].roleszh.includes('博士研究生') || this.$store.getters.users.rows[i].roleszh.includes('硕士研究生')) {
            var user = {
              id: count,
              name: this.$store.getters.users.rows[i].name,
              dingtalkId: this.$store.getters.users.rows[i].dingtalkId
            }
            count = count + 1
            this.userList.push(user)
          }
        }
      }).catch(() => {
      })
    },
    getTodayTime() {
      var today = new Date()
      today.setTime(today.getTime())
      var todayStr = today.getFullYear() + '-' + (today.getMonth() + 1) + '-' + today.getDate()
      return todayStr
    },
    onSubmit() {
      this.fullscreenLoading = true
      setTimeout(() => {
        this.fullscreenLoading = false
        getDailyRank(null, this.getMyTime(this.dateSingle), this.selectedTeacher).then((res) => {
          this.tableData = res.data
        }).catch(() => {

        })
      }, 500)
    },
    onUpdateData() {
      this.selectCondition.date = this.getMyTime(this.attentionCondition.dateSingle)
      this.selectCondition.dingtalkId = this.activeUser.dingtalkId
      if (this.attentionCondition.dateSingle === '' || this.attentionCondition.dateSingle === undefined || this.attentionCondition.dateSingle === null) {
        this.popoverStateChange()
        this.$message({
          showClose: true,
          message: '时间条件不完整，无法进行更新！',
          type: 'error'
        })
        return
      }
      this.$confirm('该操作将更新您的考勤数据，由于更新数据需要请求钉钉后台，非必要请勿更新', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const loading = this.$loading({
          lock: true,
          text: '正在更新数据，这将耗费10秒钟左右，请稍等',
          spinner: 'el-icon-loading',
          background: 'rgba(0, 0, 0, 0.7)'
        })
        setTimeout(() => {
          updateAttendance(null, this.getMyTime(this.attentionCondition.dateSingle)).then((res) => {
            loading.close()
          }).catch(() => {
            loading.close()
          })
        }, 500)
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消更新'
        })
      })
    },
    cellStyle({ row, rowIndex }) {
      if (row.rank === 1) {
        return 'background: lightgreen'
      } else if (row.rank === 2) {
        return 'background: lightskyblue'
      } else if (row.rank === 3) {
        return 'background: lightgray'
      } else return ''
    },
    onSubmitPerson() {
      this.fullscreenLoading = true
      setTimeout(() => {
        this.fullscreenLoading = false
        this.selectPersonCondition.date = this.getMyTime(new Date(this.datePicker2[0]))
        this.selectPersonCondition.date2 = this.getMyTime(new Date(this.datePicker2[1]))
        this.selectPersonCondition.dingtalkId = this.selectedStudent
        if (this.selectPersonCondition.date === 'NaN-NaN-NaN' || this.selectPersonCondition.date === null || this.selectPersonCondition.date === undefined ||
          this.selectPersonCondition.date2 === 'NaN-NaN-NaN' || this.selectPersonCondition.date2 === null || this.selectPersonCondition.date2 === undefined ||
          this.selectPersonCondition.dingtalkId === undefined || this.selectPersonCondition.dingtalkId === null || this.selectPersonCondition.dingtalkId === '') {
          this.popoverStateChange()
          this.$message({
            showClose: true,
            message: '查询条件不完整，无法进行查询！',
            type: 'error'
          })
          return
        }
        getPeriodPerson(null, this.selectPersonCondition).then((res) => {
          this.personTableData = res.data
        }).catch(() => {
        })
      }, 500)
    },
    popoverStateChange() {
      this.popoverVisible = true
      setTimeout(() => {
        this.popoverVisible = false
      }, 2000)
    },
    popoverStateChange2() {
      this.popoverVisible2 = true
      setTimeout(() => {
        this.popoverVisible2 = false
      }, 2000)
    }
  }
}
</script>

<style scoped>

.dashboard-editor-container {
  padding: 32px;
  background-color: rgb(240, 242, 245);
  position: relative;
}

.chart-wrapper {
  background: #fff;
  padding: 18px 18px 0;
  margin-left: 1%;
  margin-top: 32px;
  margin-bottom: 32px;
}

.attendance_tabs{
  margin-left: 1%;
  margin-top: 32px;
}
@media (max-width:1024px) {
  .chart-wrapper {
    padding: 8px;
  }
}

</style>
