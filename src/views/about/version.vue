<template>
  <div style="margin: 20px 20px 0 20px; overflow-y: scroll">
    <el-backtop>
      <div
        style="{
        height: 100%;
        width: 100%;
        background-color: #f2f5f6;
        box-shadow: 0 0 6px rgba(0,0,0, .12);
        text-align: center;
        line-height: 40px;
        color: #1989fa;
      }"
      >
        👆
      </div>
    </el-backtop>
    <el-timeline>
      <el-timeline-item :timestamp="nowVersion.committedDate" placement="top">
        <el-card style="background: beige">
          <el-descriptions title="*当前版本" :column="3" border>
            <el-descriptions-item label="版本编号">{{ nowVersion.title }}</el-descriptions-item>
            <el-descriptions-item label="版本Id">{{ getVersionId(nowVersion.webUrl) }}</el-descriptions-item>
            <el-descriptions-item label="父版本">{{ nowVersion.parentIds }}</el-descriptions-item>
            <el-descriptions-item label="提交者">{{ nowVersion.authorName }}</el-descriptions-item>
            <el-descriptions-item label="开发人员邮箱">{{ nowVersion.authorEmail }}</el-descriptions-item>
            <el-descriptions-item label="版本链接[限开发人员访问]">
              <el-link :href="nowVersion.webUrl" type="success"> {{ nowVersion.webUrl }}</el-link>
            </el-descriptions-item>
            <el-descriptions-item label="提交信息">
              <span style="color: red; font-weight: bold"> {{ nowVersion.message }} </span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-timeline-item>
      <el-divider />
      <el-divider> <span style="color: cornflowerblue"> 以下是历史版本的信息 </span></el-divider>
      <el-divider />
      <el-timeline-item v-for="item in versions.slice(1,versions.length)" :key="item.id" :timestamp="item.committedDate" placement="top">
        <el-card>
          <el-descriptions title="历史版本信息" :column="3" border>
            <el-descriptions-item label="版本编号">{{ item.title }}</el-descriptions-item>
            <el-descriptions-item label="版本Id">{{ getVersionId(item.webUrl) }}</el-descriptions-item>
            <el-descriptions-item label="父版本">{{ item.parentIds }}</el-descriptions-item>
            <el-descriptions-item label="提交者">{{ item.authorName }}</el-descriptions-item>
            <el-descriptions-item label="开发人员邮箱">{{ item.authorEmail }}</el-descriptions-item>
            <el-descriptions-item label="版本链接[限开发人员访问]">
              <el-link :href="item.webUrl" type="primary"> {{ item.webUrl }}</el-link>
            </el-descriptions-item>
            <el-descriptions-item label="提交信息">
              <span style="color: indianred"> {{ item.message }} </span>
            </el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script>
import { getAllVersions } from '@/api/version'

export default {
  data() {
    return {
      versions: [],
      nowVersion: {},
      isShowGoBottom: true
    }
  },
  mounted() {
    this.getAllVersions()
  },
  methods: {
    getAllVersions() {
      getAllVersions().then(res => {
        this.versions = res.data
        this.nowVersion = this.versions[0]
      })
    },
    getVersionId(webUrl) {
      if (webUrl !== undefined) {
        const url = webUrl.split('/')
        return url[url.length - 1]
      } else {
        return ''
      }
    }
  }
}
</script>

<style src="@/assets/chatGPT_css/chatGPT.css" scoped>
</style>
