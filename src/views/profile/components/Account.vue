<template>
  <!--  <el-form>-->
  <!--    <el-form-item label="Name">-->
  <!--      <el-input v-model.trim="user.name" />-->
  <!--    </el-form-item>-->
  <!--    <el-form-item label="Email">-->
  <!--      <el-input v-model.trim="user.email" />-->
  <!--    </el-form-item>-->
  <!--    <el-form-item>-->
  <!--      <el-button type="primary" @click="submit">Update</el-button>-->
  <!--    </el-form-item>-->
  <!--  </el-form>-->
  <div>
    <UserUpdateForm ref="userUpdateForm" :user="userInfo" :get-user="getUser" />
  </div>
</template>

<script>
import UserUpdateForm from '@/views/usermanager/components/UserUpdateForm'
export default {
  components: {
    UserUpdateForm
  },
  props: {
    user: {
      type: Object,
      default: () => {
        return {
          id: '',
          name: '',
          username: '',
          email: '',
          address: '',
          avatar: '',
          role: [],
          roleId: [],
          roleszh: [],
          telephone: '',
          birthday: '',
          supervisor: '',
          admissionYear: '',
          researchInterests: '',
          workplace: '',
          dingtalkId: '',
          introduction: ''
        }
      }
    },
    getUser: {
      type: Function,
      default: () => {
        return Function
      }
    }
  },
  data() {
    return {
      userInfo: {}
    }
  },
  watch: {
    user: function(newValue, oldValue) {
      console.log('newValue:' + newValue)
      console.log('oldValue:' + oldValue)
      this.getUserInfo()
    }
  },
  created() {
    this.getUserInfo()
  },
  methods: {
    submit() {
      this.$message({
        message: 'User information has been updated successfully',
        type: 'success',
        duration: 5 * 1000
      })
    },
    getUserInfo() {
      this.userInfo = {
        id: this.user.id,
        name: this.user.name,
        password: '',
        checkPass: '',
        username: this.user.username,
        role: this.user.role,
        roleId: this.user.roleId,
        roleszh: this.user.roleszh,
        email: this.user.email,
        address: this.user.address,
        avatar: this.user.avatar,
        telephone: this.user.telephone,
        birthday: this.user.birthday,
        dingtalkId: this.user.dingtalkId,
        researchInterests: this.user.researchInterests,
        workplace: this.user.workplace,
        admissionYear: this.user.admissionYear,
        supervisor: this.user.supervisor,
        introduction: this.user.introduction,
        dynamicItem: ''
      }
      console.log('account:', this.userInfo)
    }
  }
}
</script>
