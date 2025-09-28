<template>
  <el-form ref="registerForm" status-icon :model="user" :rules="addRules" label-width="80px">
    <el-divider v-if="$route.path==='/register'"><i class="el-icon-user">基础信息<HelpHint content="账号username一旦被创建，不能被修改" /></i></el-divider>
    <el-form-item label="姓名" prop="name" style="display:inline-table;width: 48%">
      <el-input v-model="user.name" placeholder="请输入真实姓名" />
    </el-form-item>

    <el-form-item label="学号/工号" label-width="82px" prop="username" style="display:inline-table;width: 48%;margin-left: 4%">
      <el-input v-model="user.username" placeholder="请填写真实的学号/工号" />
    </el-form-item>
    <el-form-item label="密码" prop="password" style="display:inline-table;width: 48%">
      <el-input v-model="user.password" type="password" show-password autocomplete="off" />
    </el-form-item>
    <el-form-item label="确认密码" prop="checkPass" style="display:inline-table;width: 48%;margin-left: 4%">
      <el-input v-model="user.checkPass" type="password" show-password autocomplete="off" />
    </el-form-item>

    <el-divider v-if="$route.path==='/usermanager/users'"><i class="el-icon-user-solid">身份信息<HelpHint content="请谨慎修改身份信息" /></i></el-divider>
    <el-form-item v-if="$route.path==='/usermanager/users'" label="身份" prop="roleId" label-width="65px">
      <el-radio-group v-model="updateUser.roleId">
        <el-radio v-for="item in allRoleType" :key="item.id" :label="item.id" class="radio-input">
          {{ item.namezh }}
        </el-radio>
      </el-radio-group>
    </el-form-item>
    <el-button v-loading.fullscreen.lock="fullscreenLoading" style="margin-top: 12px;" @click="onSubmitRegisterUser('registerForm')">下一步</el-button>
  </el-form>
</template>

<script>

import HelpHint from '@/views/public/HelpHint'
import { register } from '@/api/user'

export default {
  name: 'UserRegisterForm',
  components: {
    HelpHint
  },
  props: {
    fatherFunction: {
      type: Function,
      default: () => {
        return Function
      }
    }
  },
  data() {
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
      } else if (value !== this.user.password) {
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
      registerId: '',
      user: {
        username: '',
        password: '',
        checkPass: '',
        name: '',
        roleId: ''
      },
      fullscreenLoading: false,
      updatePasswordButtonDisabled: false,
      updatePasswordButtonType: 'danger',
      allRoleType: [],
      allRoleColor: ['danger', 'warning', 'success', 'primary', 'info', 'info', 'info', 'info'],
      addRules: {
        username: [
          { required: true, message: '请输入学号', trigger: 'blur' },
          { min: 5, max: 12, message: '长度在 5 到 12 个字符', trigger: 'blur' }
        ],
        name: [
          { required: true, message: '请输入姓名', trigger: 'blur' }
        ],
        birthday: [
          { required: true, message: '请输入出生日期', trigger: 'blur' }
        ],
        // dingtalkId: [
        //   { required: true, message: '请指定钉钉Id', trigger: 'blur'}
        // ],
        password: [
          { required: true, trigger: 'blur', validator: validatePass }
        ],
        checkPass: [
          { required: true, trigger: 'blur', validator: validatePass2 }
        ],
        address: [
          { required: true, message: '请输入地址', trigger: 'blur' }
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

  },
  methods: {
    onSubmitRegisterUser(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.fullscreenLoading = true
          setTimeout(() => {
            this.fullscreenLoading = false
            register(this.user).then(response => {
              this.registerId = response.data.uid
              this.fatherFunction()
            })
          }, 500)
        }
      })
    }
  }
}
</script>

<style scoped>

</style>

<style lang="scss" scoped>
.box-center {
  margin: 0 auto;
  display: table;
}
</style>
