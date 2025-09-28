<template>
  <div class="results-statistics">
    <el-card class="box-card">
      <div class="card-content">
        <div style="margin: 20px 0;display: flex; justify-content: space-between;">
          <el-button-group>
            <el-button
              v-for="button in buttonList"
              :key="button.value"
              :type="button.value === activeButton ? 'primary' : 'default'"
              @click="handleButtonClick(button.value)"
            >
              {{ button.label }}
            </el-button>
          </el-button-group>
          <!-- 导出按钮 -->
          <el-tooltip content="导出当前页面的数据到 Excel" placement="top">
            <el-button
              type="success"
              icon="el-icon-download"
              :loading="isExporting"
              :disabled="isLoading || !resultsList.length"
              @click="exportResults"
            >
              导出成果
            </el-button>
          </el-tooltip>
        </div>
        <el-table :data="resultsList" style="width: 100%; min-height: 700px">
          <el-table-column type="index" label="编号" width="60" :index="(index) => (currentPage - 1) * pageSize + index + 1" />
          <el-table-column prop="id" label="成果ID" width="80"/>
          <el-table-column prop="tid" label="成果类别" width="120">
            <template slot-scope="scope">
              {{ getLabelByValue(scope.row.tid) }}
            </template>
          </el-table-column>
          <el-table-column prop="title" label="标题"/>
          <el-table-column prop="uidName" label="发布者ID" width="120"/>
          <el-table-column prop="time" label="发布时间" width="180"/>
          <el-table-column prop="isPublic" label="是否公开" width="100">
            <template slot-scope="scope">
              <el-tag :type="scope.row.isPublic ? 'success' : 'info'">
                {{ scope.row.isPublic ? '公开' : '私有' }}
              </el-tag>
            </template>
          </el-table-column>
          <!--        <el-table-column prop="vids" label="版本号" width="120"/>-->
        </el-table>
        <!--      分页-->
        <el-pagination
          background
          layout="prev, pager, next, sizes"
          :page-size.sync="pageSize"
          :current-page.sync="currentPage"
          :total="totalCount"
          @size-change="handlePageSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script>
import { searchResultsStatistics } from '@/api/resultsStatistics'
import * as XLSX from 'xlsx'

export default {
  name: 'ResultsStatistics',
  data() {
    return {
      resultsList: [],
      totalCount: 0,
      pageSize: 10,
      currentPage: 1,
      buttonList: [
        { value: 5, label: '期刊' },
        { value: 6, label: '会议' },
        { value: 7, label: '专利' },
        { value: 8, label: '软著' }
      ],
      activeButton: null, // 当前激活的按钮
      isExporting: false, // 导出状态
      isLoading: false // 加载状态
    }
  },
  mounted() {
    // 默认激活期刊按钮
    const defaultTid = 5
    this.activeButton = defaultTid
    this.searchResults(defaultTid, this.currentPage, this.pageSize)
  },
  methods: {
    async searchResults(tid, page = 1, pageSize = 10) {
      this.isLoading = true
      try {
        const response = await searchResultsStatistics(tid)
        const allData = response.data
        // 前端手动分页
        const start = (page - 1) * pageSize
        const end = start + pageSize
        this.resultsList = allData.slice(start, end)
        this.totalCount = allData.length // 关键：设置总数为数组长度
      } finally {
        this.isLoading = false
        // const response = await searchResultsStatistics(tid, page, pageSize)
        // this.resultsList = response.data.list.map(item => ({
        //   ...item,
        //   tid: this.getLabelByValue(item.tid)
        // }))
        // this.totalCount = response.data.totalCount

      //   const response = await searchResultsStatistics(tid, page, pageSize)
      //   this.resultsList = response.data.map(item => ({
      //     ...item,
      //     tid: this.getLabelByValue(item.tid)
      //   }))
      //   this.totalCount = response.data.totalCount
      //   this.$message.success(response.message)
      // } finally {
      //   this.isLoading = false
      }
    },
    handleButtonClick(button) {
      this.activeButton = button
      this.currentPage = 1 // 重置分页
      this.searchResults(button, this.currentPage, this.pageSize)
    },
    getLabelByValue(value) {
      const button = this.buttonList.find((button) => button.value === value)
      return button ? button.label : value
    },
    handlePageChange(page) {
      this.currentPage = page
      this.searchResults(this.activeButton, page, this.pageSize)
    },
    handlePageSizeChange(size) {
      this.pageSize = size
      this.searchResults(this.activeButton, this.currentPage, size)
    },
    // 导出成果
    exportResults() {
      if (this.isExporting) return
      if (!this.resultsList.length) {
        this.$message.warning('没有数据可导出')
        return
      }
      this.isExporting = true // 设置为导出中
      try {
        const data = this.resultsList.map((item) => ({
          成果类别: item.tid,
          标题: item.title,
          发布者ID: item.uidName,
          // 发布者ID: this.$store.getters.uidToUser[item.uid],
          发布时间: item.time,
          是否公开: item.isPublic ? '公开' : '私有'
        }))
        // 使用 XLSX 工具生成表格
        const worksheet = XLSX.utils.json_to_sheet(data)
        const workbook = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(workbook, worksheet, '成果统计')
        XLSX.writeFile(workbook, '成果统计.xlsx')
        this.$message.success('导出成功')
      } catch (error) {
        console.error(error)
        this.$message.error('导出失败，请稍后重试')
      } finally {
        this.isExporting = false // 恢复按钮状态
      }
    }
  }
}
</script>

