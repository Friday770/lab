<template>
<div>
  <div class="user-display" v-if="!showUserDetail">
    <el-tabs v-model="activeName">
      <el-tab-pane name="teacher">
        <span slot="label" style="font-size: 17px"><i class="el-icon-s-custom" /> 教师风采 </span>
        <div v-if="activeName === 'teacher'" style="margin-left: 2%;position: relative">
          <user-column v-for="teacher in teachers" :key="teacher.id" style="display: inline-block; margin-right: 5%;margin-top: 4%" :user="teacher" :father-function="displayDetails" @func="getSelectedUsers" />
        </div>
      </el-tab-pane>
      <el-tab-pane name="doctor">
        <span slot="label" style="font-size: 17px"><i class="el-icon-user" /> 博士研究生 </span>
        <div v-if="activeName === 'doctor'" style="margin-left: 1%; position: relative">
          <br>
          <div v-for="(teacher, index) in teachers" :key="teacher.id" style="margin-bottom: 70px">
            <div v-if="doctors[index].length > 0">
              <div>
                <el-divider><span style="color:blueviolet; font-size: 30px"><i class="el-icon-user" />{{ teacher.name }}</span><span style="font-size: 20px"> 老师团队</span></el-divider>
                <user-column v-for="doctor in doctors[index]" :key="doctor.id" style="display: inline-block; margin-right: 5%;margin-top: 2%" :user="doctor" :father-function="displayDetails" @func="getSelectedUsers" />
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane name="master">
        <span slot="label" style="font-size: 17px"><i class="el-icon-user-solid" /> 硕士研究生 </span>
        <div v-if="activeName === 'master'" style="margin-left: 1%;position: relative">
          <br>
          <div v-for="(teacher, index) in teachers" :key="teacher.id" style="margin-bottom: 70px">
            <div v-if="masters[index].length > 0">
              <div>
                <el-divider><span style="color:blueviolet; font-size: 30px"><i class="el-icon-user" />{{ teacher.name }}</span><span style="font-size: 20px"> 老师团队</span></el-divider>
                <user-column v-for="master in masters[index]" :key="master.id" style="display: inline-block; margin-right: 5%;margin-top: 2%" :user="master" :father-function="displayDetails" @func="getSelectedUsers" />
              </div>
            </div>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane name="graduated">
        <span slot="label" style="font-size: 17px"><i class="el-icon-s-check" /> 毕业研究生 </span>
        <div v-if="activeName === 'graduated'" style="margin-left: 1%;position: relative">
          <br>
          <div v-for="(teacher, index) in teachers" :key="teacher.id" style="margin-bottom: 70px">
            <div v-if="dgraduated[index].length > 0 || mgraduated[index].length > 0">
              <div>
                <el-divider><span style="color:blueviolet; font-size: 30px"><i class="el-icon-user" />{{ teacher.name }}</span><span style="font-size: 20px"> 老师团队 </span></el-divider>
                <br v-if="dgraduated[index].length > 0">
                <el-divider v-if="dgraduated[index].length > 0" content-position="left"><span style="color: red;font-size: 18px;font-weight: bold"> 博士毕业生 </span> <br></el-divider>
                <user-column v-for="doctorGraduated in dgraduated[index]" :key="doctorGraduated.id" style="display: inline-block; margin-right: 5%;margin-top: 1%" :user="doctorGraduated" :father-function="displayDetails" @func="getSelectedUsers" />
                <br v-if="dgraduated[index].length > 0">
                <br v-if="mgraduated[index].length > 0">
                <el-divider v-if="mgraduated[index].length > 0" content-position="left"><span style="color: blue;font-size: 18px;font-weight: bold"> 硕士毕业生 </span> <br></el-divider>
                <user-column v-for="masterGraduated in mgraduated[index]" :key="masterGraduated.id" style="display: inline-block; margin-right: 5%;margin-top: 1%" :user="masterGraduated" :father-function="displayDetails" @func="getSelectedUsers" />
                <br v-if="mgraduated[index].length > 0">
              </div>
            </div>
          </div>
          <!--          <user-column v-for="graduate in graduated" :key="graduate.id" style="display: inline-block; margin-right: 5%;margin-top: 4%" :user="graduate" :father-function="displayDetails" @func="getSelectedUsers" />-->
        </div>
      </el-tab-pane>
    </el-tabs>
    <el-drawer
      title=""
      :visible.sync="userCardDialogVisible"
      :with-header="false"
    >
      <user-card :user="selectedUser" />
    </el-drawer>
    </div>
    <!-- 用户详情 -->
    <!-- <user-profile
      ref="UserProfile"
      table-title="检索结果"
      go-back-title="返回检索"
      :show-table="showSearchResult"
      :literatures="literaturesFiltered"
      :enable-go-back="true"
      class="result-layout"
      @selectByPage="searchByCondition"
      @goBack="goBackSearch"
    /> -->
    <div v-else>
       <user-profile
      ref="UserProfile"
      :user="selectedUser"
      :showDetail="showUserDetail"
      class="result-layout"
      @go-back = "showCurrentPage"
    />
    </div>
   
  </div>
