<template>
  <div style="margin: 20px 20px 0 20px; overflow-y: scroll">
    <div v-if="$store.getters.roles[0] === 'admin'" style="margin: 20px 0 20px 30px">
      <el-button type="primary" icon="el-icon-edit" @click="saveDialogVisible=true">添加已上线功能</el-button>
    </div>
    <el-dialog
      title="添加已上线的功能"
      :visible.sync="saveDialogVisible"
      width="50%"
      :before-close="handleClose"
    >
      <el-form ref="saveContribution" :model="contributionAddForm" :rules="contributionRules">
        <el-form-item label="功能" class="form-update" prop="func">
          <el-input v-model="contributionAddForm.func" autocomplete="off" />
        </el-form-item>
        <el-form-item label="上线时间" class="form-update" prop="time">
          <el-date-picker
            v-model="contributionAddForm.time"
            style="width: 100%"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="选择日期"
            clearable
          />
        </el-form-item>
        <el-form-item label="前端开发人员" class="form-update" prop="front">
          <el-select v-model="selectedFronts" filterable clearable multiple placeholder="请选择" style="width: 100%">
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
        <el-form-item label="后端开发人员" class="form-update" prop="back">
          <el-select v-model="selectedBacks" filterable clearable multiple placeholder="请选择" style="width: 100%">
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
        <el-form-item label="备注" class="form-update" prop="note">
          <el-input v-model="contributionAddForm.note" autocomplete="off" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="saveDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleAdd">确 定</el-button>
      </span>
    </el-dialog>

    <el-dialog
      title="修改已上线的功能"
      :visible.sync="updateDialogVisible"
      width="50%"
      :before-close="handleClose"
    >
      <el-form ref="updateContribution" :model="contributionUpdateForm" :rules="contributionRules">
        <el-form-item label="功能" class="form-update" prop="func">
          <el-input v-model="contributionUpdateForm.func" autocomplete="off" />
        </el-form-item>
        <el-form-item label="上线时间" class="form-update" prop="time">
          <el-date-picker
            v-model="contributionUpdateForm.time"
            style="width: 100%"
            type="date"
            value-format="yyyy-MM-dd"
            placeholder="选择日期"
            clearable
          />
        </el-form-item>
        <el-form-item label="前端开发人员" class="form-update" prop="front">
          <el-select v-model="selectedUpdateFronts" filterable clearable multiple placeholder="请选择" style="width: 100%">
            <el-option-group
              v-for="group in studentLists"
              :key="group.teacher.id"
              :label="group.teacher.username + group.teacher.name"
            >
              <el-option
                v-for="item in group.student"
                :key="item.id"
                :label="item.name"
                :value="item.id.toString()"
              >
                <span style="float: left">{{ item.name }}</span>
                <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh }}</span>
              </el-option>
            </el-option-group>
          </el-select>
        </el-form-item>
        <el-form-item label="后端开发人员" class="form-update" prop="back">
          <el-select v-model="selectedUpdateBacks" filterable clearable multiple placeholder="请选择" style="width: 100%">
            <el-option-group
              v-for="group in studentLists"
              :key="group.teacher.id"
              :label="group.teacher.username + group.teacher.name"
            >
              <el-option
                v-for="item in group.student"
                :key="item.id"
                :label="item.name"
                :value="item.id.toString()"
              >
                <span style="float: left">{{ item.name }}</span>
                <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh }}</span>
              </el-option>
            </el-option-group>
          </el-select>
        </el-form-item>
        <el-form-item label="备注" class="form-update" prop="note">
          <el-input v-model="contributionUpdateForm.note" autocomplete="off" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button @click="updateDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleUpdate">确 定</el-button>
      </span>
    </el-dialog>

    <el-backtop>
      <div
        style="{
        height: 100%;
        width: 100%;
        background-color: #f2f5f6;
        box-shadow: 0 0 6px rgba(0,0,0, .12);
        text-align: center;
        line-height: 40px;
        color: #1989fa;
      }"
      >
        👆
      </div>

    </el-backtop>
    <el-timeline>
      <el-timeline-item v-for="item in contributions" :key="item.id" :timestamp="item.time" placement="top">
        <el-card>
          <div slot="header" class="clearfix">
            <span style="font-size: 20px; font-weight: bold; color: #2563eb">{{ item.func }}</span>
          </div>
          <div v-if="$store.getters.roles[0] === 'admin'">
            <el-button style="float: right; padding: 3px 0; color: red" type="text" @click="handleDelete(item)"> 删除 </el-button>
            <el-button style="float: left; padding: 3px 0" type="text" @click="handleEdit(item)">修改当前功能介绍</el-button>
          </div>
          <el-descriptions title="" :column="3" border>
            <el-descriptions-item label="功能">{{ item.func }}</el-descriptions-item>
            <el-descriptions-item label="前端开发人员">{{ item.front_zh }}</el-descriptions-item>
            <el-descriptions-item label="后端开发人员">{{ item.back_zh }}</el-descriptions-item>
            <el-descriptions-item label="上线时间">{{ item.time }}</el-descriptions-item>
            <el-descriptions-item label="备注">
              {{ item.note }}
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script>
import { deleteContributionByIds, getAllContributions, saveContribution, updateContribution } from '@/api/version'
import { getTeacherList } from '@/api/user'
import store from '@/store'

