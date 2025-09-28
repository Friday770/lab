<template>
  <el-form ref="updateForm" class="updateForm" status-icon :model="updateUser" :rules="addRules" label-width="80px">
    <div v-if="$route.path==='/register'">
      <el-divider><i class="el-icon-document-checked">注意事项<HelpHint content="请详细阅读注册注意事项" /></i></el-divider>
      <span style="font-size: 18px">1. 如果您的头像看到的空白，请知晓：这是系统的默认头像，请务必上传自己的头像</span>
      <br>
      <div v-show="updateUser.roleId.includes('3') || updateUser.roleId.includes('4') || updateUser.roleId.includes(3) || updateUser.roleId.includes(4)" style="margin-top: 10px">
        <span style="font-size: 18px">2. 如果您是</span><span style="font-size: 25px;color: red">学生</span>，<span style="font-size: 18px">请务必联系管理员</span><span style="font-size: 25px;color: red">链接自己的钉钉ID</span>
      </div>
      <el-divider><i class="el-icon-picture">头像上传<HelpHint content="头像模块独立，一旦上传成功，立即生效" /></i></el-divider>
      <el-form-item label="" prop="avatar" class="box-center">
        <avatar-upload :image="userBlobUrl" :uid="updateUser.id" :get-user="getUser" />
      </el-form-item>
    </div>
    <div v-else>
      <el-divider><i class="el-icon-picture">头像上传<HelpHint content="头像模块独立，一旦上传成功，立即生效" /></i></el-divider>
      <el-row type="flex" justify="center" align="middle" style="position: relative">
        <el-col :xs="24" :sm="24" :lg="24">
          <div>
            <el-form-item label="" prop="avatar" class="box-center">
              <avatar-upload :image="userBlobUrl" :uid="updateUser.id" :get-user="getUser" />
            </el-form-item>
          </div>
        </el-col>
      </el-row>
    </div>
    <el-divider v-if="$route.path==='/usermanager/users'"><i class="el-icon-user">基础信息<HelpHint content="账号username一旦被创建，不能被修改" /></i></el-divider>
    <el-divider v-if="$route.path==='/register'"><i class="el-icon-user">基础信息<HelpHint content="您不能修改自己的账号与钉钉ID，请联系管理员" /></i></el-divider>
    <el-divider v-if="$route.path==='/profile/index'"><i class="el-icon-user">基础信息<HelpHint content="您不能修改自己的账号与钉钉ID，请联系管理员" /></i></el-divider>
    <el-form-item class="info-input-short" label="姓名" prop="name" label-width="auto">
      <el-input v-model="updateUser.name" :disabled="true" />
    </el-form-item>
    <!--  管理员作为非实体人 无需填写生日信息   -->
    <el-form-item class="info-input-short" label="生日" prop="birthday" label-width="auto">
      <el-date-picker
        v-model="updateUser.birthday"
        style="width: 100%"
        type="date"
        :change="updateUser.birthday = stdDate2NormalDate(updateUser.birthday)"
        placeholder="选择日期"
      />
    </el-form-item>

    <el-form-item class="info-input-short" label="账号" prop="username" label-width="auto">
      <el-input v-model="updateUser.username" :disabled="true" />
    </el-form-item>

    <el-form-item v-if="(updateUser.roleId.includes('3') || updateUser.roleId.includes('4') || updateUser.roleId.includes(3) || updateUser.roleId.includes(4) || updateUser.roleId.includes('6') || updateUser.roleId.includes('7') || updateUser.roleId.includes(6) || updateUser.roleId.includes(7) )" class="info-input-short" label="入学年份" prop="admissionYear" label-width="auto">
      <el-select v-model="updateUser.admissionYear" clearable placeholder="请选择入学年份" style="width: 100%">
        <el-option
          v-for="item in admissionYears"
          :key="item"
          :label="item"
          :value="item"
        />
      </el-select>

    </el-form-item>

    <el-form-item
      v-if="(updateUser.roleId.includes('3') || updateUser.roleId.includes('4') || updateUser.roleId.includes(3) || updateUser.roleId.includes(4) || updateUser.roleId.includes('6') || updateUser.roleId.includes('7') || updateUser.roleId.includes(6) || updateUser.roleId.includes(7) )"
      class="info-input-short"
      label="导师"
      prop="supervisor"
      label-width="auto"
    >
      <el-select v-model="updateUser.supervisor" clearable placeholder="请选择导师" style="width: 100%">
        <el-option
          v-for="item in supervisors"
          :key="item.id"
          :label="item.username + item.name"
          :value="item.id"
        />
      </el-select>

    </el-form-item>

    <el-form-item v-if="updateUser.roleId.includes('3') || updateUser.roleId.includes('4') || updateUser.roleId.includes(3) || updateUser.roleId.includes(4)" label="钉钉ID" prop="dingtalkId" class="info-input-short" label-width="auto">
      <el-input v-if="$route.path==='/usermanager/users'" v-model="updateUser.dingtalkId" :disabled="false" />
      <el-input v-else v-model="updateUser.dingtalkId" :disabled="true" />
    </el-form-item>

    <el-form-item label="手机" prop="telephone" class="info-input-short" label-width="auto">
      <el-input v-model="updateUser.telephone" />
    </el-form-item>
    <el-form-item label="邮箱" prop="email" class="info-input-short" label-width="auto">
      <el-input v-model="updateUser.email" />
    </el-form-item>
    <el-form-item v-if="updateUser.roleId.includes(2) || updateUser.roleId.includes('2') " label="职称" prop="rank" class="info-input-short" label-width="auto">
      <el-select v-model="updateUser.rank" clearable placeholder="请选择您的职称" style="width: 100%">
        <el-option
          v-for="item in rank"
          :key="item"
          :label="item"
          :value="item"
        />
      </el-select>
    </el-form-item>
    <el-form-item label="居住地址" prop="address" class="info-input-long" label-width="auto">
      <el-input v-model="updateUser.address" type="textarea" />
    </el-form-item>
    <el-form-item label="自我介绍" prop="introduction" class="info-input-long" label-width="auto">
      <el-input v-model="updateUser.introduction" type="textarea" />
    </el-form-item>
    <el-divider><svg-icon icon-class="guide" />研究方向<HelpHint content="若有多个研究方向，请使用'、'进行分割" /></el-divider>
    <el-form-item label="研究方向" prop="researchInterests" class="info-input-long" label-width="auto">
      <el-input v-model="updateUser.researchInterests" type="textarea" />
    </el-form-item>

    <el-divider v-if="$route.path==='/usermanager/users'"><i class="el-icon-user-solid">身份信息<HelpHint content="请谨慎修改身份信息" /></i></el-divider>
    <el-form-item v-if="$route.path==='/usermanager/users'" label="身份" prop="roleId" label-width="65px">
      <el-checkbox-group v-model="updateUser.roleId">
        <el-checkbox v-for="item in allRoleType" :key="item.id" :label="item.id" class="radio-input">
          {{ item.namezh }}
        </el-checkbox>
      </el-checkbox-group>
    </el-form-item>

    <div
      v-if="updateUser.roleId.includes('6') || updateUser.roleId.includes('7') || updateUser.roleId.includes(6) || updateUser.roleId.includes(7)"
      class="user-education user-bio-section"
    >
      <el-divider><i class="el-icon-user-solid">毕业去向<HelpHint content="只有毕业的学生才会显示毕业去向" /></i></el-divider>
      <el-form-item label="毕业去向" prop="workplace" label-width="auto" class="info-input-long">
        <el-input v-model="updateUser.workplace" type="textarea" />
      </el-form-item>
    </div>

    <div v-show="$route.path!=='/register'">
      <el-divider><i class="el-icon-key">密码修改<HelpHint content="请谨慎修改自己的密码信息" /></i></el-divider>
      <el-popconfirm
        ref="popConfirmUpdatePassword"
        confirm-button-text="确认修改"
        cancel-button-text="暂不修改"
        icon="el-icon-info"
        icon-color="red"
        :title="'您真的要修改'+ updateUser.name +'的密码吗？此操作将会导致之前的密码失效'"
        @confirm="addPasswordDomain"
      >
        <el-button slot="reference" ref="clickUpdatePassword" :type="updatePasswordButtonType" style="width: 100%" :disabled="updatePasswordButtonDisabled">修改密码</el-button>
      </el-popconfirm>
      <div v-for="(item, index) in updateUser.dynamicItem" :key="item.key" style="width: 100%;margin-top: 30px">
        <el-form-item
          label="密码"
          :prop="'dynamicItem.' + index + '.password'"
          :rules="DynamicPasswordRules.password"
        >
          <el-input v-model="item.password" type="password" style="width: 92%" @input="change($event)" />
        <!--            <el-input v-model="item.password" type="password" style="width: 92%" />-->
        </el-form-item>

        <el-form-item
          label="确认密码"
          :prop="'dynamicItem.' + index + '.checkPass'"
          :rules="DynamicPasswordRules.checkPass"
        >
          <el-input v-model="item.checkPass" type="password" style="width: 92%" @input="change($event)" />
          <!--            <el-input v-model="item.checkPass" type="password" style="width: 92%" />-->
          <i class="el-icon-delete" style="margin-left: 10px" @click="deleteUpdatePassword(item)" />
        </el-form-item>
      </div>
    </div>
    <el-divider v-if="this.$route.path!=='/register'"><i class="el-icon-upload">确认提交</i></el-divider>
    <el-form-item>
      <el-button v-if="this.$route.path==='/profile/index'" v-loading.fullscreen.lock="fullscreenLoading" type="primary" style="width:45%; display:block;margin:0 auto" @click="onSubmitUpdateUser('updateForm')">修改</el-button>
      <el-button v-if="this.$route.path==='/register'" v-loading.fullscreen.lock="fullscreenLoading" type="primary" style="width:45%; display:block;margin:0 auto" @click="onSubmitUpdateUser('updateForm')">提交信息</el-button>

      <div style="text-align: center">
        <el-button v-if="this.$route.path==='/usermanager/users'" v-loading.fullscreen.lock="fullscreenLoading" type="primary" style="width:45%; display:inline-block;" @click="onSubmitUpdateUser('updateForm')">修改</el-button>
        <el-button v-if="this.$route.path==='/usermanager/users'" style="width:45%; display:inline-block;" @click="OtherFunction()">取消</el-button>
      </div>
      <!--      <el-button style="width: 45%" v-if="this.$route.path==='/profile/index'" @click="$refs['updateForm'].clearValidate()">重置</el-button>-->
    </el-form-item>
  </el-form>
