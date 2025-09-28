<template>
  <div>
    <div>
      <span style="display:block; font-size: 16px;text-align:center;line-height:2;margin-top: 20px;">欢迎访问实验室管理系统！</span>
    </div>
    <el-container style="border: 1px solid #eee;">
      <el-main style="width:50%;height: 150px;">
        <div class="demo-basic--circle">
          <el-avatar :size="90" :src="userBlobUrl" />
        </div>
      </el-main>
      <el-aside style="width:50%;line-height:2;margin-top:6px">
        <div>
          <span style="font-size: 13px;">姓名：{{ activeUser.name }}</span>
        </div>
        <div>
          <span style="font-size: 13px;">学号: {{ activeUser.username }}</span>
        </div>
        <div>
          <span style="font-size: 13px;">身份：{{ activeUser.roleszh.join(',') }}</span>
        </div>
        <div>
          <el-dialog width="400px" title="打印机密钥" :visible.sync="printKeyVisible">
            <el-input v-model="activeUser.printKey" show-password />
          </el-dialog>
          <span style="font-size: 13px;"><el-button type="text" @click="getPrintKey">获取打印机密钥</el-button></span>
        </div>
      </el-aside>
    </el-container>
    <div v-if="activeUser.roleszh.join(',')==='博士研究生' || activeUser.roleszh.join(',')==='硕士研究生'">
      <el-tabs type="border-card" style="margin-top: 10px;height:150px">
        <el-tab-pane label="两周小结">
          <table cellspacing="0" cellpadding="0" width="200px" align="center">
            <tbody>
              <div :key="keyTask">
                <transition name="fade">
                  <el-badge v-if="!taskdate[0]">
                    <span style="margin-left:20px;color:darkgray">数据刷新中，请稍后</span>
                  </el-badge>
                </transition>
                <transition name="fade">
                  <el-badge v-if="uploadTask && taskdate[0]" is-dot>
                    <div>
                      <span style="font-size: 13px;line-height:30px"><span style="color:rgb(248, 7, 7);">起始时间：</span>{{ getMyTime((taskdate)[0]) }}</span>
                    </div>
                    <div>
                      <span style="font-size: 13px;"><span style="color:rgb(248, 7, 7);">截至时间：</span>{{ getMyTime((taskdate)[1]) }}</span>
                    </div>
                  </el-badge>
                </transition>
                <transition name="fade">
                  <el-badge v-if="!uploadTask && taskdate[0]">
                    <div>
                      <span style="font-size: 13px;"><span style="color:rgb(143, 139, 139);">起始时间：</span>{{ getMyTime((taskdate)[0]) }}</span>
                    </div>
                    <div>
                      <span style="font-size: 13px;"><span style="color:rgb(143, 139, 139);">截至时间：</span>{{ getMyTime((taskdate)[1]) }}</span>
                    </div>
                  </el-badge>
                </transition>
              </div>
              <div v-loading="loading">
                <div v-if="!uploadStatus" style="margin-top: 10px;">
                  <span style="margin-left: 20px;font-size: 14px;color:red">您还未提交</span>
                  <router-link :to="{path:'/education/weeksummary'}" style="color: #006699; font-size: 12px; margin-left: 10px;">点击上传>></router-link>
                </div>
                <div v-else style="margin-top: 10px;">
                  <span style="margin-left: 25px;font-size: 14px;color:#1FC48D">您已完成！</span>
                  <router-link :to="{path:'/education/weeksummary'}" style="color: #006699; font-size: 12px; margin-left: 10px;">查看详情>></router-link>
                </div>
              </div>
            </tbody>
          </table>
        </el-tab-pane>
      </el-tabs>
    </div>
    <div v-if="activeUser.roleszh.join(',')==='教师' || activeUser.roleszh.join(',')==='管理员'">
      <el-tabs type="border-card" style="margin-top: 10px;">
        <el-tab-pane label="两周小结">
          <table cellspacing="0" cellpadding="0" width="250px" align="center">
            <tbody>
              <div :key="keyTask">
                <transition name="fade">
                  <el-badge v-if="!taskdate[0]">
                    <span style="margin-left:20px;color:darkgray">数据刷新中，请稍后</span>
                  </el-badge>
                </transition>
                <transition name="fade">
                  <el-badge v-if="uploadTask && taskdate[0]" is-dot>
                    <div>
                      <span style="margin-left:25px;font-size: 13px;line-height:30px"><span style="color:rgb(248, 7, 7);">起始时间：</span>{{ getMyTime((taskdate)[0]) }}</span>
                    </div>
                    <div>
                      <span style="margin-left:25px;font-size: 13px;"><span style="color:rgb(248, 7, 7);">截至时间：</span>{{ getMyTime((taskdate)[1]) }}</span>
                    </div>
                  </el-badge>
                </transition>
                <transition name="fade">
                  <el-badge v-if="!uploadTask && taskdate[0]">
                    <div>
                      <span style="margin-left:25px;font-size: 13px;"><span style="color:rgb(143, 139, 139);">起始时间：</span>{{ getMyTime((taskdate)[0]) }}</span>
                    </div>
                    <div>
                      <span style="margin-left:25px;font-size: 13px;"><span style="color:rgb(143, 139, 139);">截至时间：</span>{{ getMyTime((taskdate)[1]) }}</span>
                    </div>
                  </el-badge>
                </transition>
              </div>
              <div v-loading="loading">
                <div style="margin-top: 10px;">
                  <el-progress
                    v-if="loading === false"
                    :percentage="finishDegree"
                    class="el-progress"
                    :stroke-width="15"
                    :text-inside="true"
                    :format="setProgressText()"
                    :status="setProgressStatus()"
                  />
                </div>
                <div><span style="color: #76bafe;font-size: 12px;margin-left:40px">{{ getProgressItem() }}</span></div>
                <div><router-link :to="{path:'/education/weeksummary'}" style="color: #006699; font-size: 12px; margin-left: 190px;">更多>></router-link></div>
              </div>
            </tbody>
          </table>
        </el-tab-pane>
      </el-tabs>
    </div>
    <el-tabs type="border-card" style="margin-top: 10px;min-height:150px">
      <el-tab-pane label="组会安排">
        <el-table :key="table2" ref="table2" v-loading="nameLoading" :show-header="false" :data="seminarData" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 300px" size="small">
          <el-table-column :show-overflow-tooltip="true">
            <template slot-scope="scope">
              <span>{{ scope.row.title }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="uid" :show-overflow-tooltip="true" width="70%">
            <template slot-scope="scope">
              <span v-if="uidToUser[scope.row.uid]">{{ uidToUser[scope.row.uid].name }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="type" width="100%">
            <template slot-scope="scope">
              <span>{{ scope.row.date.split(' ')[0] }}</span>
            </template>
          </el-table-column>
          <template slot="append">
            <router-link :to="{path:'/academic/seminar'}" style="color: #006699; font-size: 12px; margin-left: 200px;line-height: 30px">更多>></router-link>
          </template>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="参与讨论">
        <el-table :data="selectItemMenu" :show-header="false" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 300px" size="small">
          <el-table-column>
            <template slot-scope="scope">
              <router-link :to="rout(scope.row.id)" style="color: #006699"> {{ scope.row.title }} </router-link>
            </template>
          </el-table-column>
          <template slot="append">
            <router-link :to="{path:'/chatRoom/menu'}" style="color: #006699; font-size: 12px; margin-left: 200px;line-height: 30px">更多>></router-link>
          </template>
        </el-table>
      </el-tab-pane>
    </el-tabs>
    <div v-if="activeUser.roleszh.join(',')==='博士研究生' || activeUser.roleszh.join(',')==='硕士研究生'">
      <el-tabs type="border-card" style="margin-top: 10px;">
        <el-tab-pane label="本月考勤">
          <table cellspacing="0" cellpadding="0" width="100%" align="center">
            <tbody>
              <div class="NormalIndex">
                <div :id="chartId" style="width:100%;min-height:240px;" />
              </div>
              <div>
                <router-link :to="{path:'/attendance/self'}" style="color: #006699; font-size: 12px; margin-left: 200px;">更多>></router-link>
              </div>
            </tbody>
          </table>
        </el-tab-pane>
      </el-tabs>
      <el-tabs type="border-card" style="margin-top: 10px;">
        <el-tab-pane label="毕业进展">
          <table cellspacing="0" cellpadding="0" width="100%" align="center">
            <tbody>
              <div class="block">
                <el-timeline>
                  <el-timeline-item
                    v-for="(train, index) in selfTrain"
                    :key="index"
                    style=""
                    :timestamp="train.time"
                    :icon="train.icon"
                    :color="train.color"
                    :size="train.size"
                    :class="index % 2 != 0 ? 'left-item':''"
                  >
                    <el-button :icon="train.trainType.icon" type="text" size="mini">{{ train.trainType.namezh }}</el-button>
                    <div>
                      <span style="color:red;font-weight:bold">{{ train.trainType.prompt }}</span>
                    </div>
                  </el-timeline-item>
                </el-timeline>
              </div>
              <div>
                <router-link :to="{path:'/education/traininglink'}" style="color: #006699; font-size: 12px; margin-left: 200px;">更多>></router-link>
              </div>
            </tbody>
          </table>
        </el-tab-pane>
      </el-tabs>
    </div>
    <div v-if="activeUser.roleszh.join(',')==='教师' || activeUser.roleszh.join(',')==='管理员'">
      <el-tabs type="border-card" style="margin-top: 10px;">
        <el-tab-pane label="文献综述">
          <div v-for="(teacher, a) in teacherTable" :key="teacher.id">
            <span style="color:rgb(111, 109, 109);font-size:14px;">{{ teacher.teacher }}</span>
            <el-table :data="reviewTable[a]" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
              <el-table-column label="已完成">
                <template slot-scope="scope">
                  <template v-if="scope.$index < allTrainList[0][a][1].length">
                    <el-button icon="el-icon-check" type="text" size="mini">{{ allTrainList[0][a][1][scope.$index] }}</el-button>
                  </template>
                </template>
              </el-table-column>
              <el-table-column label="未完成">
                <template slot-scope="scope">
                  <template v-if="scope.$index < allTrainList[0][a][0].length">
                    <el-button icon="el-icon-time" type="text" size="mini">{{ allTrainList[0][a][0][scope.$index] }}</el-button>
                  </template>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div>
            <router-link :to="{path:'/education/traininglink'}" style="color: #006699; font-size: 12px; margin-left: 190px;">更多>></router-link>
          </div>
        </el-tab-pane>
        <el-tab-pane label="开题报告">
          <div v-for="(teacher, a) in teacherTable" :key="teacher.id">
            <span style="color:rgb(111, 109, 109);font-size:14px">{{ teacher.teacher }}</span>
            <el-table :data="proposalTable[a]" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
              <el-table-column label="已完成">
                <template slot-scope="scope">
                  <template v-if="scope.$index < allTrainList[1][a][1].length">
                    <el-button icon="el-icon-check" type="text" size="mini">{{ allTrainList[1][a][1][scope.$index] }}</el-button>
                  </template>
                </template>
              </el-table-column>
              <el-table-column label="未完成">
                <template slot-scope="scope">
                  <template v-if="scope.$index < allTrainList[1][a][0].length">
                    <el-button icon="el-icon-time" type="text" size="mini">{{ allTrainList[1][a][0][scope.$index] }}</el-button>
                  </template>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div>
            <router-link :to="{path:'/education/traininglink'}" style="color: #006699; font-size: 12px; margin-left: 190px;">更多>></router-link>
          </div>
        </el-tab-pane>
        <el-tab-pane label="毕业论文">
          <div v-for="(teacher, a) in teacherTable" :key="teacher.id">
            <span style="color:rgb(111, 109, 109);font-size:14px">{{ teacher.teacher }}</span>
            <el-table :data="graduateTable[a]" :row-style="{height: '30px'}" :cell-style="{padding: '0'}" stripe style="width: 100%" size="small">
              <el-table-column label="已完成">
                <template slot-scope="scope">
                  <template v-if="scope.$index < allTrainList[2][a][1].length">
                    <el-button icon="el-icon-check" type="text" size="mini">{{ allTrainList[2][a][1][scope.$index] }}</el-button>
                  </template>
                </template>
              </el-table-column>
              <el-table-column label="未完成">
                <template slot-scope="scope">
                  <template v-if="scope.$index < allTrainList[2][a][0].length">
                    <el-button icon="el-icon-time" type="text" size="mini">{{ allTrainList[2][a][0][scope.$index] }}</el-button>
                  </template>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div>
            <router-link :to="{path:'/education/traininglink'}" style="color: #006699; font-size: 12px; margin-left: 190px;">更多>></router-link>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>

import { getChatRoomMenu } from '@/api/chatRoomMenu'
import { getChatRoom } from '@/api/chatRoom'
import { getSemesterTrains, getSelfTrains } from '@/api/training'
import { getStatistics } from '@/api/attendance'
import { getUploadTask, getFiles } from '@/api/upload'
import store from '@/store'

// 引入 echarts
import echarts from 'echarts'
import { fetchImage } from '@/api/image'
// //注册组件
// Vue.prototype.$echarts = echarts

export default {
  name: 'SelfInformation',
  components: { },
  props: {
    user: {
      type: Object,
      default: (value) => {
        return Object
      }
    },
    chartId: {
      type: String,
      default: 'myChart'
    }
  },
  data() {
    return {
      activeUser: { roleszh: [] },
      myChart: '',
      userBlobUrl: '',
      attendanceData: [
        { value: 200, name: '已打卡', itemStyle: '#1FC48D' },
        { value: 0, name: '待打卡', itemStyle: '#6DC8EC' }
      ],
      selectMonthCondition: {
        date: '',
        date2: '',
        dingtalkId: ''
      },
      monthResultData: [],
      selectItemMenu: [],
      chatRoomAllList: [],
      trainTypes: [],
      trainsD: [],
      trainsM: [],
      taskdate: [],
      finishDegree: 0,
      uploadTask: false,
      lastTaskList: [],
      keyTask: 0,
      defaultDate1: 0,
      defaultDate2: 0,
      semesterPlan: 'first',
      allUsers: [],
      studentLists: [],
      table2: 0,
      seminarData: [],
      selectSeminarCondition: {
        uid: '',
        date: '',
        date2: ''
      },
      uidToUser: [],
      selfTrain: [],
      trainTable: [],
      allTrainList: [],
      teacherTable: [],
      reviewTable: [],
      proposalTable: [],
      graduateTable: [],
      loading: true,
      uploadStatus: false,
      selectedUploadTask: {},
      printKeyVisible: false,
      nameLoading: false
    }
  },
  mounted() {
    this.initialize()
  },
  // updated() {
  //   this.$nextTick(() => {
  //     this.drawLine()
  //   })
  // },
  beforeDestroy() {},
  methods: {
    async initialize() {
      this.activeUser = this.user
      await this.getUsers()
      await this.getAttendanceTime()
      await this.handleSeminarSelect()
      await this.getStudentLists()
      await this.getChatRooms()
      await this.getLastTask()
      await this.markSelfTrain()
      await this.handleSelectByCase()
      await this.loadImage(this.activeUser.avatar)
    },
    async getStudentLists() {
      const hasAllUsers = store.getters.alluserflag
      if (!hasAllUsers) {
        await this.$store.dispatch('users/getAllUsersNoPages').then(() => {
          this.allUsers = this.$store.state.users.selectUsersInfo
          for (let i = 0; i < this.allUsers.length; i++) {
            if (this.allUsers[i].roleszh.includes('博士研究生') || this.allUsers[i].roleszh.includes('硕士研究生')) {
              this.studentLists.push(this.allUsers[i])
            }
          }
          // this.getUploadProgress()
          this.loading = false
        }).catch(() => {
        })
      } else {
        this.allUsers = this.$store.state.users.selectUsersInfo
        for (let i = 0; i < this.allUsers.length; i++) {
          if (this.allUsers[i].roleszh.includes('博士研究生') || this.allUsers[i].roleszh.includes('硕士研究生')) {
            this.studentLists.push(this.allUsers[i])
          }
        }
        // this.getUploadProgress()
        this.loading = false
      }
    },
    async getLastTask() {
      await getUploadTask(30).then((response) => {
        this.selectedUploadTask = response.data[0]
        this.defaultDate1 = response.data[0].start
        this.defaultDate2 = response.data[0].end
        this.taskdate[0] = response.data[0].start
        this.taskdate[1] = response.data[0].end
        this.keyTask++
        this.getUploadProgress()
        var curTime = new Date().getTime()
        var TimeArr = this.taskdate
        if (TimeArr) {
          var startTime = TimeArr[0]
          var endTime = TimeArr[1]
          if (curTime >= startTime && curTime <= endTime) {
            this.uploadTask = true
          } else {
            this.uploadTask = false
          }
        } else {
          this.uploadTask = false
        }
      })
    },
    async markSelfTrain() {
      await getSelfTrains().then((res) => {
        this.selfTrain = res.data
        for (let index = 0; index < this.selfTrain.length; index++) {
          if (this.selfTrain[index].status === -2) {
            this.selfTrain[index].color = '#31BC6D'
            this.selfTrain[index].size = 'normal'
            this.selfTrain[index].trainType.icon = 'el-icon-close'
            this.selfTrain[index].trainType.prompt = '请尽快处理并提交'
          } else if (this.selfTrain[index].status === -1) {
            this.selfTrain[index].color = '#31BC6D'
            this.selfTrain[index].trainType.icon = 'el-icon-check'
            this.selfTrain[index].size = 'normal'
          } else if (this.selfTrain[index].status === 0) {
            this.selfTrain[index].color = '#FF9933'
            this.selfTrain[index].size = 'large'
            this.selfTrain[index].trainType.prompt = '请按时完成并提交'
            this.selfTrain[index].trainType.icon = 'el-icon-time'
          } else if (this.selfTrain[index].status === 1) {
            this.selfTrain[index].color = '#FF9933'
            this.selfTrain[index].trainType.icon = 'el-icon-check'
            this.selfTrain[index].size = 'large'
          } else if (this.selfTrain[index].status === 2) {
            this.selfTrain[index].color = '#A1B1B7'
            this.selfTrain[index].size = 'normal'
          }
        }
        if (this.selfTrain.length === 3) {
          this.selfTrain[0].trainType.namezh = '文献综述'
        }
      }).catch(() => {
      })
    },
    async getAttendanceTime() {
      var date = new Date()
      date.setDate(1)
      var firstDay = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
      var month = date.getMonth() + 1
      var year = date.getFullYear()
      var ldate = new Date(year, month, 0)
      var lastDay = ldate.getFullYear() + '-' + (ldate.getMonth() + 1) + '-' + ldate.getDate()
      this.selectMonthCondition.date = firstDay
      this.selectMonthCondition.date2 = lastDay
      this.selectMonthCondition.dingtalkId = this.activeUser.dingtalkId
      const conditionData2 = {
        'condition': this.selectMonthCondition
      }
      getStatistics(null, conditionData2).then((res) => {
        this.monthResultData = res.data
        this.attendanceData[0].value = this.monthResultData[0].totalData
        if (this.monthResultData[0].totalData > 190) {
          this.monthResultData[0].totalData = 190
        }
        this.attendanceData[1].value = 190 - this.monthResultData[0].totalData
        this.drawLine()
      }).catch(() => {
      })
    },
    drawLine() {
      this.myChart = echarts.init(document.getElementById(this.chartId))
      this.myChart.setOption({
        grid: { containLabel: true },
        tooltip: {
          trigger: 'item'
        },
        color: ['#1FC48D', '#6DC8EC'],
        title: {
          text: this.attendanceData[0].value,
          top: 'center',
          left: 'center'
        },
        series: [
          {
            name: '考勤情况',
            type: 'pie',
            radius: ['40%', '60%'],
            avoidLabelOverlap: false,
            center: ['50%', '50%'],
            itemStyle: {
              emphasis: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: 'rgba(0, 0, 0, 0.5)'
              },
              color: function(params) {
                var colorList = ['#1FC48D', '#FF0000']
                return colorList[params.dataIndex]
              }
            },
            data: this.attendanceData
          }
        ]
      })
    },
    async loadImage(url) {
      try {
        if (url.includes('null')) {
          this.userBlobUrl = ''
          return
        }
        await fetchImage(url).then((res) => {
          this.userBlobUrl = URL.createObjectURL(res.data)
        })
      } catch (error) {
        console.error('There has been a problem with your fetch operation:', error)
      }
    },
    async getChatRooms() {
      const conditionData = {
      }
      var select_uid = this.activeUser.id
      var select_item = []
      var select_top_item = []
      var select_bottom_item = []

      await getChatRoomMenu({}).then((res) => {
        this.chatRoomAllList = res.data
      })

      await getChatRoom(conditionData).then((response) => {
        for (let i = 0; i < response.data.length; i++) {
          if (response.data[i].fid === null && response.data[i].uid === select_uid) {
            select_top_item.push(response.data[i])
          }
        }
        for (let i = 0; i < response.data.length; i++) {
          for (let j = 0; j < response.data[i].sons.length; j++) {
            if (response.data[i].sons[j].fid === null && response.data[i].sons[j].uid === select_uid) {
              select_bottom_item.push(response.data[i].sons[j])
            }
          }
        }
        select_item = select_top_item.concat(select_bottom_item)
        for (let i = 0; i < select_item.length; i++) {
          if (!this.selectItemMenu.find(item => item.id === select_item[i].tid)) {
            this.selectItemMenu.push(
              {
                'id': select_item[i].tid,
                'title': this.chatRoomAllList.find(item => item.id === select_item[i].tid).title
              })
          }
        }
      })
    },
    rout(tid) {
      return '/chatRoom/public?indexData=' + tid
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
    getProgressItem() {
      const arr = this.lastTaskList ? this.lastTaskList : []
      const newArr0 = arr.filter(item => item.flag !== '未提交')
      return '已提交：' + newArr0.length + '人，总人数：' + this.studentLists.length + '人'
    },
    setProgressText() {
      const arr = this.lastTaskList ? this.lastTaskList : []
      const newArr0 = arr.filter(item => item.flag !== '未提交')
      return () => {
        return newArr0.length + '/' + this.studentLists.length
      }
    },
    getUploadProgress() {
      const defaultCondition = {
        uid: '',
        type: '两周小结',
        uploadTime: this.getMyTime(this.defaultDate1),
        uploadTime2: this.getMyTime(this.defaultDate2 + 1000 * 60 * 60 * 24 * 7)
      }
      const conditionData = {
        'fileCondition': defaultCondition,
        'currentPage': 1,
        'pageSize': 100
      }
      this.$store.dispatch('files/getFiles', conditionData).then((res) => {
        this.lastTaskList = res
        this.finishDegree = parseInt((this.lastTaskList.length / this.studentLists.length).toFixed(2) * 100)
        if (this.finishDegree >= 100) {
          this.finishDegree = parseInt((this.studentLists.length / this.studentLists.length).toFixed(2) * 100)
        }
      }).catch(() => {
      })
    },
    setProgressStatus() {
      if (this.finishDegree >= 100) {
        return 'success'
      }
    },
    async handleSelectByCase() {
      const getFileCondition = {
        'uid': this.activeUser.id,
        'type': '两周小结',
        'uploadTime': this.getMyTime(this.selectedUploadTask.start),
        'uploadTime2': this.getMyTime(this.selectedUploadTask.deadline)
      }
      const conditionData = {
        'fileCondition': getFileCondition,
        'currentPage': 1,
        'pageSize': 10
      }
      getFiles(null, conditionData).then((res) => {
        if (res.data.rows.length !== 0) {
          this.uploadStatus = true
        } else {
          this.uploadStatus = false
        }
      }).catch(() => {
      })
    },
    getMonday(type, dates) {
      var now = new Date()
      var nowTime = now.getTime()
      var day = now.getDay()
      var longTime = 24 * 60 * 60 * 1000
      var n = longTime * 7 * (dates || 0)
      var dd
      if (type === 's') {
        dd = nowTime - (day - 1) * longTime + n
      }
      if (type === 'e') {
        dd = nowTime + (7 - day) * longTime + n
      }
      dd = new Date(dd)
      var y = dd.getFullYear()
      var m = dd.getMonth() + 1
      var d = dd.getDate()
      m = m < 10 ? '0' + m : m
      d = d < 10 ? '0' + d : d
      day = y + '-' + m + '-' + d
      return day
    },
    handleSeminarSelect() {
      const start = this.getMonday('s', 0)
      const end = this.getMonday('e', 0)
      this.selectSeminarCondition.uid = ''
      this.selectSeminarCondition.date = ''
      this.selectSeminarCondition.date2 = ''
      const conditionData = {
        'seminarCondition': this.selectSeminarCondition
      }
      setTimeout(() => {
        this.$store.dispatch('seminar/getSeminar', conditionData).then(() => {
          if (this.$store.state.seminar.seminarInfo.rows === null) {
            this.$store.state.seminar.seminarInfo.rows = []
          }
          this.seminarData = this.$store.state.seminar.seminarInfo
          this.seminarData = this.seminarData.filter(item => (item.date >= start && item.date <= end))
        }).catch(() => {
        })
      }, 230)
    },
    getPrintKey() {
      this.$confirm('打印机密钥是与打印机链接的唯一凭证，请勿泄露给他人，一旦泄露，我们无法保证您的财产安全', '风险提示', {
        confirmButtonText: '我已知晓',
        cancelButtonText: '暂不获取',
        type: 'warning',
        center: true
      }).then(() => {
        this.printKeyVisible = true
      })
    },
    async getUsers() {
      await this.getAllusers()
    },
    async getAllusers() {
      const hasAllUsers = store.getters.alluserflag
      if (!hasAllUsers) {
        this.$store.dispatch('users/getAllUsersNoPages').then(() => {
          this.uidToUser = store.getters.uidToUser
          this.nameLoading = false
          this.getTrainTable()
        }).catch(() => {})
      } else {
        this.uidToUser = store.getters.uidToUser
        this.nameLoading = false
        this.getTrainTable()
      }
    },
    async getTrainTable() {
      for (let index = 0; index < this.$store.getters.users.length; index++) {
        if (this.$store.getters.users[index].roleszh.includes('教师')) {
          const teachers = []
          teachers.teacher = this.$store.getters.users[index].username + this.$store.getters.users[index].name
          teachers.id = this.$store.getters.users[index].id
          this.teacherTable.push(teachers)
        }
      }
      for (let index = 0; index < 3; index++) {
        const item = []
        for (let b = 0; b < this.teacherTable.length; b++) {
          const item1 = []
          const fin = []
          const unfin = []
          item1.push(fin)
          item1.push(unfin)
          item.push(item1)
        }
        this.allTrainList.push(item)
      }
      await getSemesterTrains().then((res) => {
        this.trainTable = res.data
      }).catch(() => {
      })
      for (let a = 0; a < this.trainTable.length; a++) {
        if (this.trainTable[a].trainType.namezh.includes('第一次文献综述') || this.trainTable[a].trainType.namezh.includes('第二次文献综述')) {
          for (let b = 0; b < this.teacherTable.length; b++) {
            if (this.trainTable[a].user.supervisor === this.teacherTable[b].id) {
              if (this.trainTable[a].status === 0) {
                this.allTrainList[0][b][0].push(this.trainTable[a].user.name)
              } else if (this.trainTable[a].status === 1) {
                this.allTrainList[0][b][1].push(this.trainTable[a].user.name)
              }
            }
          }
        } else if (this.trainTable[a].trainType.namezh.includes('开题报告')) {
          for (let b = 0; b < this.teacherTable.length; b++) {
            if (this.trainTable[a].user.supervisor === this.teacherTable[b].id) {
              if (this.trainTable[a].status === 0) {
                this.allTrainList[1][b][0].push(this.trainTable[a].user.name)
              } else if (this.trainTable[a].status === 1) {
                this.allTrainList[1][b][1].push(this.trainTable[a].user.name)
              }
            }
          }
        } else if (this.trainTable[a].trainType.namezh.includes('毕业论文')) {
          for (let b = 0; b < this.teacherTable.length; b++) {
            if (this.trainTable[a].user.supervisor === this.teacherTable[b].id) {
              if (this.trainTable[a].status === 0) {
                this.allTrainList[2][b][0].push(this.trainTable[a].user.name)
              } else if (this.trainTable[a].status === 1) {
                this.allTrainList[2][b][1].push(this.trainTable[a].user.name)
              }
            }
          }
        }
      }
      for (let index = 0; index < this.teacherTable.length; index++) {
        let reviewTable1 = this.allTrainList[0][index][0]
        if (this.allTrainList[0][index][0].length < this.allTrainList[0][index][1].length) {
          reviewTable1 = this.allTrainList[0][index][1]
        }
        this.reviewTable.push(reviewTable1)
        let proposalTable1 = this.allTrainList[1][index][0]
        if (this.allTrainList[1][index][0].length < this.allTrainList[1][index][1].length) {
          proposalTable1 = this.allTrainList[1][index][1]
        }
        this.proposalTable.push(proposalTable1)
        let graduateTable1 = this.allTrainList[2][index][0]
        if (this.allTrainList[2][index][0].length < this.allTrainList[2][index][1].length) {
          graduateTable1 = this.allTrainList[2][index][1]
        }
        this.graduateTable.push(graduateTable1)
      }
    }
  }
}
</script>

<style lang="scss" scoped>

.el-timeline {
    margin-top: 20px;
    padding-left: 125px;
  }
  .el-timeline-item_wrapper {
    padding-left: 29px;
    .el-timeline-item_timestamp {
      font-size: 16px;
      font-weight: 300;
      color:#99a9bf;
      line-height:28px;
    }
  }
  .left-item > ::v-deep.el-timeline-item__wrapper{
    left: -135px;
  }

</style>