export default {
  data() {
    return {
      contributions: [],
      isShowGoBottom: true,
      saveDialogVisible: false,
      updateDialogVisible: false,
      contributionAddForm: {},
      contributionUpdateForm: {},
      allUsers: [],
      studentLists: [],
      teacherLists: [],
      selectedFronts: [],
      selectedUpdateFronts: [],
      selectedUpdateBacks: [],
      selectedBacks: [],
      contributionRules: {
        func: [
          { required: true, message: '必填', trigger: 'blur' }
        ],
        // front: [
        //   { required: true, message: '必填', trigger: 'change' }
        // ],
        // back: [
        //   { required: true, message: '必填', trigger: 'change' }
        // ],
        time: [
          { required: true, message: '必填', trigger: 'blur' }
        ],
        note: [
          { required: true, message: '必填', trigger: 'blur' }
        ]
      }
    }
  },
  mounted() {
    this.$alert('感谢所有参与实验室管理系统建设的同学', '鸣谢', {
      confirmButtonText: '确定'
    })
    this.getAllContributions()
    this.getUserLists()
  },
  methods: {
    getAllContributions() {
      const dataToSend = {}
      // dataToSend.currentPage = this.$refs.childPagination.currentPage
      // dataToSend.pageSize = this.$refs.childPagination.pageSize
      // dataToSend.uid = this.selectTrainCondition.uid
      getAllContributions(dataToSend).then(res => {
        this.contributions = res.data
      })
    },
    handleClose(done) {
      this.$confirm('确认关闭？')
        .then(_ => {
          done()
        })
        .catch(_ => {})
    },
    handleAdd() {
      this.$refs.saveContribution.validate((valid) => {
        if (valid) {
          const dataToSend = {}
          dataToSend.func = this.contributionAddForm.func
          dataToSend.front = this.selectedFronts.join(',')
          dataToSend.back = this.selectedBacks.join(',')
          dataToSend.time = this.contributionAddForm.time
          dataToSend.note = this.contributionAddForm.note
          saveContribution(dataToSend).then(() => {
            this.getAllContributions()
          })
          this.saveDialogVisible = false
        }
      })
    },
    handleEdit(data) {
      this.updateDialogVisible = true
      this.selectedUpdateFronts = data.front.split(',')
      this.selectedUpdateBacks = data.back.split(',')
      this.contributionUpdateForm = data
    },
    handleUpdate() {
      this.$refs.updateContribution.validate((valid) => {
        if (valid) {
          const dataToSend = {}
          dataToSend.id = this.contributionUpdateForm.id
          dataToSend.func = this.contributionUpdateForm.func
          dataToSend.front = this.selectedUpdateFronts.join(',')
          dataToSend.back = this.selectedUpdateBacks.join(',')
          dataToSend.time = this.contributionUpdateForm.time
          dataToSend.note = this.contributionUpdateForm.note
          updateContribution(dataToSend).then(() => {
            this.getAllContributions()
          })
          this.updateDialogVisible = false
        }
      })
    },
    handleDelete(data) {
      this.$confirm('此操作将永久删除该文件, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteContributionByIds([data.id]).then(() => {
          this.getAllContributions()
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        })
      })
    },
    getUserLists() {
      getTeacherList().then((res) => {
        this.teacherLists = res.data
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
    }
  }
}
</script>
