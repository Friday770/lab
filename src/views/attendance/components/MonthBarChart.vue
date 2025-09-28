<template>
  <div :class="className" :style="{height:height,width:width}" />
</template>

<script>
import echarts from 'echarts'
require('echarts/theme/macarons') // echarts theme
import resize from '@/views/attendance/components/mixins/resize'

const animationDuration = 6000

export default {
  mixins: [resize],
  props: {
    className: {
      type: String,
      default: 'chart'
    },
    width: {
      type: String,
      default: '100%'
    },
    height: {
      type: String,
      default: '384px'
    },
    monthData: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      chart: null,
      monthDate: [],
      morningData: [],
      afternoonData: [],
      eveningData: [],
      totalDate: 0
    }
  },
  watch: {
    monthData(newValue, oldValue) {
      if (newValue !== undefined) {
        this.morningData = newValue.morningData
        this.afternoonData = newValue.afternoonData
        this.eveningData = newValue.eveningData
        this.monthDate = newValue.date
        this.totalData = newValue.totalData
      } else {
        this.morningData = []
        this.afternoonData = []
        this.eveningData = []
        this.monthDate = []
        this.totalData = 0
      }
      this.$nextTick(() => {
        this.initChart()
      })
    }
  },
  mounted() {
    this.totalData = 0
    this.$nextTick(() => {
      this.initChart()
    })
  },
  beforeDestroy() {
    if (!this.chart) {
      return
    }
    this.chart.dispose()
    this.chart = null
  },
  methods: {
    parseData(array) {
      for (let i = 0; i < array.length; i++) {
        if (array[i] === '') {
          array[i] = 0
        } else {
          array[i] = parseFloat(array[i])
        }
      }
    },
    initChart() {
      this.chart = echarts.init(this.$el, 'macarons')
      this.chart.resize()
      this.chart.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: { // 坐标轴指示器，坐标轴触发有效
            type: 'shadow' // 默认为直线，可选为：'line' | 'shadow'
          }
        },
        title: {
          text: '您本月考勤总时长为：' + this.totalData + '小时',
          textAlign: 'left',
          textStyle: {
            // 文字颜色
            color: 'rgba(255,0,0,0.6)',
            // 字体风格,'normal','italic','oblique'
            fontStyle: 'normal',
            // 字体粗细 'normal','bold','bolder','lighter',100 | 200 | 300 | 400...
            fontWeight: 'bold',
            // 字体系列
            fontFamily: 'sans-serif',
            // 字体大小
            fontSize: 26
          }
        },
        grid: {
          top: '20%',
          left: '3%',
          right: '3%',
          bottom: '3%',
          containLabel: true
        },
        xAxis: [{
          type: 'category',
          name: '时间',
          data: this.monthDate,
          axisTick: {
            alignWithLabel: true
          }
        }],
        yAxis: [{
          type: 'value',
          name: '打卡时长',
          axisTick: {
            show: false
          }
        }],
        legend: {
          data: ['上午', '下午', '晚上']
        },
        series: [{
          name: '上午',
          type: 'bar',
          stack: 'vistors',
          barWidth: '60%',
          data: this.morningData,
          animationDuration
        }, {
          name: '下午',
          type: 'bar',
          stack: 'vistors',
          barWidth: '60%',
          data: this.afternoonData,
          animationDuration
        }, {
          name: '晚上',
          type: 'bar',
          stack: 'vistors',
          barWidth: '60%',
          data: this.eveningData,
          animationDuration
        }]
      })
      window.onresize = function() {
        this.chart.resize()
      }
    }
  }
}
</script>