</template>

<script>

import { getAllRoles, getTeacherList } from '@/api/user'

import HelpHint from '@/views/public/HelpHint'
import AvatarUpload from '@/views/usermanager/components/AvatarUpload'
import { fetchImage } from '@/api/image'

export default {
  name: 'UserUpdateForm',
  components: {
    AvatarUpload,
    HelpHint
  },
  props: {
    user: {
      type: Object,
      require: true,
      default: () => {
        return {
          id: '',
          username: '',
          password: '',
          checkPass: '',
          avatar: '',
          name: '',
          birthday: '',
          address: '',
          researchInterests: '',
          introduction: '',
          workplace: '',
          dingtalkId: '',
          telephone: '',
          admissionYear: '',
          email: '',
          rank: '',
          role: [],
          roleId: [],
          roleszh: []
        }
      }
    },
    getUser: {
      type: Function,
      default: () => {
        return Function
      }
    },
    // eslint-disable-next-line vue/prop-name-casing
    OtherFunction: {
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
      } else if (value !== this.updateUser.password) {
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
      admissionYears: [],
      supervisors: [],
      rank: ['教授', '副教授', '讲师'],
      updateUser: {
        id: this.user.id,
        username: this.user.username,
        password: this.user.password,
        checkPass: this.user.checkPass,
        avatar: this.user.avatar,
        name: this.user.name,
        birthday: this.user.birthday,
        address: this.user.address,
        researchInterests: this.user.researchInterests,
        introduction: this.user.introduction,
        workplace: this.user.workplace,
        dingtalkId: this.user.dingtalkId,
        telephone: this.user.telephone,
        supervisor: this.user.supervisor,
        admissionYear: this.user.admissionYear,
        email: this.user.email,
        roleId: this.user.roleId,
        rank: this.user.rank,
        dynamicItem: []
      },
      userBlobUrl: '',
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
        supervisor: [
          { required: true, message: '请输入导师', trigger: 'blur' }
        ],
        rank: [
          { required: true, message: '请输入职称', trigger: 'blur' }
        ],
        // dingtalkId: [
        //   { required: true, message: '请指定钉钉ID', trigger: 'blur' }
        // ],
        admissionYear: [
          { required: true, message: '请选择入学年份', trigger: 'blur' }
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
        telephone: [
          { required: true, trigger: 'blur', validator: validateTelephone }
        ],
        email: [
          { required: true, trigger: 'blur', validator: validateEmail }
        ],
        roleId: [
          { required: true, message: '请选择身份', trigger: 'blur' }
        ]
      },
      // 新增表单的验证规则
      DynamicPasswordRules: {
        password: [
          // { required: true, message: '密码不能为空', trigger: 'blur' },
          {
            validator: (rule, value, callback) => {
              if (this.updateUser.dynamicItem[0].password === '') {
                callback(new Error('请输入密码'))
              } else if (this.updateUser.dynamicItem[0].password.length < 8) {
                callback(new Error('密码至少为8位'))
              } else if (this.updateUser.dynamicItem[0].password.length > 16) {
                callback(new Error('密码至多为16位'))
                // } else if(value.match('\\d') === null || value.match('[a-z]') === null || value.match('[A-Z]') === null ) {
              } else if (this.updateUser.dynamicItem[0].password.match('\\d') === null || this.updateUser.dynamicItem[0].password.match('[a-zA-Z]') === null) {
                callback(new Error('密码中应至少包含数字和字母两种成分'))
              } else {
                callback()
              }
            },
            trigger: 'blur'
          }
        ],
        checkPass: [
          {
            validator: (rule, value, callback) => {
              if (this.updateUser.dynamicItem[0].checkPass !== this.updateUser.dynamicItem[0].password) {
                callback(new Error('两次密码输入不一致'))
              } else {
                callback()
              }
            },
            trigger: 'blur'
          }
        ]
      }
    }
  },
  watch: {
    user: {
      handler() {
        this.getUpdateUser()
        this.loadImage(this.updateUser.avatar)
      },
      immediate: true
    }
  },
  mounted() {
    this.getNowYear()
    this.getUpdateUser()
    this.getTeacher()
    this.getallRoleType()
  },
  methods: {
    async initialize() {
      await this.getNowYear()
      await this.getUpdateUser()
      await this.getTeacher()
    },
    async getTeacher() {
      await getTeacherList().then((res) => {
        this.supervisors = res.data
      }).catch(() => {
      })
    },
    async getallRoleType() {
      await getAllRoles().then((res) => {
        this.allRoleType = res.data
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
    getUpdateUser() {
      this.updateUser = {
        id: this.user.id,
        username: this.user.username,
        password: this.user.password,
        checkPass: this.user.checkPass,
        avatar: this.user.avatar,
        name: this.user.name,
        birthday: this.user.birthday,
        address: this.user.address,
        researchInterests: this.user.researchInterests,
        introduction: this.user.introduction,
        workplace: this.user.workplace,
        dingtalkId: this.user.dingtalkId,
        telephone: this.user.telephone,
        supervisor: this.user.supervisor,
        admissionYear: this.user.admissionYear,
        email: this.user.email,
        roleId: this.user.roleId,
        rank: this.user.rank,
        dynamicItem: []
      }
      console.log('this.updateUser: ', this.updateUser)
    },
    change(e) {
      this.$forceUpdate()
    },
    addPasswordDomain() {
      this.updateUser.dynamicItem = []
      this.updateUser.dynamicItem.push({
        password: '',
        checkPass: '',
        key: Date.now()
      })
      this.updatePasswordButtonDisabled = true
      this.updatePasswordButtonType = 'success'
    },
    deleteUpdatePassword(item) {
      var index = this.updateUser.dynamicItem.indexOf(item)
      if (index !== -1) {
        this.updateUser.dynamicItem.splice(index, 1)
        this.$forceUpdate()
        this.updatePasswordButtonDisabled = false
        this.updatePasswordButtonType = 'danger'
      }
    },
    stdDate2NormalDate(std_date) {
      const date = new Date(std_date)
      const Y = date.getFullYear() + '-'
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate())
      return Y + M + D
    },
    getNowYear() {
      const now = new Date()
      const month = now.getMonth()
      const year = now.getFullYear()
      if (month >= 8) {
        for (let i = 0; i < 10; i++) {
          this.admissionYears[i] = year - i
        }
      } else {
        for (let i = 0; i < 10; i++) {
          this.admissionYears[i] = year - i - 1
        }
      }
    },
    onSubmitUpdateUser(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          this.fullscreenLoading = true
          setTimeout(() => {
            this.fullscreenLoading = false
            if (this.updateUser.dynamicItem !== undefined && this.updateUser.dynamicItem.length > 0) {
              this.updateUser.password = this.updateUser.dynamicItem[0].password
            } else {
              this.updateUser.password = ''
            }
            if (this.$route.path === '/profile/index') {
              this.updateUser.roleId = null
            }
            const updateUser = {}
            for (const key in this.updateUser) {
              if (key === 'roleszh' || key === 'roles' || key === 'allResearchInterests') continue
              updateUser[key] = this.updateUser[key]
            }
            updateUser.avatar = null
            this.$store.dispatch('user/update', updateUser).then((response) => {
              this.updatePasswordButtonDisabled = false
              this.updatePasswordButtonType = 'danger'
              if (this.$route.path === '/profile/index') {
                this.$store.dispatch('user/getInfo', localStorage.getItem('selectedRole')).then((res) => {
                  this.getUser()
                  this.OtherFunction()
                })
              } else {
                this.getUser()
                this.OtherFunction()
              }
            }).catch(() => {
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

<style lang="scss">
.updateForm {
  min-width: 500px
}
.info-input-short {
  display: inline-block;
  margin-left: 2%;
  margin-right: 2%;
  width: 46%;
}
.info-input-long {
  margin-left: 2%;
  margin-right: 2%;
  width: 96%;
}
.radio-input {
  margin-bottom: 10px;
  margin-left: 0.5%;
  margin-right: 0.5%;
  width: 10%;
}
.box-center {
margin: 0 auto;
display: table;
}
.el-form-item__content {
  margin-left: 0px !important;
}
</style>