</template>

<script>
import UserColumn from '@/views/usermanager/components/UserColumn'
import UserCard from '@/views/profile/components/UserCard'
import store from '@/store'
import UserProfile from '@/views/profile/components/UserProfile'

export default {
  name: 'PeopleDisplay',
  components: { UserCard, UserColumn, UserProfile },
  data() {
    return {
      activeName: 'teacher',
      allUsers: [],
      teachers: [],
      doctors: [],
      masters: [],
      graduated: [],
      mgraduated: [],
      dgraduated: [],
      selectedUser: null,
      userCardDialogVisible: false,
      showUserDetail: false
    }
  },
  mounted() {
    this.getUsers()
  },
  methods: {
    async getUsers() {
      await this.selectUsers()
      await this.dividedUser()
    },
    selectUsers() {
      const hasAllUsers = store.getters.alluserflag
      if (!hasAllUsers) {
        this.$store.dispatch('users/getAllUsersNoPages').then(() => {
          this.dividedUser()
        }).catch(() => {})
      }
    },
    dividedUser() {
      this.allUsers = this.$store.state.users.selectUsersInfo
      for (let i = 0; i < this.allUsers.length; i++) {
        if (this.allUsers[i].avatar === '' || this.allUsers[i].avatar === undefined || this.allUsers[i].avatar === null) {
          this.allUsers[i].avatar = require(('../../assets/avatar_images/default.png'))
        }
        if (this.allUsers[i].roleszh.includes('教师')) {
          this.doctors.push([])
          this.masters.push([])
          this.dgraduated.push([])
          this.mgraduated.push([])
          this.masters.push([])
          this.teachers.push(this.allUsers[i])
        }
      }

      for (let i = 0; i < this.allUsers.length; i++) {
        if (this.allUsers[i].roleszh.includes('博士研究生')) {
          for (let j = 0; j < this.teachers.length; j++) {
            if (this.allUsers[i].supervisor === this.teachers[j].id) {
              this.doctors[j].push(this.allUsers[i])
            }
          }
        } else if (this.allUsers[i].roleszh.includes('硕士研究生')) {
          for (let j = 0; j < this.teachers.length; j++) {
            if (this.allUsers[i].supervisor === this.teachers[j].id) {
              this.masters[j].push(this.allUsers[i])
            }
          }
        } else if (this.allUsers[i].roleszh.includes('博士毕业生')) {
          for (let j = 0; j < this.teachers.length; j++) {
            if (this.allUsers[i].supervisor === this.teachers[j].id) {
              this.dgraduated[j].push(this.allUsers[i])
            }
          }
        } else if (this.allUsers[i].roleszh.includes('硕士毕业生')) {
          for (let j = 0; j < this.teachers.length; j++) {
            if (this.allUsers[i].supervisor === this.teachers[j].id) {
              this.mgraduated[j].push(this.allUsers[i])
            }
          }
        }
      }
    },
    displayDetails() {
      console.log('11111')
      this.showUserDetail = true;
    },
    getSelectedUsers(user) {
      this.selectedUser = user
    },
    showCurrentPage()
    {
      this.showUserDetail = false;

    }
  }
}
</script>

<style scoped>

.user-display{
  margin-top: 20px;
  margin-left: 20px;
}
.result-layout {
    margin-top: 20px;
    margin-left: 20px;
    margin-right: 20px;
  }

</style>
