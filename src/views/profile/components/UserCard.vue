<template>
  <el-card style="margin-bottom:20px;">
    <div slot="header" class="clearfix">
      <span>个人信息</span>
    </div>

    <div class="user-profile">
      <div class="box-center">
        <pan-thumb :image="userBlobUrl" :height="'150px'" :width="'150px'" :hoverable="false">
          <div>欢迎您</div>
          {{ user.name }}
        </pan-thumb>
      </div>
      <div class="box-center">
        <div class="user-name text-center">{{ user.name }}</div>
      </div>
      <div v-if="user.roleId.includes(2)" class="box-center" style="margin-top: -10px">
        <div class="user-role text-center text-muted" style="color: red">{{ user.rank }}</div>
      </div>
      <div v-else class="box-center" style="margin-top: -10px">
        <div class="user-role text-center text-muted" style="color: red">{{ user.roleszh.join(',') }}</div>
      </div>
    </div>

    <div class="user-bio">
      <div class="user-education user-bio-section">
        <div class="user-bio-section-header"><el-icon class="el-icon-user" /><span>账号</span></div>
        <div class="user-bio-section-body">
          <div class="text-muted">
            {{ user.username }}
          </div>
        </div>
      </div>
      <div class="user-education user-bio-section">
        <div class="user-bio-section-header"><svg-icon icon-class="email" /><span>E-mail</span></div>
        <div class="user-bio-section-body">
          <div class="text-muted">
            {{ user.email }}
          </div>
        </div>
      </div>
      <div class="user-education user-bio-section">
        <div class="user-bio-section-header"><el-icon class="el-icon-mobile-phone" /><span>电话号码</span></div>
        <div class="user-bio-section-body">
          <div class="text-muted">
            {{ user.telephone }}
          </div>
        </div>
      </div>
      <div class="user-education user-bio-section">
        <div class="user-bio-section-header"><svg-icon icon-class="education" /><span>自我介绍</span></div>
        <div class="user-bio-section-body">
          <div class="text-muted">
            {{ user.introduction }}
          </div>
        </div>
      </div>
      <div class="user-education user-bio-section">
        <div class="user-bio-section-header"><el-icon class="el-icon-s-home" /><span>居住地址</span></div>
        <div class="user-bio-section-body">
          <div class="text-muted">
            {{ user.address }}
          </div>
        </div>
      </div>

      <div class="user-education user-bio-section">
        <div class="user-bio-section-header"><svg-icon icon-class="guide" /><span>研究方向</span></div>
        <div class="user-bio-section-body">
          <div class="text-muted">
            {{ user.researchInterests }}
          </div>
        </div>
      </div>
      <div v-if="user.roleszh.includes('硕士毕业生') || user.roleszh.includes('博士毕业生')" class="user-education user-bio-section">
        <div class="user-bio-section-header"><el-icon class="el-icon-office-building" /><span>毕业去向</span></div>
        <div class="user-bio-section-body">
          <div class="text-muted">
            {{ user.workplace }}
          </div>
        </div>
      </div>
    </div>
  </el-card>
</template>

<script>
import PanThumb from '@/components/PanThumb'
import { fetchImage } from '@/api/image'

export default {
  components: { PanThumb },
  props: {
    user: {
      type: Object,
      default: () => {
        return {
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
          workplace: '',
          researchInterests: '',
          dingtalkId: '',
          introduction: '',
          rank: ''
        }
      }
    }
  },
  data() {
    return {
      userBlobUrl: ''
    }
  },
  watch: {
    user: {
      handler() {
        this.loadImage(this.user.avatar)
      },
      immediate: true
    }
  },
  mounted() {
    this.loadImage(this.user.avatar)
  },
  methods: {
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
    }
  }
}
</script>

<style lang="scss" scoped>
.box-center {
  margin: 0 auto;
  display: table;
}

.text-muted {
  color: #777;
}

.user-profile {
  .user-name {
    font-weight: bold;
  }

  .box-center {
    padding-top: 10px;
  }

  .user-role {
    padding-top: 10px;
    font-weight: 400;
    font-size: 14px;
  }

  .box-social {
    padding-top: 30px;

    .el-table {
      border-top: 1px solid #dfe6ec;
    }
  }

  .user-follow {
    padding-top: 20px;
  }
}

.user-bio {
  margin-top: 20px;
  color: #606266;

  span {
    padding-left: 4px;
  }

  .user-bio-section {
    font-size: 14px;
    padding: 15px 0;

    .user-bio-section-header {
      border-bottom: 1px solid #dfe6ec;
      padding-bottom: 10px;
      margin-bottom: 10px;
      font-weight: bold;
    }
  }
}
</style>
