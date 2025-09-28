<template>
  <div class="block">
    <el-timeline>
      <el-timeline-item v-for="(item,index) of timeline" :key="index" :timestamp="item.timestamp" placement="top">
        <el-card>
          <h4>{{ item.title }}</h4>
          <p>{{ item.content }}</p>
        </el-card>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script>
export default {
  data() {
    return {
      timeline: [
        {
          timestamp: '2022/5/27',
          title: '后端功能更新：用户管理系统',
          content: '彭劢 提交于 2022/5/27 20:46'
        },
        {
          timestamp: '2022/6/10',
          title: '后端功能更新：文件系统搭建',
          content: '彭劢 提交于 2022/6/10 15:27'
        },
        {
          timestamp: '2022/6/18',
          title: '后端功能更新：两周小结功能',
          content: '彭劢 提交于 2022/6/18 11:15'
        },
        {
          timestamp: '2022/6/26',
          title: '后端功能更新：考勤打卡集成',
          content: '彭劢 提交于 2022/6/26 22:10'
        }
      ]
    }
  }
}
</script>
