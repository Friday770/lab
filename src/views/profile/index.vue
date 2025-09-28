<template>
  <div class="app-container" style="overflow-x: auto !important;">
    <div v-if="user">
      <el-row :gutter="20" style="min-width: 800px;">

        <el-col :span="10" :xs="24">
          <user-card :user="user" />
        </el-col>

        <el-col :span="14" :xs="24">
          <el-card>
            <el-tabs v-model="activeTab">
              <el-tab-pane label="修改账户信息" name="account">
                <account ref="accountInfo" :user="user" :get-user="getUser" />
              </el-tab-pane>
              <el-tab-pane label="待开发功能1" name="activity">
                <activity />
              </el-tab-pane>
              <el-tab-pane label="待开发功能2" name="timeline">
                <timeline />
              </el-tab-pane>
            </el-tabs>
          </el-card>
        </el-col>

      </el-row>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import UserCard from './components/UserCard'
import Activity from './components/Activity'
import Timeline from './components/Timeline'
import Account from './components/Account'

export default {
  name: 'Profile',
  components: { UserCard, Activity, Timeline, Account },
  data() {
    return {
      user: {},
      activeTab: 'account'
    }
  },
  computed: {
    ...mapGetters([
      'id',
      'name',
      'username',
      'avatar',
      'roleId',
      'roles',
      'roleszh',
      'address',
      'email',
      'telephone',
      'birthday',
      'workplace',
      'supervisor',
      'admissionYear',
      'dingtalkId',
      'researchInterests',
      'introduction'
    ])
  },
  mounted() {
    if ((this.user.roleId.includes(3) || this.user.roleId.includes(4)) && (this.user.dingtalkId === '' || this.user.dingtalkId === null)) {
      this.$notify({
        title: '尚未链接钉钉ID',
        message: '请联系实验室管理员链接钉钉ID',
        type: 'error',
        duration: 0
      })
    }
    if ((this.user.email === '' || this.user.email === null) ||
      (this.user.telephone === '' || this.user.telephone === null) ||
      (this.user.introduction === '' || this.user.introduction === null) ||
      (this.user.researchInterests === '' || this.user.researchInterests === null) ||
      (this.user.address === '该用户很懒，暂未添加研究方向' || this.user.address === null)) {
      this.$notify({
        title: '请完善账户信息',
        message: '您有一些关键信息缺失，请尽快完善',
        type: 'warning',
        offset: 80,
        duration: 0
      })
    }
  },
  created() {
    this.getUser()
  },
  methods: {
    getUser() {
      this.user = {
        id: this.id,
        name: this.name,
        username: this.username,
        roleId: this.roleId,
        role: this.roles,
        roleszh: this.roleszh,
        email: this.email,
        address: this.address,
        avatar: this.avatar,
        telephone: this.telephone,
        birthday: this.birthday,
        workplace: this.workplace,
        supervisor: this.supervisor,
        admissionYear: this.admissionYear,
        dingtalkId: this.dingtalkId,
        researchInterests: this.researchInterests,
        introduction: this.introduction
      }
      console.log('this.user in profile', this.user)
    }
  }
}
</script>
