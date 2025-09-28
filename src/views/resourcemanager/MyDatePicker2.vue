<template>
  <div class="block">
    <span class="demonstration" />
    <el-date-picker
      v-model="value2"
      format="  yyyy年MM月dd日  "
      value-format="timestamp"
      type="daterange"
      align="left"
      unlink-panels
      range-separator="至"
      start-placeholder="开始日期"
      end-placeholder="结束日期"
      :picker-options="pickerOptions"
    />
  </div>
</template>

<script>
import { getUploadTask } from '@/api/upload'

export default {
  props: {
    selectedDate: {
      type: Array,
      default: function() {
        return []
      }
    }
  },
  data() {
    return {
      pickerOptions: {
        shortcuts: [{
          text: '本年度',
          onClick(picker) {
            const curTime = new Date()
            var nowYear = curTime.getYear()
            nowYear += (nowYear < 2000) ? 1900 : 0
            const start = new Date(nowYear, 0, 1)
            const end = new Date(nowYear, 11, 31)
            picker.$emit('pick', [start, end])
          }
        }, {
          text: '本学期',
          onClick(picker) {
            const curTime = new Date()
            var nowYear = curTime.getYear()
            nowYear += (nowYear < 2000) ? 1900 : 0
            var nowMonth = curTime.getMonth()
            if (nowMonth >= 1 && nowMonth <= 7) {
              const start = new Date(nowYear, 1, 1)
              const end = new Date(nowYear, 7, 1)
              picker.$emit('pick', [start, end])
            } else {
              const start = new Date(nowYear - 1, 8, 1)
              const end = new Date(nowYear, 2, 1)
              picker.$emit('pick', [start, end])
            }
          }
        }, {
          text: '当前任务',
          onClick(picker) {
            getUploadTask(1).then((response) => {
              const end = response.data[0].end
              const start = response.data[0].start
              picker.$emit('pick', [start, end])
            })
          }
        }, {
          text: '前1次任务',
          onClick(picker) {
            getUploadTask(2).then((response) => {
              const end = response.data[1].end
              const start = response.data[1].start
              picker.$emit('pick', [start, end])
            })
          }
        }, {
          text: '前2次任务',
          onClick(picker) {
            getUploadTask(3).then((response) => {
              const end = response.data[2].end
              const start = response.data[2].start
              picker.$emit('pick', [start, end])
            })
          }
        }]
      },
      value1: [],
      value2: []
    }
  },
  watch: {
    selectedDate(newValue, oldValue) {
      this.value2 = this.newValue
    },
    value2() {
    }
  },
  mounted() {
    this.value2 = this.selectedDate
  },
  methods: {
    getUploadTaskList() {
      getUploadTask(100).then((response) => {
        this.uploadTaskList = response.data
        // console.log(this.uploadTaskList)
      })
    },
    getTimeArr() {
      return this.value2
    }
  }
}
</script>

<style>
  .el-picker-panel, .el-picker-panel__sidebar {
    width: 130px;
    border-right: 1px solid #e4e4e4;
    -webkit-box-sizing: border-box;
    box-sizing: border-box;
    padding-top: 6px;
    margin-left: -15px;
    padding-left: 6px;
    background-color: #FFF;
    overflow: auto;
  }
</style>