<style scoped>
.results-statistics {
  padding: 20px;
  background-color: #f9f9f9; /* 页面整体淡灰底 */
  border-radius: 30px;
  box-shadow: 0 0 12px rgba(0, 0, 0, 0.05);
  min-height: 700px; /* 保证内容块不会高度太小 */
}

.box-card {
  margin: 20px auto;
  width: 90%;
}
</style>

<!--<template>-->
<!--  <div class="results-statistics">-->
<!--    <el-card class="box-card">-->
<!--      <div style="margin: 20px 0;display: flex; justify-content: space-between;">-->
<!--        <el-button-group>-->
<!--          <el-button-->
<!--            v-for="button in buttonList"-->
<!--            :key="button.value"-->
<!--            :type="button.value === activeButton ? 'primary' : 'default'"-->
<!--            @click="handleButtonClick(button.value)"-->
<!--          >-->
<!--            {{ button.label }}-->
<!--          </el-button>-->
<!--        </el-button-group>-->
<!--        &lt;!&ndash; 导出按钮 &ndash;&gt;-->
<!--        <el-tooltip content="导出当前页面的数据到 Excel" placement="top">-->
<!--          <el-button-->
<!--            type="success"-->
<!--            icon="el-icon-download"-->
<!--            :loading="isExporting"-->
<!--            :disabled="isLoading || !resultsList.length"-->
<!--            @click="exportResults"-->
<!--          >-->
<!--            导出成果-->
<!--          </el-button>-->
<!--        </el-tooltip>-->
<!--      </div>-->
<!--      <el-table :data="resultsList" style="width: 100%">-->
<!--        &lt;!&ndash;        <el-table-column prop="id" label="成果ID" width="80"/>&ndash;&gt;-->
<!--        &lt;!&ndash;        <el-table-column prop="id" label="序号" width="80" />&ndash;&gt;-->
<!--        <el-table-column prop="tid" label="成果类别" width="120">-->
<!--          <template slot-scope="scope">-->
<!--            {{ getLabelByValue(scope.row.tid) }}-->
<!--          </template>-->
<!--        </el-table-column>-->
<!--        <el-table-column prop="title" label="标题"/>-->
<!--        <el-table-column prop="uid" label="发布者ID" width="120"/>-->
<!--        <el-table-column prop="time" label="发布时间" width="180"/>-->
<!--        <el-table-column prop="isPublic" label="是否公开" width="100">-->
<!--          <template slot-scope="scope">-->
<!--            <el-tag :type="scope.row.isPublic ? 'success' : 'info'">-->
<!--              {{ scope.row.isPublic ? '公开' : '私有' }}-->
<!--            </el-tag>-->
<!--          </template>-->
<!--        </el-table-column>-->
<!--        &lt;!&ndash;        <el-table-column prop="vids" label="版本号" width="120"/>&ndash;&gt;-->
<!--      </el-table>-->
<!--      &lt;!&ndash;      <el-pagination&ndash;&gt;-->
<!--      &lt;!&ndash;        style="margin-top: 20px; text-align: right;"&ndash;&gt;-->
<!--      &lt;!&ndash;        background&ndash;&gt;-->
<!--      &lt;!&ndash;        layout="prev, pager, next"&ndash;&gt;-->
<!--      &lt;!&ndash;        :page-size="10"&ndash;&gt;-->
<!--      &lt;!&ndash;        :total="resultsList.length"&ndash;&gt;-->
<!--      &lt;!&ndash;      />&ndash;&gt;-->
<!--      <el-pagination-->
<!--        style="margin-top: 20px; text-align: right;"-->
<!--        background-->
<!--        layout="prev, pager, next, sizes"-->
<!--        :page-size.sync="pageSize"-->
<!--        :current-page.sync="currentPage"-->
<!--        :total="totalCount"-->
<!--        @size-change="handlePageSizeChange"-->
<!--        @current-change="handlePageChange"-->
<!--      />-->
<!--    </el-card>-->
<!--  </div>-->
<!--</template>-->

