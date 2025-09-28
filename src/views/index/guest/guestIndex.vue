<template>
  <div class="dashboard-editor-container">
    <div class=" clearfix">
      <pan-thumb :image="avatar" style="float: left">
        Your roles:
        <span v-for="item in roles" :key="item" class="pan-info-roles">{{ item }}</span>
      </pan-thumb>
      <div class="info-container">
        <span class="display_name">{{ name }}</span>
        <span style="font-size:20px;padding-top:20px;display:inline-block;">亲爱的<span style="color: brown">访客</span>，您好，欢迎访问<span style="color:deeppink;text-decoration: underline; font-weight: bold">智能优化与学习实验室管理系统</span>，您可以访问本系统中的公共资源</span>
      </div>
    </div>
    <div style="margin-top: 60px">
      <img :src="guestGif" class="emptyGif">
    </div>
  </div>
</template>

<script>
import guestGif from '@/assets/other_images/welcome.gif'
import { mapGetters } from 'vuex'
import PanThumb from '@/components/PanThumb'
export default {
  name: 'GuestIndex',
  components: { PanThumb },
  data() {
    return {
      guestGif: guestGif + '?' + +new Date()
    }
  },
  computed: {
    ...mapGetters([
      'name',
      'avatar',
      'roles'
    ])
  }
}
</script>

<style lang="scss" scoped>
.emptyGif {
  display: block;
  width: 45%;
  margin: 0 auto;
}

.dashboard-editor-container {
  background-color: #feebeb;
  min-height: 100vh;
  padding: 50px 60px 0px;
  .pan-info-roles {
    font-size: 12px;
    font-weight: 700;
    color: #333;
    display: block;
  }
  .info-container {
    position: relative;
    margin-left: 190px;
    height: 150px;
    line-height: 200px;
    .display_name {
      font-size: 48px;
      line-height: 48px;
      color: #212121;
      position: absolute;
      top: 25px;
    }
  }
}
</style>
