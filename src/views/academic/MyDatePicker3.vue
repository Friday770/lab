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
import { getSemesterByPage } from '@/api/semester'

export default {
  name: 'MyDatePicker3',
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
        shortcuts: []
      },
      value1: [],
      value2: [],
      semesterTableData: []
    }
  },
  watch: {
    selectedDate(newValue, oldValue) {
      this.value2 = this.newValue
    },
    value2() {
      // console.log('123')
      // console.log('value2改变了，还没有存放进数据库')
    }
  },
  mounted() {
    this.selectSemester()
    this.value2 = this.selectedDate
  },
  methods: {
    getTimeArr() {
      return this.value2
    },
    selectSemester() {
      const dataToSend = {}
      dataToSend.currentPage = 1
      dataToSend.pageSize = 100
      dataToSend.semesterCondition = {}
      getSemesterByPage(dataToSend).then((res) => {
        this.semesterTableData = res.data.rows
        for (let i = 0; i < this.semesterTableData.length; i++) {
          const start = new Date(this.semesterTableData[i].start)
          const end = new Date(this.semesterTableData[i].end)
          this.pickerOptions.shortcuts.push({
            text: this.semesterTableData[i].note,
            onClick(picker) {
              picker.$emit('pick', [start, end])
            }
          })
        }
      })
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
