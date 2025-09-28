<template>
  <div>
    <div v-if="$store.getters.roles.includes('admin')" style="margin-top: 25px; margin-left: 25px; text-align: center">
      <el-tabs v-model="activeName">
        <el-tab-pane label="学生评价统计" name="student">
          <span> 请选择导师组: </span>
          <el-select v-model="supervisorId" placeholder="请选择导师组" @change="handleSelectGroupResult">
            <el-option v-for="(item, index) in teacherLists?teacherLists:[]" :key="index" :label="item.username + item.name" :value="item.id" />
          </el-select>
          <el-divider />
          <el-table
            :data="groupResult"
            style="width: 100%;text-align: center"
          >
            <el-table-column
              label="姓名"
              width="80px"
            >
              <template slot-scope="scope">
                {{ scope.row.name.content1 }}
              </template>
            </el-table-column>

            <el-table-column
              label="自觉遵守实验室纪律"
            >
              <template slot-scope="scope">
                <el-divider>导师评分</el-divider>
                {{ (scope.row.teacher!== undefined && scope.row.teacher!== null && scope.row.teacher!== '')?scope.row.teacher.grade1:'暂未评价' }}
                <el-divider>学生评分</el-divider>
                {{ (scope.row.student!== undefined && scope.row.student!== null && scope.row.student!== '')?('平均：' + scope.row.student.avg1+ ' 方差：' + scope.row.student.var1 + ' 最高：' + scope.row.student.max1 + ' 最低：' + scope.row.student.min1):'暂未评价' }}
              </template>
            </el-table-column>
            <el-table-column
              label="考勤完成情况"
            >
              <template slot-scope="scope">
                <el-divider>导师评分</el-divider>
                {{ (scope.row.teacher!== undefined && scope.row.teacher!== null && scope.row.teacher!== '')?scope.row.teacher.grade2:'暂未评价' }}
                <el-divider>学生评分</el-divider>
                {{ (scope.row.student!== undefined && scope.row.student!== null && scope.row.student!== '')?('平均：' + scope.row.student.avg2+ ' 方差：' + scope.row.student.var2 + ' 最高：' + scope.row.student.max2 + ' 最低：' + scope.row.student.min2):'暂未评价' }}
              </template>
            </el-table-column>
            <el-table-column
              label="本职工作完成情况"
            >
              <template slot-scope="scope">
                <el-divider>导师评分</el-divider>
                {{ (scope.row.teacher!== undefined && scope.row.teacher!== null && scope.row.teacher!== '')?scope.row.teacher.grade2:'暂未评价' }}
                <el-divider>学生评分</el-divider>
                {{ (scope.row.student!== undefined && scope.row.student!== null && scope.row.student!== '')?('平均：' + scope.row.student.avg3+ ' 方差：' + scope.row.student.var3 + ' 最高：' + scope.row.student.max3 + ' 最低：' + scope.row.student.min3):'暂未评价' }}
              </template>
            </el-table-column>
            <el-table-column
              label="承担实验室公共事务情况"
            >
              <template slot-scope="scope">
                <el-divider>导师评分</el-divider>
                {{ (scope.row.teacher!== undefined && scope.row.teacher!== null && scope.row.teacher!== '')?scope.row.teacher.grade2:'暂未评价' }}
                <el-divider>学生评分</el-divider>
                {{ (scope.row.student!== undefined && scope.row.student!== null && scope.row.student!== '')?('平均：' + scope.row.student.avg4+ ' 方差：' + scope.row.student.var4 + ' 最高：' + scope.row.student.max4 + ' 最低：' + scope.row.student.min4):'暂未评价' }}
              </template>
            </el-table-column>
            <el-table-column
              label="个人科研进展"
            >
              <template slot-scope="scope">
                <el-divider>导师评分</el-divider>
                {{ (scope.row.teacher!== undefined && scope.row.teacher!== null && scope.row.teacher!== '')?scope.row.teacher.grade2:'暂未评价' }}
                <el-divider>学生评分</el-divider>
                {{ (scope.row.student!== undefined && scope.row.student!== null && scope.row.student!== '')?('平均：' + scope.row.student.avg5+ ' 方差：' + scope.row.student.var5 + ' 最高：' + scope.row.student.max5 + ' 最低：' + scope.row.student.min5):'暂未评价' }}
              </template>
            </el-table-column>
            <el-table-column
              label="学术交流互动表现"
            >
              <template slot-scope="scope">
                <el-divider>导师评分</el-divider>
                {{ (scope.row.teacher!== undefined && scope.row.teacher!== null && scope.row.teacher!== '')?scope.row.teacher.grade2:'暂未评价' }}
                <el-divider>学生评分</el-divider>
                {{ (scope.row.student!== undefined && scope.row.student!== null && scope.row.student!== '')?('平均：' + scope.row.student.avg6+ ' 方差：' + scope.row.student.var6 + ' 最高：' + scope.row.student.max6 + ' 最低：' + scope.row.student.min6):'暂未评价' }}
              </template>
            </el-table-column>
            <el-table-column
              label="他/她想对您说"
            >
              <template slot-scope="scope">
                <el-divider>导师评价</el-divider>
                {{ (scope.row.teacher!== undefined && scope.row.teacher!== null && scope.row.teacher!== '')?((scope.row.teacher.note !== '')?scope.row.teacher.note:'暂未评价'):'暂未评价' }}
                <el-divider>学生评价</el-divider>
                {{ (scope.row.student!== undefined && scope.row.student!== null && scope.row.student!== '')?((scope.row.student.notes.length !== 0)?scope.row.student.notes:'暂未评价'):'暂未评价' }}
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="老师评价统计" name="myself">
          <span> 请选择老师: </span>
          <el-select v-model="supervisorId" placeholder="请选择老师" @change="handleSelectTeacherResult">
            <el-option v-for="(item, index) in teacherLists?teacherLists:[]" :key="index" :label="item.username + item.name" :value="item.id" />
          </el-select>
          <el-divider />
          <el-table
            :data="teacherResult.filter((item) => item.note !== null && item.note !== '' && item.note !== undefined)"
            style="width: 100%"
          >
            <el-table-column
              prop="note"
              label="他/她想对您说"
            />
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </div>
    <div v-if="$store.getters.roles.includes('teacher')" style="margin-top: 25px; margin-left: 25px">
      <el-tabs v-model="activeName">
        <el-tab-pane label="评价学生" name="student">
          <el-card style="text-align:center; min-width: 480px; width: 40%; margin: 25px auto">
            <div slot="header" class="clearfix">
              <span style="font-weight: bold; font-size: 26px">评价学生</span>
              <el-divider />
              <span style="float:left; font-size: 13px">注意事项：每一项评分满分为 <span style="color: red; font-weight: bold; font-size: 16px">10分</span>，一旦提交评分，将<span style="color: red; font-weight: bold; font-size: 16px">无法进行更改</span></span>
            </div>
            <el-form v-if="appraiseNeed !== appraiseCount" ref="ruleForm" :model="stuForm" :rules="stuRules" label-width="auto" class="demo-ruleForm">
              <el-form-item label="评价对象" prop="forid">
                <el-select v-model="stuForm.forid" filterable clearable placeholder="请选择" style="width: 280px">
                  <el-option-group
                    v-for="group in appraiseLists"
                    :key="group.teacher.id"
                    :label="group.teacher.username + group.teacher.name"
                  >
                    <el-option
                      v-for="item in group.student"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id"
                      :disabled="item.disable"
                    >
                      <span style="float: left">{{ item.name }}</span>
                      <span style="float: right; color: #8492a6; font-size: 13px">{{ item.note }}</span>
                    </el-option>
                  </el-option-group>
                </el-select>
              </el-form-item>
              <div v-if="stuForm.forid !== $store.getters.supervisor">
                <el-form-item :label="stuForm.content1" prop="grade1">
                  <el-rate
                    v-model="stuForm.grade1"
                    :max="10"
                    show-score
                  />
                </el-form-item>
                <el-form-item :label="stuForm.content2" prop="grade2">
                  <el-rate
                    v-model="stuForm.grade2"
                    :max="10"
                    show-score
                  />
                </el-form-item>
                <el-form-item :label="stuForm.content3" prop="grade3">
                  <el-rate
                    v-model="stuForm.grade3"
                    :max="10"
                    show-score
                  />
                </el-form-item>
                <el-form-item :label="stuForm.content4" prop="grade4">
                  <el-rate
                    v-model="stuForm.grade4"
                    :max="10"
                    show-score
                  />
                </el-form-item>
                <el-form-item :label="stuForm.content5" prop="grade5">
                  <el-rate
                    v-model="stuForm.grade5"
                    :max="10"
                    show-score
                  />
                </el-form-item>
                <el-form-item :label="stuForm.content6" prop="grade6">
                  <el-rate
                    v-model="stuForm.grade6"
                    :max="10"
                    show-score
                  />
                </el-form-item>
              </div>
              <el-form-item label="您想对他说" prop="note">
                <el-input
                  v-model="stuForm.note"
                  type="textarea"
                  :rows="3"
                  placeholder="选填"
                  style="width: 280px"
                />
              </el-form-item>

              <el-form-item>
                <el-button type="primary" @click="handleCommit('ruleForm')">提交评价</el-button>
              </el-form-item>
            </el-form>
            <el-result v-else icon="success" title="您已完成全部互评" />
          </el-card>
        </el-tab-pane>
        <el-tab-pane label="我收到的评价" name="myself">
          <el-card style="margin-top: 20px">
            <div slot="header" class="clearfix">
              <span style="font-weight: bold; font-size: 26px">学生对您的评价</span>
            </div>
            <el-table
              :data="appraiseReceived.filter((item) => item.note !== null && item.note !== '' && item.note !== undefined)"
              style="width: 100%"
            >
              <el-table-column
                prop="note"
                label="他/她想对您说"
              />
            </el-table>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </div>
    <div v-if="$store.getters.roles.includes('master') || $store.getters.roles.includes('doctor')" style="margin-top: 25px; margin-left: 25px">
      <el-tabs v-model="activeName">
        <el-tab-pane label="评价学生与导师" name="student">
          <el-card style="text-align:center; min-width: 480px; width: 40%; margin: 25px auto">
            <div slot="header" class="clearfix">
              <span style="font-weight: bold; font-size: 26px">评价学生与导师</span>
              <el-divider />
              <span style="float:left; font-size: 13px">注意事项：每一项评分满分为 <span style="color: red; font-weight: bold; font-size: 16px">10分</span>，一旦提交评分，将<span style="color: red; font-weight: bold; font-size: 16px">无法进行更改</span>，所有评价将会<span style="color: red; font-weight: bold; font-size: 16px">匿名</span>提交</span>
            </div>
            <el-form v-if="appraiseNeed !== appraiseCount" ref="ruleForm" :model="stuForm" :rules="stuRules" label-width="auto" class="demo-ruleForm">
              <el-form-item label="评价对象" prop="forid">
                <el-select v-model="stuForm.forid" filterable clearable placeholder="请选择" style="width: 280px">
                  <el-option-group
                    v-for="group in appraiseLists"
                    :key="group.teacher.id"
                    :label="group.teacher.username + group.teacher.name"
                  >
                    <el-option
                      v-for="item in group.student"
                      :key="item.id"
                      :label="item.name"
                      :value="item.id"
                      :disabled="item.disable"
                    >
                      <span style="float: left">{{ item.name }}</span>
                      <span style="float: right; color: #8492a6; font-size: 13px">{{ item.note }}</span>
                    </el-option>
                  </el-option-group>
                </el-select>
              </el-form-item>
              <div v-if="stuForm.forid !== $store.getters.supervisor">
                <el-form-item :label="stuForm.content1" prop="grade1">
                  <el-rate
                    v-model="stuForm.grade1"
                    :max="10"
                    show-score
                  />
                </el-form-item>
                <el-form-item :label="stuForm.content2" prop="grade2">
                  <el-rate
                    v-model="stuForm.grade2"
                    :max="10"
                    show-score
                  />
                </el-form-item>
                <el-form-item :label="stuForm.content3" prop="grade3">
                  <el-rate
                    v-model="stuForm.grade3"
                    :max="10"
                    show-score
                  />
                </el-form-item>
                <el-form-item :label="stuForm.content4" prop="grade4">
                  <el-rate
                    v-model="stuForm.grade4"
                    :max="10"
                    show-score
                  />
                </el-form-item>
                <el-form-item :label="stuForm.content5" prop="grade5">
                  <el-rate
                    v-model="stuForm.grade5"
                    :max="10"
                    show-score
                  />
                </el-form-item>
                <el-form-item :label="stuForm.content6" prop="grade6">
                  <el-rate
                    v-model="stuForm.grade6"
                    :max="10"
                    show-score
                  />
                </el-form-item>
              </div>
              <el-form-item label="您想对他说" prop="note">
                <el-input
                  v-model="stuForm.note"
                  type="textarea"
                  :rows="3"
                  placeholder="选填"
                  style="width: 280px"
                />
              </el-form-item>

              <el-form-item>
                <el-button type="primary" @click="handleCommit('ruleForm')">提交评价</el-button>
              </el-form-item>
            </el-form>
            <el-result v-else icon="success" title="您已完成全部互评" />
          </el-card>
        </el-tab-pane>
        <el-tab-pane label="我收到的评价" name="myself">
          <el-card>
            <div slot="header" class="clearfix">
              <span style="font-weight: bold; font-size: 26px">导师对您的评价</span>
            </div>
            <el-table
              :data="appraiseReceived.filter((item) => item.uid === $store.getters.supervisor)"
              style="width: 100%"
            >
              <el-table-column
                type="index"
                width="50"
              />
              <el-table-column
                prop="grade1"
                label="自觉遵守实验室纪律"
              />
              <el-table-column
                prop="grade2"
                label="考勤完成情况"
              />
              <el-table-column
                prop="grade3"
                label="本职工作完成情况"
              />
              <el-table-column
                prop="grade4"
                label="承担实验室公共事务情况"
              />
              <el-table-column
                prop="grade5"
                label="个人科研进展"
              />
              <el-table-column
                prop="grade6"
                label="学术交流互动表现"
              />
              <el-table-column
                prop="note"
                label="他/她想对您说"
              />
            </el-table>
          </el-card>
          <el-card style="margin-top: 20px">
            <div slot="header" class="clearfix">
              <span style="font-weight: bold; font-size: 26px">同学对您的评价</span>
            </div>
            <el-table
              :data="appraiseReceived.filter((item) => item.uid !== $store.getters.supervisor)"
              style="width: 100%"
            >
              <el-table-column
                type="index"
                width="50"
              />
              <el-table-column
                prop="grade1"
                label="自觉遵守实验室纪律"
              />
              <el-table-column
                prop="grade2"
                label="考勤完成情况"
              />
              <el-table-column
                prop="grade3"
                label="本职工作完成情况"
              />
              <el-table-column
                prop="grade4"
                label="承担实验室公共事务情况"
              />
              <el-table-column
                prop="grade5"
                label="个人科研进展"
              />
              <el-table-column
                prop="grade6"
                label="学术交流互动表现"
              />
              <el-table-column
                prop="note"
                label="他/她想对您说"
              />
            </el-table>
          </el-card>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script>