<!--<script>-->
<!--import { searchResultsStatistics } from '@/api/resultsStatistics'-->
<!--import * as XLSX from 'xlsx'-->

<!--export default {-->
<!--  name: 'ResultsStatistics',-->
<!--  data() {-->
<!--    return {-->
<!--      resultsList: [],-->
<!--      totalCount: 0,-->
<!--      pageSize: 10,-->
<!--      currentPage: 1,-->
<!--      buttonList: [-->
<!--        { value: 5, label: '期刊' },-->
<!--        { value: 6, label: '会议' },-->
<!--        { value: 7, label: '专利' },-->
<!--        { value: 8, label: '软著' }-->
<!--      ],-->
<!--      activeButton: null, // 当前激活的按钮-->
<!--      isExporting: false, // 导出状态-->
<!--      isLoading: false // 加载状态-->
<!--    }-->
<!--  },-->
<!--  mounted() {-->
<!--    // 默认激活期刊按钮-->
<!--    const defaultTid = 5-->
<!--    this.activeButton = defaultTid-->
<!--    this.searchResults(defaultTid, this.currentPage, this.pageSize)-->
<!--  },-->
<!--  methods: {-->
<!--    async searchResults(tid, page = 1, pageSize = 10) {-->
<!--      this.isLoading = true-->
<!--      const response = await searchResultsStatistics(tid, page, pageSize)-->
<!--      this.resultsList = response.data.map(item => ({-->
<!--        ...item,-->
<!--        tid: this.getLabelByValue(item.tid)-->
<!--      }))-->
<!--      this.totalCount = response.data.totalCount-->
<!--      this.isLoading = false-->
<!--      this.$message.success(response.message)-->
<!--    },-->
<!--    handleButtonClick(button) {-->
<!--      this.activeButton = button-->
<!--      this.currentPage = 1 // 重置分页-->
<!--      this.searchResults(button, this.currentPage, this.pageSize)-->
<!--    },-->
<!--    getLabelByValue(value) {-->
<!--      const button = this.buttonList.find((button) => button.value === value)-->
<!--      return button ? button.label : value-->
<!--    },-->
<!--    handlePageChange(page) {-->
<!--      this.currentPage = page-->
<!--      this.searchResults(this.activeButton, page, this.pageSize)-->
<!--    },-->
<!--    handlePageSizeChange(size) {-->
<!--      this.pageSize = size-->
<!--      this.searchResults(this.activeButton, this.currentPage, size)-->
<!--    },-->
<!--    // 导出成果-->
<!--    exportResults() {-->
<!--      if (this.isExporting) return-->
<!--      if (!this.resultsList.length) {-->
<!--        this.$message.warning('没有数据可导出')-->
<!--        return-->
<!--      }-->
<!--      this.isExporting = true // 设置为导出中-->
<!--      try {-->
<!--        const data = this.resultsList.map((item) => ({-->
<!--          成果类别: item.tid,-->
<!--          标题: item.title,-->
<!--          发布者ID: item.uid,-->
<!--          发布时间: item.time,-->
<!--          是否公开: item.isPublic ? '公开' : '私有'-->
<!--        }))-->
<!--        // 使用 XLSX 工具生成表格-->
<!--        const worksheet = XLSX.utils.json_to_sheet(data)-->
<!--        const workbook = XLSX.utils.book_new()-->
<!--        XLSX.utils.book_append_sheet(workbook, worksheet, '成果统计')-->
<!--        XLSX.writeFile(workbook, '成果统计.xlsx')-->
<!--        this.$message.success('导出成功')-->
<!--      } catch (error) {-->
<!--        console.error(error)-->
<!--        this.$message.error('导出失败，请稍后重试')-->
<!--      } finally {-->
<!--        this.isExporting = false // 恢复按钮状态-->
<!--      }-->
<!--    }-->
<!--  }-->
<!--}-->
<!--</script>-->

<!--<style scoped>-->
<!--.results-statistics {-->
<!--  padding: 20px;-->
<!--}-->

<!--.box-card {-->
<!--  margin: 20px auto;-->
<!--  width: 90%;-->
<!--}-->
<!--</style>-->
