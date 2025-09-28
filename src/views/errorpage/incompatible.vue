<template>
  <div class="text-container">
    <el-card>
      <el-divider><i class="el-icon-warning" />温馨提示</el-divider>
      <h1 class="text-title">{{ text }}</h1>
    </el-card>
  </div>
</template>

<style scoped>
.text-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f5f5f5;
}

.text-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
  text-align: center;
  padding: 20px;
  border-radius: 8px;
  background-color: #fff;
  //box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.1);
}
</style>

<script>
export default {
  data() {
    return {
      text: '暂不支持手机端访问，请使用电脑端'
    }
  }
}
</script>
