<template>
  <el-card class="box-card-component" style="margin-left:8px;">
    <div style="position:relative;">
      <pan-thumb :image="userBlobUrl" class="panThumb" />
      <span v-if="roles.includes('teacher')" class="welcomeSpan"> {{ name }}老师，欢迎您访问考勤排行系统！您可以在此界面了解学生的月考勤排行与学期考勤排行</span>
      <span v-if="roles.includes('doctor') || roles.includes('master')" class="welcomeSpan"> {{ name }}同学，欢迎您访问考勤排行系统！您可以在此界面了解大家的 "月考勤排行" 与 "学期考勤排行" </span>
    </div>
  </el-card>
</template>

<script>
import { mapGetters } from 'vuex'
import PanThumb from '@/components/PanThumb'
import { fetchImage } from '@/api/image'

export default {
  name: 'RankCard',
  components: { PanThumb },
  data() {
    return {
      userBlobUrl: ''
    }
  },
  computed: {
    ...mapGetters([
      'name',
      'avatar',
      'roles'
    ])
  },
  mounted() {
    this.loadImage(this.$store.getters.avatar)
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

<style scoped>

.panThumb {
  z-index: 100;
  height: 100px !important;
  width: 100px !important;
  position: relative !important;
  top: 0px;
  left: 0px;
  border: 5px solid #ffffff;
  background-color: #fff;
  margin: auto;
  box-shadow: none !important;
}

.welcomeSpan {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  margin-left: 3%;
  font-size: 20px;
  color: red;
}
</style>
