<template>
  <div style="margin-top: 1%;margin-left: 1%">
    <!--查询表单-->
    <!--    <el-card class="box-card" style="width: 98%;height: 100%">-->
    <!--      <div slot="header" class="clearfix">-->
    <!--        <span style="font-size: 18px">每日考勤</span>-->
    <!--        <el-button style="float: right; padding: 3px 0" type="text">操作按钮</el-button>-->
    <!--      </div>-->
    <el-tabs v-model="activeName">
      <el-tab-pane name="first">
        <span slot="label" style="font-size: 15px">按个人查询<HelpHint content="按个人查询能够查询该用户在一段时间内的考勤" /></span>
        <el-form :inline="true" :model="attentionCondition" class="demo-form-inline">
          <!--            <el-form-item label="姓名" style="margin-left: 0.5%">-->
          <!--              <el-input v-model="attentionCondition.name" placeholder="请选择需要查询的人" />-->
          <!--            </el-form-item>-->
          <el-form-item label="姓名">
            <el-select v-model="attentionCondition.uid" placeholder="请选择" clearable>
              <el-option v-for="item in userList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="考勤日期" style="margin-left: 2%">
            <div class="block">
              <el-date-picker
                v-model="attentionCondition.dateArray"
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

          <el-form-item>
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
            </el-popover>
          </el-form-item>
        </el-form>
      </el-tab-pane>
      <el-tab-pane name="second">
        <span slot="label" style="font-size: 15px">按集体查询<HelpHint content="避免数据混乱，按集体查询只能查询具体某一天下的日期" /></span>
        <el-form :inline="true" :model="attentionCondition" class="demo-form-inline">
          <el-form-item label="考勤日期" style="margin-left: 0.5%">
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

          <el-form-item>
            <el-popover
              v-model="popoverVisible"
              placement="bottom"
              width="200"
              trigger="manual"
              type="error"
              content="缺省查询信息，不能提交查询"
            >
              <el-button slot="reference" v-loading.fullscreen.lock="fullscreenLoading" class="filter-item" type="success" icon="el-icon-search" @click="onSubmit">
                查询考勤信息
              </el-button>
            </el-popover>
          </el-form-item>
        </el-form>
      </el-tab-pane>
    </el-tabs>
    <el-table
      :data="tableData"
      border
      style="width: 98%;margin-top: 0.5%;"
      :default-sort="{prop: 'date', order: 'descending'}"
    >
      <el-table-column
        prop="date"
        label="日期"
        sortable
        width="180"
      />
      <el-table-column
        prop="dingtalkId"
        label="姓名"
        sortable
        width="180"
      />
      <el-table-column
        prop="checktime1"
        label="上午上班"
      />
      <el-table-column
        prop="checktime2"
        label="上午下班"
      />
      <el-table-column
        prop="checktime3"
        label="下午上班"
      />
      <el-table-column
        prop="checktime4"
        label="下午下班"
      />
      <el-table-column
        prop="checktime5"
        label="晚上上班"
      />
      <el-table-column
        prop="checktime6"
        label="晚上下班"
      />
      <el-table-column
        prop=""
        label="上班时长"
      />
    </el-table>
    <div>
      <MyPagination ref="childPagination" :top-current-page="currentPage" :top-page-size="pageSize" :top-total-count="totalCount" @selectByPage="selectByPage" />
    </div>
    <!--    </el-card>-->
  </div>
</template>

<script>
import MyPagination from '@/views/public/MyPagination'
import { getAttendance } from '@/api/attendance'
import HelpHint from '@/views/public/HelpHint'
export default {
  name: 'AttendanceDaily',
  components: {
    HelpHint,
    MyPagination
  },
  data() {
    return {
      popoverVisible: false,
      popoverVisible2: false,
      activeName: 'first',
      fullscreenLoading: false,
      userList: [],
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now()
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
      tableData: [],
      attentionCondition: {
        uid: '',
        // 存时间区间
        dateArray: [],
        // 存单个时间
        dateSingle: '',
        dingtalkId: ''
      },
      totalCount: 0,
      currentPage: 1,
      pageSize: 20,
      selectCondition: {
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
    this.getUsers()
    // this.selectByPage()
  },
  methods: {
    getMyTime(timestamp) {
      const date = new Date(timestamp)
      const Y = date.getFullYear() + '-'
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate())
      return Y + M + D
    },
    getUsers() {
      const conditionData = {
        'userCondition': this.userCondition,
        'currentPage': 1,
        'pageSize': 100
      }
      this.$store.dispatch('users/getSelectedUsers', conditionData).then(() => {
        console.log(this.$store.getters.users.rows)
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
        console.log(this.userList)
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
        this.$refs.childPagination.currentPage = 1
        this.selectByPage()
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
    selectByPage() {
      // this.$refs.childPagination.currentPage = 15
      if (this.activeName === 'second' && (this.attentionCondition.dateSingle === '' || this.attentionCondition.dateSingle === null)) {
        this.popoverStateChange()
        this.$message({
          showClose: true,
          message: '查询条件不完整，无法进行查询！',
          type: 'error'
        })
        return
      }
      if (this.activeName === 'first' && (this.attentionCondition.uid === '' || this.attentionCondition.uid === null || this.attentionCondition.uid === undefined)) {
        this.popoverStateChange2()
        this.$message({
          showClose: true,
          message: '查询条件不完整，无法进行查询！',
          type: 'error'
        })
        return
      }
      if (this.activeName === 'first') {
        if (this.attentionCondition.dateArray === null || this.attentionCondition.dateArray === undefined) {
          this.selectCondition.date = ''
          this.selectCondition.date2 = ''
        }
        if (this.attentionCondition.dateArray !== null && this.attentionCondition.dateArray.length !== 0) {
          this.selectCondition.date = this.getMyTime(this.attentionCondition.dateArray[0])
          this.selectCondition.date2 = this.getMyTime(this.attentionCondition.dateArray[1])
        }
        this.selectCondition.dingtalkId = this.userList[this.attentionCondition.uid].dingtalkId
        if (this.selectCondition.dingtalkId === null || this.selectCondition.dingtalkId === '' || this.selectCondition.dingtalkId === undefined) {
          this.$message({
            showClose: true,
            message: '该账户未链接钉钉ID，请联系管理员链接钉钉ID',
            type: 'error'
          })
          this.tableData = []
          return
        }
      } else if (this.activeName === 'second') {
        this.selectCondition.date = this.getMyTime(this.attentionCondition.dateSingle)
        this.selectCondition.date2 = ''
        this.selectCondition.dingtalkId = ''
      }
      const conditionData = {
        'condition': this.selectCondition,
        'currentPage': this.$refs.childPagination.currentPage,
        'pageSize': this.$refs.childPagination.pageSize
      }
      getAttendance('null', conditionData).then((res) => {
        this.tableData = res.data.rows
        this.$refs.childPagination.totalCount = res.data.totalCount
      }
      ).catch(() => {
      })
    }
  }
}
</script>

<style scoped>

</style>
