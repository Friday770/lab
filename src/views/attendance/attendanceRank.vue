<template>
  <div style="margin-top: 1%;margin-left: 1%" class="dashboard-editor-container">
    <rank-card />
    <el-tabs v-model="activeName" class="attendance_tabs">
      <el-tab-pane name="first" style="padding-left: 20px">
        <span slot="label" style="font-size: 20px">月考勤排行<HelpHint content="能够查询到每月的考勤排行情况" /></span>
        <el-form :inline="true" class="demo-form-inline">
          <el-form-item label="考勤月选择" style="margin-top: 2%">

            <el-select v-model="selectedMonth" placeholder="请选择">
              <el-option
                v-for="item in monthThisTerm"
                :key="item.month"
                :label="item.range"
                :value="item.range"
              >
                <span style="float: left">{{ item.month }}月</span>
                <span style="float: right; color: #8492a6; font-size: 13px">{{ item.range }}</span>
              </el-option>
            </el-select>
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
              <el-button slot="reference" v-loading.fullscreen.lock="fullscreenLoading" class="filter-item" type="success" icon="el-icon-search" @click="onSubmitMonth">
                查询排行信息
              </el-button>
            </el-popover>
          </el-form-item>
        </el-form>

        <el-row :gutter="32" style="margin-top: -20px">
          <el-col :xs="24" :sm="24" :lg="12">
            <div class="chart-wrapper">
              <el-table
                :data="monthRankTableData"
                style="width: 100%"
                :cell-style="cellStyle"
              >
                <el-table-column
                  align="center"
                  prop="rank"
                  label="排名"
                />
                <el-table-column
                  align="center"
                  prop="name"
                  label="姓名"
                />
                <el-table-column
                  align="center"
                  prop="account"
                  label="学号"
                />
                <el-table-column
                  align="center"
                  sortable
                  prop="totalData"
                  label="本月总时长"
                >
                  <template slot-scope="scope">
                    <div :style="{'color': scope.row.totalData < 190?'red': scope.row.totalData < 210?'blue': 'green'}">
                      {{ scope.row.totalData }}
                    </div>
                  </template>
                </el-table-column>
                <el-table-column
                  v-if="selectedTeacher === null || selectedTeacher === undefined || selectedTeacher === ''"
                  align="center"
                  prop="supervisor"
                  label="导师"
                />
              </el-table>
            </div>
          </el-col>
          <el-col :xs="24" :sm="24" :lg="12">
            <RankBoxCard :attendance-data="monthRankTableData" class="chart-wrapper" />
          </el-col>
        </el-row>
      </el-tab-pane>
      <el-tab-pane name="second">
        <span slot="label" style="font-size: 20px">学期考勤排行<HelpHint content="?????????" /></span>
        暂未开放....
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

