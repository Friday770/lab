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
export default {
  data() {
    return {
      pickerOptions: {
        shortcuts: [{
          text: '接下来两天',
          onClick(picker) {
            const end = new Date()
            const start = new Date()
            end.setTime(end.getTime() + 3600 * 1000 * 24 * 2)
            picker.$emit('pick', [start, end])
          }
        }, {
          text: '接下来一周',
          onClick(picker) {
            const end = new Date()
            const start = new Date()
            end.setTime(end.getTime() + 3600 * 1000 * 24 * 7)
            picker.$emit('pick', [start, end])
          }
        }, {
          text: '最近一周',
          onClick(picker) {
            const end = new Date()
            const start = new Date()
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 7)
            picker.$emit('pick', [start, end])
          }
        }, {
          text: '最近一个月',
          onClick(picker) {
            const end = new Date()
            const start = new Date()
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 30)
            picker.$emit('pick', [start, end])
          }
        }]
      },
      value1: [],
      value2: []
    }
  },
  watch: {
    value2() {
      this.$emit('watchChild')
    }
  },
  methods: {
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
