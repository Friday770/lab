<template>
  <div style="text-align: center">
    <p class="time" style="margin-top:5px;color: red;font-weight: bold">{{ currentSemester.note }} </p>
    <p class="time" style="margin-top:-20px">{{ getMyTime(current) }}</p>
  </div>
</template>

<script>
import { getSemesterByPage } from '@/api/semester'

export default {
  name: 'CurrentTime',
  data() {
    return {
      current: new Date(),
      currentSemester: {}
    }
  },
  created() {
    setInterval(() => {
      this.current = new Date()
    }, 1000)
    this.getThisSemester()
  },
  methods: {
    getThisSemester() {
      const dataToSend = {}
      dataToSend.currentPage = 1
      dataToSend.pageSize = 1
      dataToSend.semesterCondition = {}
      getSemesterByPage(dataToSend).then((res) => {
        console.log(res.data)
        this.currentSemester = res.data.rows[0]
      })
    },
    getMyTime(timestamp) {
      const date = new Date(timestamp)
      const Y = date.getFullYear() + '-'
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ' '
      const h = (date.getHours() < 10 ? '0' + date.getHours() : date.getHours()) + ':'
      const m = (date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()) + ':'
      const s = date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds()
      return Y + M + D + h + m + s
    }
  }
}
</script>

<style scoped>
.time{
  line-height: 25px;
  font-size: 14px;
  /*display: table-header-group;*/
}
</style>
