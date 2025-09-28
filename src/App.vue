<template>
  <div id="app">
    <router-view v-if="isRouterAlive" />
  </div>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      isRouterAlive: true,
      isMobile: false
    }
  },
  provide() {
    return {
      reload: this.reload
    }
  },
  mounted() {
    // this.isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(window.navigator.userAgent)
    // if (this.isMobile) {
    //   this.$router.push({ path: '/incompatible' })
    //   this.$message({
    //     message: '暂不支持手机端访问，请使用电脑端访问',
    //     type: 'warning'
    //   })
    // }
  },
  methods: {
    reload() {
      this.isRouterAlive = false
      this.$nextTick(() => {
        this.isRouterAlive = true
      })
    }
  }
}
</script>

