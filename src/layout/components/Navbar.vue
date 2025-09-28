<template>
  <div class="navbar">
    <hamburger :is-active="sidebar.opened" class="hamburger-container" @toggleClick="toggleSideBar" />

    <breadcrumb class="breadcrumb-container" />

    <div class="right-menu">
      <current-time id="current-time" class="right-menu-item" />
      <search id="header-search" class="right-menu-item" />
      <screenfull id="screenfull" class="right-menu-item hover-effect" />
      <notification id="notification" class="right-menu-item hover-effect" />
      <el-dropdown class="avatar-container" trigger="click">
        <div class="avatar-wrapper">
          <img :src="userBlobUrl" class="user-avatar">
          <i class="el-icon-caret-bottom" />
        </div>
        <el-dropdown-menu slot="dropdown" class="user-dropdown">
          <router-link to="/">
            <el-dropdown-item v-if="!$store.getters.roles.includes('guest')">
              我的主页
            </el-dropdown-item>
          </router-link>
          <router-link v-if="!$store.getters.roles.includes('guest')" to="/profile/index">
            <el-dropdown-item>个人中心</el-dropdown-item>
          </router-link>
          <a target="_blank" href="https://au.cug.edu.cn">
            <el-dropdown-item>学院官网</el-dropdown-item>
          </a>
          <router-link to="/profile/index">
            <el-dropdown-item>版本信息</el-dropdown-item>
          </router-link>
          <!-- <a target="_blank" href="https://panjiachen.github.io/vue-element-admin-site/#/">
            <el-dropdown-item>Docs</el-dropdown-item>
          </a> -->
          <el-dropdown-item divided @click.native="logout">
            <span style="display:block;">用户注销</span>
          </el-dropdown-item>
        </el-dropdown-menu>
      </el-dropdown>
    </div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import Breadcrumb from '@/components/Breadcrumb'
import Hamburger from '@/components/Hamburger'
import Search from '@/components/HeaderSearch'
import Notification from '@/components/Notification'
import Screenfull from '@/components/Screenfull'
import CurrentTime from '@/components/CurrentTime'
import { fetchImage } from '@/api/image'
export default {
  components: {
    CurrentTime,
    Breadcrumb,
    Hamburger,
    Search,
    Screenfull,
    Notification
  },
  data() {
    return {
      userBlobUrl: ''
    }
  },
  computed: {
    ...mapGetters([
      'sidebar',
      'avatar'
    ])
  },
  watch: {
    avatar: {
      immediate: true,
      handler(val) {
        this.loadImage(val)
      }
    }
  },
  mounted() {
    this.loadImage(this.avatar)
  },
  methods: {
    toggleSideBar() {
      this.$store.dispatch('app/toggleSideBar')
    },
    async logout() {
      await this.$store.dispatch('user/logout')
      localStorage.removeItem('RoleMap')
      localStorage.removeItem('selectedRole')
      localStorage.removeItem('selectedRoleName')
      localStorage.removeItem('selectedRoleNamezh')
      this.$router.push(`/login?redirect=${this.$route.fullPath}`)
    },
    async loadImage(url) {
      try {
        if(url.includes('null')) {
          this.userBlobUrl = ''
          return
        }
        await fetchImage(url).then((res) => {
          this.userBlobUrl = URL.createObjectURL(res.data)
        })
      } catch (error) {
        console.error('There has been a problem with your fetch operation:', error)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.navbar {
  height: 50px;
  overflow: hidden;
  position: relative;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0,21,41,.08);

  .hamburger-container {
    line-height: 46px;
    height: 100%;
    float: left;
    cursor: pointer;
    transition: background .3s;
    -webkit-tap-highlight-color:transparent;

    &:hover {
      background: rgba(0, 0, 0, .025)
    }
  }

  .breadcrumb-container {
    float: left;
  }

  .right-menu {
    height: 100%;
    line-height: 50px;
    @media screen and (min-width: 700px) {
      float: right;
    }
    @media screen and (max-width: 700px) {
      display: flex;
      justify-content: flex-end;  /* 使菜单项在右侧对齐 */
      align-items: center;        /* 垂直居中对齐 */
    }

    &:focus {
      outline: none;
    }

    .right-menu-item {
      display: inline-block;
      padding: 0 8px;
      height: 100%;
      font-size: 18px;
      color: #5a5e66;
      vertical-align: text-bottom;

      &.hover-effect {
        cursor: pointer;
        transition: background .3s;

        &:hover {
          background: rgba(0, 0, 0, .025)
        }
      }
    }

    .avatar-container {
      margin-right: 30px;

      .avatar-wrapper {
        // margin-top: 5px;
        position: relative;

        .user-avatar {
          cursor: pointer;
          margin: 9px;
          width: 25px;
          height: 25px;
          border-radius: 10px;
        }

        .el-icon-caret-bottom {
          cursor: pointer;
          position: absolute;
          right: 2px;
          top: 25px;
          font-size: 12px;
        }
      }
    }
  }
}

@media screen and (max-width: 700px) {
  #current-time {
    display: none;
  }
  #header-search {
    display: none;
  }
  #screenfull {
    display: none;
  }

  #notification {
    display: none;
  }

}

</style>