import store from '@/store'
import { getTeacherList } from '@/api/user'
import { getAppraiseByForid, getAppraiseByUid, handleResultGroup, saveAppraise } from '@/api/appraise'

export default {
  name: 'AppraiseForStudent',
  data() {
    return {
      activeName: 'student',
      supervisorId: '',
      allUsers: [],
      studentLists: [],
      teacherLists: [],
      appraiseLists: [],
      appraiseByMe: [],
      appraiseReceived: [],
      appraiseNeed: -1,
      appraiseCount: 0,
      stuRules: {
        forid: [
          { required: true, message: '必选', trigger: 'change' }
        ],
        grade1: [
          { required: true, message: '必选', trigger: 'change' }
        ],
        grade2: [
          { required: true, message: '必选', trigger: 'change' }
        ],
        grade3: [
          { required: true, message: '必选', trigger: 'change' }
        ],
        grade4: [
          { required: true, message: '必选', trigger: 'change' }
        ],
        grade5: [
          { required: true, message: '必选', trigger: 'change' }
        ],
        grade6: [
          { required: true, message: '必选', trigger: 'change' }
        ]
      },
      stuForm: {
        content1: '自觉遵守实验室纪律',
        grade1: null,
        content2: '考勤完成情况',
        grade2: null,
        content3: '本职工作完成情况',
        grade3: null,
        content4: '承担实验室公共事务情况',
        grade4: null,
        content5: '个人科研进展',
        grade5: null,
        content6: '学术交流互动表现',
        grade6: null,
        uid: '',
        forid: '',
        note: ''
      },
      groupResult: [],
      teacherResult: []
    }
  },
  mounted() {
    this.getUserLists()
    this.getAppraiseReceived()
  },
  methods: {
    resetStuForm() {
      this.$refs.ruleForm.resetFields()
    },
    handleSelectGroupResult() {
      handleResultGroup(this.supervisorId).then((res) => {
        this.groupResult = res.data
        console.log('this.groupResult', this.groupResult)
      })
    },
    handleSelectTeacherResult() {
      getAppraiseByForid(this.supervisorId).then((res) => {
        this.teacherResult = res.data
      })
    },
    async getUserLists() {
      await getTeacherList().then((res) => {
        this.teacherLists = res.data
        this.selectedTeacher = this.teacherLists[0].id
        for (let i = 0; i < this.teacherLists.length; i++) {
          this.studentLists.push({ teacher: this.teacherLists[i], student: [] })
        }
        this.getStudentLists()
      }).catch(() => {
      })
    },
    async getAppraiseByMe() {
      getAppraiseByUid(this.$store.getters.id).then((res) => {
        this.appraiseByMe = res.data
        this.handleAppraised()
      })
    },
    async getAppraiseReceived() {
      getAppraiseByForid(this.$store.getters.id).then((res) => {
        this.appraiseReceived = res.data
      })
    },
    commitAppraise() {
      const dataToSend = JSON.parse(JSON.stringify(this.stuForm))
      dataToSend.uid = this.$store.getters.id
      saveAppraise(dataToSend).then(() => {
        this.resetStuForm()
        this.getAppraiseByMe()
      })
    },
    async handleAppraised() {
      this.appraiseCount = 0
      if (this.$store.getters.roles.includes('doctor') || this.$store.getters.roles.includes('master')) {
        this.appraiseLists = JSON.parse(JSON.stringify(this.studentLists.filter((stu) => stu.teacher.id === this.$store.getters.supervisor)))
        this.appraiseLists[0].student.push(this.appraiseLists[0].teacher)
        this.appraiseNeed = this.appraiseLists[0].student.length - 1
      } else if (this.$store.getters.roles.includes('teacher')) {
        this.appraiseLists = JSON.parse(JSON.stringify(this.studentLists.filter((stu) => stu.teacher.id === this.$store.getters.id)))
        this.appraiseNeed = this.appraiseLists[0].student.length
      }
      console.log(this.appraiseNeed)
      for (let i = 0; i < this.appraiseLists[0].student.length; i++) {
        this.appraiseLists[0].student[i].note = '待评价'
        this.appraiseLists[0].student[i].disable = false
      }
      for (let i = 0; i < this.appraiseLists[0].student.length; i++) {
        if (this.appraiseLists[0].student[i].id === this.$store.getters.id) {
          this.appraiseLists[0].student[i].note = '不能评价自己'
          this.appraiseLists[0].student[i].disable = true
        }
        for (let j = 0; j < this.appraiseByMe.length; j++) {
          if (this.appraiseByMe[j].forid === this.appraiseLists[0].student[i].id) {
            this.appraiseLists[0].student[i].note = '已评价'
            this.appraiseLists[0].student[i].disable = true
            this.appraiseCount++
          }
        }
      }
      for (let i = 0; i < this.appraiseLists[0].student.length; i++) {
        if (this.appraiseLists[0].student[i].disable === false) {
          this.stuForm.forid = this.appraiseLists[0].student[i].id
          break
        }
      }
    },
    async getStudentLists() {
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
          this.getAppraiseByMe()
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
        await this.getAppraiseByMe()
      }
    },
    handleCommit(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.$confirm('提交后将无法修改评分, 是否继续?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning'
          }).then(() => {
            this.commitAppraise()
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '提交取消'
            })
          })
        } else {
          this.$message.error('未完整填写评价表单')
        }
      })
    }
  }
}
</script>

<style scoped>

</style>
