<template>
  <div>
    <el-dialog title="添加活动" :visible.sync="dialogVisible" width="30%">
      <el-form ref="ruleForm" :model="activityForm" :rules="rules" label-width="100px" class="demo-ruleForm">
        <el-form-item label="活动名称" prop="activity">
          <el-input v-model="activityForm.activity" />
        </el-form-item>
        <el-form-item label="活动时间" required>
          <el-form-item prop="date">
            <el-input v-model="activityForm.date" style="width: 100%;" disabled />
          </el-form-item>
        </el-form-item>
        <el-form-item label="活动地点" prop="location">
          <el-input v-model="activityForm.location" type="textarea" />
        </el-form-item>
        <el-form-item label="活动小组" prop="teachers">
          <el-checkbox-group v-model="activityForm.teachers">
            <el-checkbox v-for="teacher in teachers" :key="teacher.id" :label="teacher.id">
              {{ teacher.name }}老师组
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="活动负责人" prop="principal">
          <el-input v-model="activityForm.principal" />
        </el-form-item>
        <el-form-item label="活动类型" prop="tid">
          <el-radio-group v-model="activityForm.tid">
            <el-radio label="1">学术活动</el-radio>
            <el-radio label="2">体育活动</el-radio>
            <el-radio label="3">团建活动</el-radio>
            <el-radio label="4">其他活动</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitForm('ruleForm')">立即创建</el-button>
          <el-button @click="resetForm('ruleForm')">重置</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
    <el-dialog title="修改活动" :visible.sync="dialogChangeVisible" width="30%">
      <el-form ref="changeForm" :model="activityForm" :rules="rules" label-width="100px" class="demo-ruleForm">
        <el-form-item label="活动名称" prop="activity">
          <el-input v-model="activityForm.activity" />
        </el-form-item>
        <el-form-item label="活动时间" required>
          <el-form-item prop="date">
            <el-input v-model="activityForm.date" style="width: 100%;" />
          </el-form-item>
        </el-form-item>
        <el-form-item label="活动地点" prop="location">
          <el-input v-model="activityForm.location" type="textarea" />
        </el-form-item>
        <el-form-item label="活动小组" prop="teachers">
          <el-checkbox-group v-model="activityForm.teachers">
            <el-checkbox v-for="teacher in teachers" :key="teacher.id" :label="teacher.id">
              {{ teacher.username + teacher.name }}老师组
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="活动负责人" prop="principal">
          <el-input v-model="activityForm.principal" />
        </el-form-item>
        <el-form-item label="活动类型" prop="tid">
          <el-radio-group v-model="activityForm.tid">
            <el-radio label="1">学术活动</el-radio>
            <el-radio label="2">体育活动</el-radio>
            <el-radio label="3">团建活动</el-radio>
            <el-radio label="4">其他活动</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitChange('changeForm')">立即修改</el-button>
          <!--          <el-button @click="resetForm('ruleForm')">重置</el-button>-->
        </el-form-item>
      </el-form>
    </el-dialog>
    <el-drawer title="当日活动详情" :visible.sync="drawerVisible" :with-header="true" shadow="always">

      <el-card v-for="item in drawerData" :key="item.id" style="width: 90%;margin-left: 5%;margin-top: 5%">
        <div slot="header" class="clearfix">
          <span>{{ item.activity }}</span>
        </div>
        <!--      <div v-if="activeUserRole.includes('admin')" slot="header" class="clearfix">-->
        <div slot="header" class="clearfix">
          <el-button style="float: right; padding: 3px 0" type="text" @click="handleChange(item)">修改活动</el-button>
        </div>
        <div style="text-align: center">
          <el-divider><i class="el-icon-magic-stick">活动名称</i></el-divider>
          <span style="color: red;font-weight: bold">{{ item.activity }}</span>
          <el-divider><i class="el-icon-time">活动时间</i></el-divider>
          <span style="color: blue">{{ item.date }}</span>
          <el-divider><i class="el-icon-location">活动地点</i></el-divider>
          <span style="color: green">{{ item.location }}</span>
          <el-divider><i class="el-icon-user">活动小组</i></el-divider>
          <span style="color: deepskyblue">{{ getTeachersName(item.teachers) }}</span> 老师组
          <el-divider><i class="el-icon-user-solid">活动负责人</i></el-divider>
          <span style="color: lightsalmon">{{ item.principal }}</span>
          <el-divider><i class="el-icon-sugar">活动类型</i></el-divider>
          <span style="color: rebeccapurple">{{ ActivityType[activityType[item.tid].name].CNH_type }}</span>
        </div>
      </el-card>
      <div v-if="drawerData.length===0 || drawerData === undefined || drawerData === null" style="text-align: center">
        <span style="color: red;font-weight: bold;font-size: 25px">当日暂未安排活动</span>
      </div>

    </el-drawer>

    <el-calendar id="calendar" v-model="value" style="font-size: 12px; padding: 10px;">
      <!-- 这里使用的是 2.5 slot 语法，对于新项目请使用 2.6 slot 语法-->
      <template slot="dateCell" slot-scope="{date, data}">
        <div style="text-align: center;">
          <span>{{ data.day.split('-').slice(1).join('-') }}</span>
          <div>
            <el-button v-if="data.isSelected && activeUserRole.includes('admin')" type="text" size="mini" @click="modifyCalendar(data)">添加</el-button>
            <el-button v-if="data.isSelected" type="text" size="mini" @click="activityDetail(data)">查看</el-button>
          </div>
        </div>
        <div v-for="(item,index) in calendarData" :key="index">
          <div v-if="item.date === data.day">
            <!-- <el-badge is-dot class="item" size="mini">
              <el-button size="mini" closable :type="ActivityType[activityType[item.tid].name].tag_type" >活动</el-button>
            </el-badge> -->
            <el-tag v-if="activeUserRole.includes('admin')" size="mini" closable :type="ActivityType[activityType[item.tid].name].tag_type" @close="deleteEvent(item)">活动</el-tag>
            <el-tag v-if="!activeUserRole.includes('admin')" size="mini" :type="ActivityType[activityType[item.tid].name].tag_type">活动</el-tag>
          </div>
        </div>
      </template>
    </el-calendar>
  </div>
