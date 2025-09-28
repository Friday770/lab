<template>
  <div class="search">

    <el-drawer
      title=""
      :visible.sync="userCardDialogVisible"
      :with-header="false"
    >
      <user-card :user="showUser" />
    </el-drawer>
    <!--    <el-dialog-->
    <!--      title=""-->
    <!--      :visible.sync="userCardDialogVisible"-->
    <!--      width="35%"-->
    <!--    >-->
    <!--      <user-card :user="showUser" />-->
    <!--    </el-dialog>-->
    <!--添加数据对话框表单-->
    <el-dialog
      title="添加用户"
      :visible.sync="dialogVisible"
      width="900px"
    >
      <!--      <div>-->
      <!--        <UserRegisterForm :other-function="closeUpdateDialog" />-->
      <!--      </div>-->
      <el-form ref="registerForm" status-icon :model="registerUser" :rules="addRules" label-width="80px">
        <el-divider><i class="el-icon-user">基础信息</i></el-divider>

        <el-form-item label="姓名" prop="name" class="info-input-short" label-width="auto">
          <el-input v-model="registerUser.name" placeholder="请输入真实姓名" />
        </el-form-item>

        <el-form-item label="学号/工号" label-width="auto" prop="username" class="info-input-short">
          <el-input v-model="registerUser.username" placeholder="请填写真实的学号/工号" />
        </el-form-item>
        <el-form-item label="密码" prop="password" class="info-input-short" label-width="auto">
          <el-input v-model="registerUser.password" type="password" show-password autocomplete="off" />
        </el-form-item>
        <el-form-item label="确认密码" prop="checkPass" class="info-input-short" label-width="auto">
          <el-input v-model="registerUser.checkPass" type="password" show-password autocomplete="off" />
        </el-form-item>
        <el-form-item v-if="(registerUser.roleId.includes(2) || registerUser.roleId.includes('2'))" label="职称" prop="prank" class="info-input-short" label-width="auto">
          <el-select v-model="registerUser.prank" clearable placeholder="请选择您的职称" style="width: 100%">
            <el-option
              v-for="item in prank"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>
        </el-form-item>
        <el-form-item v-if="(registerUser.roleId.includes('3') || registerUser.roleId.includes('4') || registerUser.roleId.includes(3) || registerUser.roleId.includes(4) || registerUser.roleId.includes('6') || registerUser.roleId.includes('7') || registerUser.roleId.includes(6) || registerUser.roleId.includes(7))" class="info-input-short" label="入学年份" prop="admissionYear" label-width="auto">
          <el-select v-model="registerUser.admissionYear" clearable placeholder="请选择入学年份" style="width: 100%">
            <el-option
              v-for="item in admissionYears"
              :key="item"
              :label="item"
              :value="item"
            />
          </el-select>

        </el-form-item>

        <el-form-item
          v-if="(registerUser.roleId.includes('3') || registerUser.roleId.includes('4') || registerUser.roleId.includes(3) || registerUser.roleId.includes(4) || registerUser.roleId.includes('6') || registerUser.roleId.includes('7') || registerUser.roleId.includes(6) || registerUser.roleId.includes(7))"
          class="info-input-short"
          label="导师"
          prop="supervisor"
          label-width="auto"
        >
          <el-select v-model="registerUser.supervisor" clearable placeholder="请选择导师" style="width: 100%">
            <el-option
              v-for="item in supervisors"
              :key="item.id"
              :label="item.username + item.name"
              :value="item.id"
            />
          </el-select>

        </el-form-item>
        <el-divider><i class="el-icon-user-solid">身份信息<HelpHint content="请谨慎修改身份信息" /></i></el-divider>
        <el-form-item label="身份" prop="roleId" label-width="65px">
          <el-checkbox-group v-model="registerUser.roleId">
            <el-checkbox v-for="item in allRoleType" :key="item.id" :label="item.id" class="radio-input">
              {{ item.namezh }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>

        <el-divider><i class="el-icon-receiving">确认提交</i></el-divider>
        <el-form-item>
          <el-button type="primary" style="margin-right: 20px;width: 30%" @click="onSubmitAddUser('registerForm')">添加</el-button>
          <el-button type="info" style="margin-right: 20px;width: 30%" @click="resetForm('registerForm')">重置</el-button>
          <el-button style="margin-right: 10px;width: 30%" @click="dialogVisible = false">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
    <el-dialog
      title="封禁时间选择"
      :visible.sync="banDialogVisible"
    >
      <div style="text-align: center;margin-top: 30px">
        <el-date-picker
          v-model="banedTime"
          clearable
          type="datetime"
          value-format="yyyy-MM-dd HH:mm:ss"
          format="yyyy-MM-dd HH:mm:ss"
          :picker-options="pickerOptions"
          placeholder="选择日期时间"
        />
      </div>
      <div style="text-align: center;margin-top: 30px">
        <el-button type="primary" style="margin-right: 20px;width: 30%" @click="confirmBan(banedId, banedTime)">确定封禁</el-button>
      </div>
    </el-dialog>
    <!--修改数据对话框表单-->
    <el-dialog
      title="修改用户"
      :visible.sync="updateDialogVisible"
      width="900px"
      @close="closeUpdateDialog"
    >
      <div>
        <UserUpdateForm ref="userUpdateForm" :user="showUser" :get-user="selectByPage" :other-function="closeUpdateDialog" />
      </div>
    </el-dialog>

    <!--查询表单-->
    <el-form :inline="true" :model="userCondition" class="demo-form-inline">
      <el-form-item label="姓名">
        <el-input v-model="userCondition.name" placeholder="请输入姓名" />
      </el-form-item>
      <el-form-item label="身份" style="margin-left: 20px">
        <el-select v-model="userCondition.roleId" placeholder="请选择身份" multiple>
          <el-option v-for="item in allRoleType" :key="item.id" :label="item.namezh" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="封禁" style="margin-left: 20px">
        <el-select v-model="userCondition.baned" placeholder="请选择状态">
          <el-option v-for="item in banStatus" :key="item.id" :label="item.status" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button v-loading.fullscreen.lock="fullscreenLoading" class="filter-item" type="primary" icon="el-icon-search" @click="onSubmit">
          查询
        </el-button>
        <el-button class="filter-item" style="margin-left: 10px;" type="primary" icon="el-icon-plus" @click="handleCreate">
          添加用户
        </el-button>
        <el-button class="filter-item" style="margin-left: 10px;" type="danger" icon="el-icon-minus" @click="deleteSelectedConfirm">
          批量删除
        </el-button>
      </el-form-item>
    </el-form>

    <!--显示数据表单-->
    <el-table
      :data="tableData"
      @selection-change="handleSelectionChange"
    >
      <el-table-column
        type="selection"
        min-width="20px"
      />
      <el-table-column
        type="index"
        align="center"
        min-width="50px"
      />
      <el-table-column
        prop="username"
        label="账号"
        align="center"
        min-width="100px"
      />
      <el-table-column
        prop="name"
        label="姓名"
        align="center"
        min-width="100px"
      />
      <el-table-column
        prop="birthday"
        align="center"
        label="生日"
        min-width="100px"
      />
      <el-table-column
        prop="telephone"
        align="center"
        label="电话"
        min-width="150px"
      />
      <el-table-column
        prop="email"
        align="center"
        label="邮箱"
        min-width="150px"
      />
      <el-table-column
        prop="address"
        align="center"
        label="地址"
        min-width="200px"
      />
      <el-table-column
        prop="role"
        align="center"
        label="角色"
        min-width="100px"
      >
        <template slot-scope="scope">
          <el-tag :type="allRoleColor[scope.row.roleId[0]]">{{ scope.row.roleszh.join(',') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column
        prop="role"
        align="center"
        label="在线状态"
        min-width="200px"
      >
        <template slot-scope="scope">
          <div>
            {{ scope.row.status === 1?'在线':'离线' }}
          </div>
          <div>
            <el-button v-if="scope.row.status === 1" type="text" @click="handleLogout(scope.row)">踢下线</el-button>
          </div>
        </template>
      </el-table-column>
      <el-table-column
        prop="role"
        align="center"
        label="封禁状态"
        min-width="200px"
      >
        <template slot-scope="scope">
          {{ scope.row.baned === 0?'正常':'封禁中，至' + ((scope.row.banedTime === null || scope.row.banedTime === '' || scope.row.banedTime === undefined)?'[永久]':scope.row.banedTime) }}
        </template>
      </el-table-column>
      <el-table-column
        align="center"
        label="操作"
        min-width="400px"
      >
        <template slot-scope="scope">
          <el-button v-if="scope.row.baned === 0" type="danger" @click="handleBan(scope.row)">封禁</el-button>
          <el-button v-if="scope.row.baned === 1" type="success" @click="confirmEraseBan(scope.row)">解禁</el-button>
          <el-button type="success" @click="queryUserDetail(scope.row)">查看详情</el-button>
          <el-button type="primary" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div>
      <MyPagination ref="childPagination" @selectByPage="selectByPage" />
    </div>
  </div>
</template>

<script>

import { ban, eraseBan, getAllRoles, getTeacherList, kickOut } from '@/api/user'

import MyPagination from '@/views/public/MyPagination'
import UserUpdateForm from '@/views/usermanager/components/UserUpdateForm'
import UserCard from '@/views/profile/components/UserCard'
export default {
  components: {
    UserCard,
    UserUpdateForm,
    MyPagination
  },
  data() {
    var checkAge = (rule, value, callback) => {
      if (!value) {
        return callback(new Error('年龄不能为空'))
      }
      setTimeout(() => {
        if (!Number.isInteger(value)) {
          callback(new Error('请输入整数值'))
        } else {
          if (value < 0 || value > 100) {
            callback(new Error('请正确输入年龄'))
          } else {
            callback()
          }
        }
      }, 1000)
    }
    var validatePass = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请输入密码'))
      } else if (value.length < 8) {
        callback(new Error('密码至少为8位'))
      } else if (value.length > 16) {
        callback(new Error('密码至多为16位'))
        // } else if(value.match('\\d') === null || value.match('[a-z]') === null || value.match('[A-Z]') === null ) {
      } else if (value.match('\\d') === null || value.match('[a-zA-Z]') === null) {
        callback(new Error('密码中应至少包含数字和字母两种成分'))
      } else {
        callback()
      }
    }
    var validatePass2 = (rule, value, callback) => {
      if (value === '') {
        callback(new Error('请再次输入密码'))
      } else if (value !== this.registerUser.password) {
        callback(new Error('两次输入密码不一致!'))
      } else {
        callback()
      }
    }

    var validateTelephone = (rule, value, callback) => {
      var reg_phone = /^[1][3,4,5,6,7,8,9][0-9]{9}$/
      if (value === '') {
        callback(new Error('请输入手机号'))
      } else {
        if (!reg_phone.test(value)) {
          callback(new Error('请输入正确的手机号'))
        }
        callback()
      }
    }

    var validateEmail = (rule, value, callback) => {
      var reg_Email = /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      if (value === '') {
        callback(new Error('请输入邮箱'))
      } else {
        if (!reg_Email.test(value)) {
          callback(new Error('请输入正确的邮箱'))
        }
        callback()
      }
    }
    return {
      // loading
      fullscreenLoading: false,
      // 添加数据对话框展示标记位
      userCardDialogVisible: false,
      dialogVisible: false,
      updateDialogVisible: false,
      banDialogVisible: false,
      banedId: '',
      // 复选框选中记录集合
      multipleSelection: [],
      // 被选中的ids
      selectedIds: [],
      allRoleType: [],
      allRoleColor: ['', 'danger', 'warning', 'success', 'primary', 'info', 'info', 'info'],
      prank: ['教授', '副教授', '讲师'],
      banStatus: [{ id: 0, status: '正常' }, { id: 1, status: '封禁' }],
      banedTime: '',
      userCondition: {
        name: '',
        supervisor: '',
        baned: '',
        roleId: []
      },
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() < Date.now() - 86400000
        }
      },
      admissionYears: [],
      supervisors: [],
      tableData: [],
      registerUser: {
        name: '',
        password: '',
        checkPass: '',
        username: '',
        admissionYear: '',
        supervisor: '',
        prank: '',
        roleId: []
      },
      showUser: {
        id: '',
        name: '',
        password: '',
        checkPass: '',
        username: '',
        role: [],
        roleId: [],
        roleszh: [],
        email: '',
        address: '',
        avatar: '',
        telephone: '',
        birthday: '',
        dingtalkId: '',
        admissionYear: '',
        researchInterests: '',
        workplace: '',
        introduction: '',
        prank: ''
      },
      updatePasswordButtonDisabled: false,
      updatePasswordButtonType: 'danger',
      addRules: {
        username: [
          { required: true, message: '请输入学号', trigger: 'blur' },
          { min: 2, max: 12, message: '长度在 2 到 10 个字符', trigger: 'blur' }
        ],
        name: [
          { required: true, message: '请输入姓名', trigger: 'blur' }
        ],
        age: [
          { required: true, trigger: 'blur', validator: checkAge }
        ],
        prank: [
          { required: true, message: '请选择职称', trigger: 'blur' }
        ],
        password: [
          { required: true, trigger: 'blur', validator: validatePass }
        ],
        checkPass: [
          { required: true, trigger: 'blur', validator: validatePass2 }
        ],
        address: [
          { required: true, message: '请输入地址', trigger: 'blur' }
        ],
        supervisor: [
          { required: true, message: '请输入导师', trigger: 'blur' }
        ],
        admissionYear: [
          { required: true, message: '请选择入学年份', trigger: 'blur' }
        ],
        telephone: [
          { required: true, trigger: 'blur', validator: validateTelephone }
        ],
        email: [
          { required: true, trigger: 'blur', validator: validateEmail }
        ],
        roleId: [
          { required: true, message: '请选择身份', trigger: 'blur' }
        ]
      }
    }
  },
  mounted() {
    this.initialize()
  },
  methods: {
    // vue不能输入时，输入框输入后强制更新视图
    change(e) {
      this.$forceUpdate()
    },
    closeUpdateDialog() {
      this.updateDialogVisible = false
      this.$refs.userUpdateForm.updatePasswordButtonDisabled = false
      this.$refs.userUpdateForm.updatePasswordButtonType = 'danger'
      this.$refs.userUpdateForm.updateUser.dynamicItem = []
    },
    // 复选框选中后执行
    handleSelectionChange(val) {
      this.multipleSelection = val
      // console.log(this.multipleSelection)
    },
    handleSizeChange(val) {
      // console.log(`每页 ${val} 条`)
      this.$refs.childPagination.pageSize = val
      this.selectByPage()
    },
    handleCurrentChange(val) {
      // console.log(`当前页: ${val}`)
      this.$refs.childPagination.currentPage = val
      this.selectByPage()
    },
    // 添加
    handleCreate() {
      this.resetTemp()
      this.dialogVisible = true
    },
    handleBan(user) {
      this.banDialogVisible = true
      this.banedId = user.id
    },
    confirmBan(id, time) {
      if (time === null || time === '' || time === undefined) time = ''
      console.log('time：', time)
      ban(id, time).then(() => {
        this.banDialogVisible = false
        this.selectByPage()
      })
    },
    handleLogout(user) {
      kickOut(user.id).then(() => {
        this.selectByPage()
      })
    },
    confirmEraseBan(user) {
      eraseBan(user.id).then(() => {
        this.selectByPage()
      })
    },
    // 提交添加表单
    onSubmitAddUser(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.loading = true
          this.$store.dispatch('user/register', this.registerUser).then(() => {
            this.dialogVisible = false
            this.selectByPage()
            this.loading = false
          }).catch(() => {
            this.loading = false
          })
        } else {
          // console.log('error submit!!')
          return false
        }
      })
    },
    handleUpdate(row) {
      this.updatePasswordButtonDisabled = false
      this.updatePasswordButtonType = 'danger'
      this.resetTemp()
      this.updateDialogVisible = true
      this.showUser = row
    },
    queryUserDetail(row) {
      this.resetTemp()
      this.showUser = row
      this.userCardDialogVisible = true
    },
    getNowYear() {
      const now = new Date()
      const month = now.getMonth()
      const year = now.getFullYear()
      if (month >= 4) {
        for (let i = 0; i < 10; i++) {
          this.admissionYears[i] = year - i + 1
        }
      } else {
        for (let i = 0; i < 10; i++) {
          this.admissionYears[i] = year - i
        }
      }
    },
    async getTeacher() {
      await getTeacherList().then((res) => {
        this.supervisors = res.data
      }).catch(() => {
      })
    },
    resetTemp() {
      this.showUser = {
        id: '',
        name: '',
        password: '',
        checkPass: '',
        username: '',
        role: [],
        roleId: [],
        roleszh: [],
        email: '',
        address: '',
        avatar: '',
        telephone: '',
        supervisor: '',
        admissionYear: '',
        birthday: '',
        dingtalkId: '',
        researchInterests: '',
        workplace: '',
        introduction: ''
      }
    },
    async getallRoleType() {
      await getAllRoles().then((res) => {
        this.allRoleType = res.data
      })
    },
    resetForm(formName) {
      this.$refs[formName].resetFields()
    },
    async initialize() {
      await this.selectByPage()
      await this.getallRoleType()
      await this.getNowYear()
      await this.getTeacher()
    },
    // 查询
    async selectByPage() {
      this.userCondition.supervisor = this.$store.getters.supervisor
      const conditionData = {
        'userCondition': this.userCondition,
        'currentPage': this.$refs.childPagination.currentPage,
        'pageSize': this.$refs.childPagination.pageSize
      }
      await this.$store.dispatch('users/getSelectedUsers', conditionData).then(() => {
        // console.log(this.$store.state.users)
        this.tableData = this.$store.state.users.selectUsersInfo.rows
        this.$refs.childPagination.totalCount = this.$store.state.users.selectUsersInfo.totalCount
        console.log(this.tableData)
      }).catch(() => {
      })
    },
    onSubmit() {
      this.fullscreenLoading = true
      setTimeout(() => {
        this.fullscreenLoading = false
        this.$refs.childPagination.currentPage = 1
        this.selectByPage()
      }, 500)
    },
    // 单条删除
    handleDelete(row) {
      this.$confirm('此操作将永久删除选中的记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.deleteSingle(row.id)
        this.$refs.childPagination.currentPage = 1
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        })
      })
    },
    deleteSingle(id) {
      this.selectedIds = []
      this.selectedIds[0] = id
      this.$store.dispatch('user/delete', this.selectedIds).then(() => {
        this.$refs.childPagination.currentPage = 1
        this.selectByPage()
      }).catch(() => {
      })
    },
    deleteSelectedConfirm() {
      this.$confirm('此操作将永久删除选中的记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$refs.childPagination.currentPage = 1
        this.deleteByIds()
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        })
      })
    },
    deleteByIds(id) {
      if (this.multipleSelection.length > 0) {
        for (let i = 0; i < this.multipleSelection.length; i++) {
          this.selectedIds[i] = this.multipleSelection[i].id
        }
        this.$store.dispatch('user/delete', this.selectedIds).then(() => {
          this.$refs.childPagination.currentPage = 1
          this.selectByPage()
        }).catch(() => {
        })
      } else {
        this.$message({
          type: 'warning',
          message: '您未选中任何记录'
        })
      }
    }
  }
}
</script>

<style>
.search{
  margin-left: 30px;
  margin-top: 30px;
}
</style>
