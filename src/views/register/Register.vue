<template>
  <div style="width: 70%;position: absolute;top:10%;left:15%">
    <el-steps :active="active" finish-status="success">
      <el-step title="账号注册" />
      <el-step title="完善基本信息" />
      <el-step title="完成" />
    </el-steps>
    <div>
      <UserRegisterForm v-if="active===0" ref="register" :father-function="next" />
      <UserUpdateForm v-if="active===1" ref="update" :user="user" :other-function="next" />
      <el-result v-if="active===2" icon="success" title="注册完成" sub-title="如果您是学生，请联系管理员绑定您的钉钉ID！">
        <template slot="extra">
          <el-button type="primary" size="medium" @click="gotoLogin">前往登录界面</el-button>
        </template>
      </el-result>
      <img v-if="active===2" :src="ewizardClap" class="pan-img">
    </div>
  </div>
</template>

<script>
import UserRegisterForm from '@/views/usermanager/components/UserRegisterForm'
import UserUpdateForm from '@/views/usermanager/components/UserUpdateForm'
export default {
  components: { UserUpdateForm, UserRegisterForm },
  data() {
    return {
      ewizardClap: 'https://wpimg.wallstcn.com/007ef517-bafd-4066-aae4-6883632d9646',
      active: 0,
      openToAll: false,
      user: {
        id: undefined,
        username: '',
        password: '',
        checkPass: '',
        avatar: '',
        name: '',
        birthday: '1970-01-01',
        address: '',
        researchInterests: '',
        introduction: '',
        workplace: '',
        dingtalkId: '',
        telephone: '',
        email: '',
        role: '',
        roleId: '',
        roleszh: '',
        dynamicItem: ''
      }
    }
  },
  mounted() {
    if (!this.openToAll) {
      this.$confirm('暂未开放注册，请联系管理员', '提示', {
        confirmButtonText: '确定',
        type: 'error'
      })
      this.$router.replace(',login')
    } else {
      this.getUser()
    }
  },
  methods: {
    gotoLogin() {
      this.$router.replace(',login')
    },
    next() {
      if (this.active === 0) {
        this.getUser()
      }
      this.active++
    },
    getUser() {
      this.user.id = this.$refs.register.registerId
      this.user.name = this.$refs.register.user.name
      this.user.username = this.$refs.register.user.username
      this.user.roleId = this.$refs.register.user.roleId

      console.log('user.id:' + this.user.id)
    }
  }
}
</script>

<style lang="scss" scoped>
.pan-img {
  display: block;
  margin: 0 auto;
  width: 60%;
}
</style>