</template>

<script>
import { deleteActivities, getActivityType, updateActivities } from '@/api/activities'

const ActivityType = {
  academic: { tag_type: 'danger', CNH_type: '学术活动' },
  sports: { tag_type: 'success', CNH_type: '体育活动' },
  teamBuilding: { tag_type: 'warning', CNH_type: '团建活动' },
  others: { tag_type: 'info', CNH_type: '其他活动' }
}

import store from '@/store'
export default {
  name: 'Calendar',
  props: {
    activityData: {
      type: Array,
      default: () => {
        return []
      }
    }
  },
  data() {
    return {
      ActivityType,
      selectedActivity: {},
      activityType: {},
      activeUserRole: '',
      teachers: [],
      dialogVisible: false,
      dialogChangeVisible: false,
      drawerVisible: false,
      calendarData: [],
      drawerData: [],
      value: new Date(),

      activityForm: {
        id: '',
        activity: '',
        date: '',
        tid: '',
        location: '',
        teachers: [],
        principal: ''
      },
      activityPost: {
        id: '',
        activity: '',
        date: '',
        tid: '',
        location: '',
        teachers: '',
        principal: ''
      },
      activityQuery: {
        id: '',
        activity: '',
        date: '',
        date2: '',
        type: '',
        location: '',
        teachers: '',
        principal: ''
      },
      rules: {
        activity: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
        date: [{ required: true, message: '请输入活动时间', trigger: 'blur' }],
        type: [{ required: true, message: '请选择活动类型', trigger: 'change' }],
        teachers: [{ type: 'array', required: true, message: '请至少选择一个活动小组', trigger: 'change' }],
        principal: [{ required: true, message: '请填写活动负责人', trigger: 'change' }],
        location: [{ required: true, message: '请填写活动地点', trigger: 'blur' }]
      }
    }
  },
  mounted() {
    this.initialize()
  },
  methods: {
    async initialize() {
      await this.getAllActivityType()
      await this.getActiveUserSupervisor()
      await this.getTeachers()
      await this.getMyActivities()
    },
    handleChange(data) {
      this.dialogChangeVisible = true
      this.activityForm = JSON.parse(JSON.stringify(data))
      let teachers = []
      teachers = this.activityForm.teachers.split(',')
      for (let i = 0; i < teachers.length; i++) {
        teachers[i] = parseInt(teachers[i])
      }
      this.activityForm.teachers = teachers
      this.activityForm.tid = this.activityForm.tid + ''
      this.selectedActivity = data
    },
    getTeachersName(teachersId) {
      teachersId = teachersId.split(',')
      for (let i = 0; i < teachersId.length; i++) {
        teachersId[i] = this.$store.getters.uidToUser[parseInt(teachersId[i])].name
      }
      teachersId = teachersId.join(',')
      return teachersId
    },
    async getAllActivityType() {
      await getActivityType()
        .then(res => {
          for (let i = 0; i < res.data.length; i++) {
            this.activityType[res.data[i].id] = res.data[i]
          }
        })
        .catch(() => {})
    },
    async getActiveUserSupervisor() {
      this.activeUserRole = store.getters.roles
      this.activityQuery.teachers = store.getters.supervisor
    },
    async getMyActivities() {
      const hasActivities = store.getters.activities && store.getters.activities.length > 0
      if (hasActivities) {
        this.calendarData = store.getters.activities
      } else {
        await this.$store
          .dispatch('activities/getActivities', this.activityQuery)
          .then(response => {
            this.calendarData = response
          })
          .catch(() => {})
      }
    },
    async getTeachers() {
      const hasAllUsers = store.getters.alluserflag
      if (!hasAllUsers) {
        await this.$store
          .dispatch('users/getAllUsersNoPages')
          .then(() => {
            this.allUsers = this.$store.state.users.selectUsersInfo
            for (let i = 0; i < this.allUsers.length; i++) {
              if (this.allUsers[i].roleszh.includes('教师')) {
                this.teachers.push(this.allUsers[i])
              }
            }
          })
          .catch(() => {})
      } else {
        this.allUsers = this.$store.state.users.selectUsersInfo
        for (let i = 0; i < this.allUsers.length; i++) {
          if (this.allUsers[i].roleszh.includes('教师')) {
            this.teachers.push(this.allUsers[i])
          }
        }
      }
    },
    submitForm(formName) {
      this.$refs[formName].validate(valid => {
        if (valid) {
          this.activityPost.id = this.activityForm.id
          this.activityPost.activity = this.activityForm.activity
          this.activityPost.date = this.activityForm.date
          this.activityPost.tid = this.activityForm.tid
          this.activityPost.location = this.activityForm.location
          this.activityPost.teachers = this.activityForm.teachers
          this.activityPost.principal = this.activityForm.principal
          this.activityPost.teachers = this.activityPost.teachers.join(',')
          this.$store
            .dispatch('activities/saveActivities', this.activityPost)
            .then(response => {
              this.activityPost.id = response.data
              const newAdd = JSON.parse(JSON.stringify(this.activityPost)) // 深拷贝
              store.getters.activities.push(newAdd)
              this.calendarData = store.getters.activities
              this.resetForm(formName)
              this.dialogVisible = false
            })
            .catch(() => {})
        } else {
          return false
        }
      })
    },
    submitChange(formName) {
      this.$refs[formName].validate(valid => {
        if (valid) {
          this.dialogChangeVisible = false
          this.drawerVisible = false
          this.activityPost.id = this.activityForm.id
          this.activityPost.activity = this.activityForm.activity
          this.activityPost.date = this.activityForm.date
          this.activityPost.tid = this.activityForm.tid
          this.activityPost.location = this.activityForm.location
          this.activityPost.teachers = this.activityForm.teachers
          this.activityPost.principal = this.activityForm.principal
          this.activityPost.teachers = this.activityPost.teachers.join(',')
          updateActivities(null, this.activityPost)
            .then(response => {
              const newAdd = JSON.parse(JSON.stringify(this.activityPost)) // 深拷贝
              for (let i = 0; i < this.$store.getters.activities.length; i++) {
                if (this.$store.getters.activities[i].id === this.selectedActivity.id) {
                  store.getters.activities.splice(i, 1)
                }
              }
              store.getters.activities.push(newAdd)
              this.calendarData = store.getters.activities
              this.resetForm(formName)
              this.dialogVisible = false
            })
            .catch(() => {})
        } else {
          return false
        }
      })
    },
    resetForm(formName) {
      this.$refs[formName].resetFields()
    },
    modifyCalendar(data) {
      this.dialogVisible = true
      this.activityForm.date = data.day
    },
    activityDetail(data) {
      var drawers = []
      store.getters.activities.forEach(function(items, index, arr) {
        if (items.date === data.day) {
          const drawer = JSON.parse(JSON.stringify(items))
          drawers.push(drawer)
        }
      })
      this.drawerData = drawers
      this.drawerVisible = true
    },
    deleteEvent(item) {
      this.$confirm('此操作将永久删除该活动, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => {
          deleteActivities(item.id)
            .then(res => {
              store.getters.activities.forEach(function(items, index, arr) {
                if (items.id === item.id) {
                  arr.splice(index, 1)
                }
              })
            })
            .catch(() => {})
        })
        .catch(() => {
          this.$message({
            type: 'info',
            message: '已取消删除'
          })
        })
    }
  }
}
</script>

<style>
.calendar-day {
  text-align: center;
  color: #202535;
  line-height: 30px;
  font-size: 12px;
}
.is-selected {
  color: #1989fa;
}
.tooltip {
  font-size: 13px;
  color: red;
}
#calendar .el-button-group > .el-button:not(:first-child):not(:last-child):after {
  content: '当月';
}
</style>

<style>
.el-calendar-table .el-calendar-day {
  /* min-height: 60px; */
  height: 77px;
  text-align: left;
}
</style>