import { getAttendance, getAttendanceByDay, getMonthlyRank, getStatistics, updateAttendance } from '@/api/attendance'
import HelpHint from '@/views/public/HelpHint'
import RankCard from '@/views/attendance/components/RankCard'
import RankBoxCard from '@/views/attendance/components/RankBoxCard'
import { getTeacherList } from '@/api/user'
import store from '@/store'
export default {
  name: 'AttendanceRank',
  components: {
    RankBoxCard,
    RankCard,
    HelpHint
  },
  data() {
    return {
      selectedTeacher: '',
      teacherLists: [],
      updateButton: false,
      startTime: '2022-09-05',
      startStamp: 0,
      popoverVisible: false,
      popoverVisible2: false,
      activeName: 'first',
      fullscreenLoading: false,
      activeUser: '',
      weeksThisYear: [],
      selectedWeek: '',
      selectedMonth: '',
      nowWeekNumber: '',
      monthThisTerm: [],
      nowMonthNumber: '',
      barchartDivHeight: '',
      barchartDivWidth: '',
      resultData: [
        {
          time: '周一',
          date: '',
          workingTime1: '',
          workingTime2: '',
          workingTime3: '',
          workingTimeTotal: ''
        }, {
          time: '周二',
          date: '',
          workingTime1: '',
          workingTime2: '',
          workingTime3: '',
          workingTimeTotal: ''
        },
        {
          time: '周三',
          date: '',
          workingTime1: '',
          workingTime2: '',
          workingTime3: '',
          workingTimeTotal: ''
        },
        {
          time: '周四',
          date: '',
          workingTime1: '',
          workingTime2: '',
          workingTime3: '',
          workingTimeTotal: ''
        },
        {
          time: '周五',
          date: '',
          workingTime1: '',
          workingTime2: '',
          workingTime3: '',
          workingTimeTotal: ''
        },
        {
          time: '周六',
          date: '',
          workingTime1: '',
          workingTime2: '',
          workingTime3: '',
          workingTimeTotal: ''
        },
        {
          time: '周日',
          date: '',
          workingTime1: '',
          workingTime2: '',
          workingTime3: '',
          workingTimeTotal: ''
        }
      ],
      monthResultData: [],
      weekTotalWorkTime: 0,
      weeksPreTen: [],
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
        shortcuts: [{
          text: '本月',
          onClick(picker) {
            picker.$emit('pick', [new Date(), new Date()])
          }
        }, {
          text: '今年至今',
          onClick(picker) {
            const end = new Date()
            const start = new Date(new Date().getFullYear(), 0)
            picker.$emit('pick', [start, end])
          }
        }, {
          text: '最近六个月',
          onClick(picker) {
            const end = new Date()
            const start = new Date()
            start.setMonth(start.getMonth() - 6)
            picker.$emit('pick', [start, end])
          }
        }]
      },
      signTypeOptions,
      monthRankTableData: [],
      attentionCondition: {
        uid: '',
        // 存时间区间
        dateArray: [],
        // 存单个时间
        dateSingle: '',
        dingtalkId: ''
      },
      attendanceData: {
        morning: 0,
        afternoon: 0,
        evening: 0,
        total: 0
      },
      totalCount: 0,
      currentPage: 1,
      pageSize: 20,
      selectCondition: {
        date: '',
        date2: '',
        dingtalkId: ''
      },
      selectWeekCondition: {
        date: '',
        date2: '',
        dingtalkId: ''
      },
      selectMonthCondition: {
        date: '',
        date2: '',
        dingtalkId: ''
      },
      userCondition: {
        name: ''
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
    selectedTeacher(newValue, oldValue) {
      console.log('newValue', newValue)
    },
    activeName(newValue, oldValue) {
    },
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
    this.getStartTimeAndStamp()
    // this.monthThisTerm = {this.startTime}
    const date = new Date()
    this.weeksThisYear = this.setweekOption(date.getFullYear().toString())
    this.nowWeekNumber = this.getWeekInYear()
    this.getUserLists()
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
    getStudentLists() {
      const hasAllUsers = store.getters.alluserflag
      if (!hasAllUsers) {
        this.$store.dispatch('users/getAllUsersNoPages').then(() => {
          this.allUsers = this.$store.state.users.selectUsersInfo
          for (let i = 0; i < this.allUsers.length; i++) {
            if (this.allUsers[i].roleszh.includes('博士研究生') || this.allUsers[i].roleszh.includes('硕士研究生')) {
              for (let j = 0; j < this.teacherLists.length; j++) {
                if (this.allUsers[i].supervisor === this.studentLists[j].teacher) {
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
              if (this.allUsers[i].supervisor === this.studentLists[j].teacher) {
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
    // 合并单元格
    objectSpanMethodWeek({ row, column, rowIndex, columnIndex }) {
      if (columnIndex === 6) {
        if (rowIndex % 7 === 0) {
          return {
            rowspan: 7,
            colspan: 1
          }
        } else {
          return {
            rowspan: 0,
            colspan: 0
          }
        }
      }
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
        this.selectCondition.date = this.getMyTime(this.attentionCondition.dateSingle)
        this.selectCondition.dingtalkId = this.activeUser.dingtalkId
        this.selectByPage()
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
            this.$message({
              type: 'error',
              message: '更新失败!'
            })
          })
        }, 500)
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消更新'
        })
      })
    },
    onSubmitWeek() {
      this.fullscreenLoading = true
      setTimeout(() => {
        this.fullscreenLoading = false
        const date = this.selectedWeek.split('~')
        this.selectWeekCondition.date = date[0]
        this.selectWeekCondition.date2 = date[1]
        this.selectWeekCondition.dingtalkId = this.activeUser.dingtalkId
        this.selectByPage()
      }, 500)
    },
    onSubmitMonth() {
      this.fullscreenLoading = true
      setTimeout(() => {
        this.fullscreenLoading = false
        const date = this.selectedMonth.split('~')
        this.selectMonthCondition.date = date[0]
        this.selectMonthCondition.date2 = date[1]
        this.selectStatistics()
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
    },

    selectInitialize() {
      if (this.activeUser.dingtalkId === '' || this.activeUser.dingtalkId === null || this.activeUser.dingtalkId === undefined) {
        this.$message.error('您尚未绑定钉钉ID，不可以进行此操作，请联系管理员绑定钉钉ID！')
        return
      }

      if (this.activeName === 'first') {
        this.selectCondition.date = this.getMyTime(this.attentionCondition.dateSingle)
        this.selectCondition.dingtalkId = this.activeUser.dingtalkId
        const conditionData1 = {
          'condition': this.selectCondition
        }
        getAttendanceByDay('null', conditionData1).then((res) => {
        }
        ).catch(() => {
        })
      }

      if (this.activeName === 'second') {
        const date = this.selectedWeek.split('~')
        this.selectWeekCondition.date = date[0]
        this.selectWeekCondition.date2 = date[1]
        this.selectWeekCondition.dingtalkId = this.activeUser.dingtalkId
        const conditionData = {
          'currentPage': 1,
          'pageSize': 1000,
          'condition': this.selectWeekCondition
        }
        getAttendance('null', conditionData).then((res) => {
          this.weekTotalWorkTime = 0
          for (let i = 0; i < res.data.rows.length; i++) {
            const time1 = (new Date('1970-01-01 ' + res.data.rows[i].checktime2) - new Date('1970-01-01 ' + res.data.rows[i].checktime1)) / (1000 * 3600)
            const time2 = (new Date('1970-01-01 ' + res.data.rows[i].checktime4) - new Date('1970-01-01 ' + res.data.rows[i].checktime3)) / (1000 * 3600)
            const time3 = (new Date('1970-01-01 ' + res.data.rows[i].checktime6) - new Date('1970-01-01 ' + res.data.rows[i].checktime5)) / (1000 * 3600)
            this.resultData[i].date = res.data.rows[i].date
            this.resultData[i].workingTime1 = isNaN(time1) ? 0 : ((time1 > 3 ? 3 : time1).toFixed(2))
            this.resultData[i].workingTime2 = isNaN(time2) ? 0 : ((time2 > 3 ? 3 : time2).toFixed(2))
            this.resultData[i].workingTime3 = isNaN(time3) ? 0 : ((time3 > 5 ? 5 : time3).toFixed(2))
            this.resultData[i].workingTimeTotal = (parseFloat(this.resultData[i].workingTime1) + parseFloat(this.resultData[i].workingTime2) + parseFloat(this.resultData[i].workingTime3)).toFixed(2)

            this.$set(this.resultData, i, this.resultData[i])

            this.weekTotalWorkTime += parseFloat(this.resultData[i].workingTimeTotal)
          }
          if (res.data.rows.length < 7 && res.data.rows.length > 0) {
            let count = res.data.rows.length
            while (count < 7) {
              this.resultData[count].date = this.getMyTime(new Date(this.resultData[count - 1].date).valueOf() + 86400 * 1000)
              this.$set(this.resultData, count, this.resultData[count])
              count++
            }
          } else if (res.data.rows.length === 0) {
            let count = 0
            while (count < 7) {
              this.resultData[count].date = this.getMyTime(new Date(this.selectWeekCondition.date).valueOf() + 86400 * 1000 * count)
              this.resultData[count].workingTime1 = ''
              this.resultData[count].workingTime2 = ''
              this.resultData[count].workingTime3 = ''
              this.resultData[count].workingTimeTotal = ''

              this.$set(this.resultData, count, this.resultData[count])
              count++
            }
          }
        }
        ).catch(() => {
        })
      }

      if (this.activeName === 'third') {
        const date1 = this.selectedMonth.split('~')
        this.selectMonthCondition.date = date1[0]
        this.selectMonthCondition.date2 = date1[1]
        this.selectMonthCondition.dingtalkId = this.activeUser.dingtalkId
        const conditionData2 = {
          'condition': this.selectMonthCondition
        }
        getStatistics(null, conditionData2).then((res) => {
          this.monthResultData = res.data
        }).catch(() => {
        })
      }
    },
    selectByPage() {
      if (this.activeUser.dingtalkId === '' || this.activeUser.dingtalkId === null || this.activeUser.dingtalkId === undefined) {
        this.$message.error('您尚未绑定钉钉ID，不可以进行此操作，请联系管理员绑定钉钉ID！')
        return
      }
      // this.$refs.childPagination.currentPage = 15
      if (this.activeName === 'first' && (this.attentionCondition.dateSingle === '' || this.attentionCondition.dateSingle === null)) {
        this.popoverStateChange()
        this.$message({
          showClose: true,
          message: '查询条件不完整，无法进行查询！',
          type: 'error'
        })
        return
      }
      if (this.activeName === 'first') {
        const conditionData = {
          'condition': this.selectCondition
        }
        getAttendanceByDay('null', conditionData).then((res) => {
        }
        ).catch(() => {
        })
      }

      if (this.activeName === 'second' && (this.selectWeekCondition.date === '' || this.selectWeekCondition.date2 === undefined)) {
        this.popoverStateChange()
        this.$message({
          showClose: true,
          message: '查询条件不完整，无法进行查询！',
          type: 'error'
        })
        return
      }
      if (this.activeName === 'second') {
        const conditionData = {
          'currentPage': 1,
          'pageSize': 100,
          'condition': this.selectWeekCondition
        }
        getAttendance('null', conditionData).then((res) => {
          this.weekTotalWorkTime = 0
          this.resetWeekResultDate()
          for (let i = 0; i < res.data.rows.length; i++) {
            const time1 = (new Date('1970-01-01 ' + res.data.rows[i].checktime2) - new Date('1970-01-01 ' + res.data.rows[i].checktime1)) / (1000 * 3600)
            const time2 = (new Date('1970-01-01 ' + res.data.rows[i].checktime4) - new Date('1970-01-01 ' + res.data.rows[i].checktime3)) / (1000 * 3600)
            const time3 = (new Date('1970-01-01 ' + res.data.rows[i].checktime6) - new Date('1970-01-01 ' + res.data.rows[i].checktime5)) / (1000 * 3600)

            this.resultData[i].date = res.data.rows[i].date
            this.resultData[i].workingTime1 = isNaN(time1) ? 0 : ((time1 > 3 ? 3 : time1).toFixed(2))
            this.resultData[i].workingTime2 = isNaN(time2) ? 0 : ((time2 > 3 ? 3 : time2).toFixed(2))
            this.resultData[i].workingTime3 = isNaN(time3) ? 0 : ((time3 > 5 ? 5 : time3).toFixed(2))
            this.resultData[i].workingTimeTotal = (parseFloat(this.resultData[i].workingTime1) + parseFloat(this.resultData[i].workingTime2) + parseFloat(this.resultData[i].workingTime3)).toFixed(2)

            this.$set(this.resultData, i, this.resultData[i])

            this.weekTotalWorkTime += parseFloat(this.resultData[i].workingTimeTotal)
          }
          this.weekTotalWorkTime.toFixed(2)
          if (res.data.rows.length < 7 && res.data.rows.length > 0) {
            let count = res.data.rows.length
            while (count < 7) {
              this.resultData[count].date = this.getMyTime(new Date(this.resultData[count - 1].date).valueOf() + 86400 * 1000)
              this.$set(this.resultData, count, this.resultData[count])
              count++
            }
          } else if (res.data.rows.length === 0) {
            let count = 0
            while (count < 7) {
              this.resultData[count].date = this.getMyTime(new Date(this.selectWeekCondition.date).valueOf() + 86400 * 1000 * count)
              this.resultData[count].workingTime1 = ''
              this.resultData[count].workingTime2 = ''
              this.resultData[count].workingTime3 = ''
              this.resultData[count].workingTimeTotal = ''

              this.$set(this.resultData, count, this.resultData[count])
              count++
            }
          }
        }
        ).catch(() => {
        })
      }
    },
    selectStatistics() {
      if (this.selectMonthCondition.date === '' || this.selectMonthCondition.date === undefined || this.selectMonthCondition.date2 === '' || this.selectMonthCondition.date2 === undefined) {
        this.popoverStateChange()
        this.$message({
          showClose: true,
          message: '查询条件不完整，无法进行查询！',
          type: 'error'
        })
        return
      }
      getMonthlyRank(null, this.getMyTime(this.selectMonthCondition.date), this.getMyTime(this.selectMonthCondition.date2), this.selectedTeacher).then((res) => {
        if (res.data === undefined || res.data === [] || res.data.length === 0) {
          this.$alert('未找到该月份下的考勤数据，请确认后重试', '数据缺失', {
            confirmButtonText: '确定',
            callback: action => {
              this.$message({
                type: 'error',
                message: '未找到考勤数据'
              })
            }
          })
        }
        this.monthRankTableData = res.data
      }).catch(() => {
      })
    },
    // 获取本年度周日期
    setweekOption(year) { // 传入年份,字符串类型年份,'2022'
      year = new Date(year).getFullYear()
      const days = this.getDay(year || new Date().getFullYear())
      const weeks = {}
      for (let i = 0; i < days.length; i++) {
        const weeksKeyLen = Object.keys(weeks).length
        const daySplit = days[i].split('_')
        if (weeks[weeksKeyLen] === undefined) {
          weeks[weeksKeyLen + 1] = [daySplit[0]]
        } else {
          if (daySplit[1] === '1') {
            weeks[weeksKeyLen + 1] = [daySplit[0]]
          } else {
            weeks[weeksKeyLen].push(daySplit[0])
          }
        }
      }
      const option = []
      const weeksKeyLen = Object.keys(weeks).length
      for (let i = 1; i < weeksKeyLen + 1; i++) {
        const obj = {}
        obj.year = year
        obj.week = '第' + i + '周'
        obj.md = weeks[i][0] + '~' + weeks[i][weeks[i].length - 1]
        obj.s = weeks[i][0]
        obj.e = weeks[i][weeks[i].length - 1]

        obj.text = '第' + i + '周' + '(' + weeks[i][0] + '-' + weeks[i][weeks[i].length - 1] + ')'
        obj.value = i
        option.push(obj)
      }
      return option
    },
    getDay(year) {
      const dates = []
      for (let i = 1; i <= 12; i++) {
        for (let j = 1; j <= new Date(year, i, 0).getDate(); j++) {
          dates.push(year + '-' + this.formatNumber(i) + '-' + this.formatNumber(j) + '_' + new Date([year, this.formatNumber(i), this.formatNumber(j)].join('-')).getDay()) // 返回当年所有日期（带星期数）
        }
      }
      return dates
    },
    formatNumber(n) {
      return n.toString().length > 1 ? n : '0' + n
    },

    // 判断当前时间为本年第几周
    getWeekInYear() {
      var endDate = new Date()
      var curYear = endDate.getFullYear()
      var startDate = new Date(curYear, 0, 1)

      var startWeek = startDate.getDay() // 1月1号是星期几:0-6
      var offsetWeek = 0 // 用来计算不完整的第一周，如果1月1号为星期一则为0，否则为1

      if (startWeek !== 1) {
        offsetWeek = 1
        if (!startWeek) {
          startDate.setDate(1)
        } else {
          startDate.setDate(8 - startWeek) // (7 - startWeek + 1)
        }
      }
      var distanceTimestamp = endDate - startDate
      var days = Math.ceil(distanceTimestamp / (24 * 60 * 60 * 1000)) + startWeek
      var weeks = Math.ceil(days / 7) + offsetWeek
      return weeks - 1
    },
    getMonthRange(startDate, endDate) {
      const start = new Date(startDate)
      const end = new Date(endDate)
      const result = []

      let year = start.getFullYear()
      let month = start.getMonth()

      while (year < end.getFullYear() || (year === end.getFullYear() && month <= end.getMonth())) {
        const monthStart = new Date(year, month, 1)
        const monthEnd = new Date(year, month + 1, 0)

        result.push({
          start: this.formatDate(monthStart),
          end: this.formatDate(monthEnd)
        })

        month++
        if (month > 11) {
          year++
          month = 0
        }
      }
      return result
    },
    formatDate(date) {
      const year = date.getFullYear()
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const day = String(date.getDate()).padStart(2, '0')
      return `${year}-${month}-${day}`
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
