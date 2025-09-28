<template>
  <el-card class="box-card-component" style="margin-left:8px;">
    <div style="position:relative;">
      <mallki class-name="mallki-text" text="当日考勤进度" />
      <div style="padding-top:35px;" class="progress-item">
        <span style="color: gray"> 上午考勤进度： {{ attendanceData.morning }} 小时</span>
        <el-progress v-if="(attendanceData.morning / 3 * 100) === 100" :percentage="parseInt((attendanceData.morning / 3 * 100).toFixed(0))" status="success" />
        <el-progress v-if="(attendanceData.morning / 3 * 100) < 100 && attendanceData.morning / 3 * 100 >= 50" :percentage="parseInt((attendanceData.morning / 3 * 100).toFixed(0))" status="warning" />
        <el-progress v-if="(attendanceData.morning / 3 * 100) < 50" :percentage="parseInt((attendanceData.morning / 3 * 100).toFixed(0))" status="exception" />
      </div>
      <div class="progress-item">
        <span style="color: gray">下午考勤进度： {{ attendanceData.afternoon }} 小时</span>
        <el-progress v-if="(attendanceData.afternoon / 3 * 100) === 100" :percentage="parseInt((attendanceData.afternoon / 3 * 100).toFixed(0))" status="success" />
        <el-progress v-if="(attendanceData.afternoon / 3 * 100) < 100 && attendanceData.afternoon / 3 * 100 >= 50" :percentage="parseInt((attendanceData.afternoon / 3 * 100).toFixed(0))" status="warning" />
        <el-progress v-if="(attendanceData.afternoon / 3 * 100) < 40" :percentage="parseInt((attendanceData.afternoon / 3 * 100).toFixed(0))" status="exception" />
      </div>
      <div class="progress-item">
        <span style="color: gray">晚上考勤进度： {{ attendanceData.evening }} 小时</span>
        <el-progress :percentage="parseInt((attendanceData.evening / 5.5 * 100).toFixed(0))" />
      </div>
      <div class="progress-item">
        <span style="color: red">当日考勤总进度： {{ attendanceData.total }} 小时</span>
        <el-progress :percentage="parseInt((attendanceData.total / 11.5 * 100).toFixed(0))" />
      </div>
    </div>
  </el-card>
</template>

<script>
import { mapGetters } from 'vuex'
import Mallki from '@/components/TextHoverEffect/Mallki'

export default {
  components: { Mallki },
  filters: {
    statusFilter(status) {
      const statusMap = {
        success: 'success',
        pending: 'danger'
      }
      return statusMap[status]
    }
  },
  props: {
    attendanceData: {
      type: Object,
      default: function() {
        return {}
      },
      morning: '0',
      afternoon: '0',
      evening: '0',
      total: '0'
    },
    fatherFunction: {
      type: Function,
      default: (value) => {
        return {
          morning: 0,
          afternoon: 0,
          evening: 0,
          total: 0
        }
      },
      fatherFunction: {
        type: Function,
        default: (value) => {
          return Function
        }
      }
    }
  },
  data() {
    return {
      statisticsData: {
        article_count: 1024,
        pageviews_count: 1024
      }
    }
  },
  computed: {
    ...mapGetters([
      'name',
      'avatar',
      'roles'
    ])
  }
}

</script>

<style lang="scss" >
.box-card-component{
  .el-card__header {
    padding: 0px!important;
  }
}
</style>
<style lang="scss" scoped>
.box-card-component {
  .box-card-header {
    position: relative;
    height: 220px;
    img {
      width: 100%;
      height: 100%;
      transition: all 0.2s linear;
      &:hover {
        transform: scale(1.1, 1.1);
        filter: contrast(130%);
      }
    }
  }
  .mallki-text {
    position: absolute;
    top: 0px;
    right: 0px;
    font-size: 20px;
    font-weight: bold;
  }
  .panThumb {
    z-index: 100;
    height: 70px!important;
    width: 70px!important;
    position: absolute!important;
    top: -45px;
    left: 0px;
    border: 5px solid #ffffff;
    background-color: #fff;
    margin: auto;
    box-shadow: none!important;
    ::v-deep .pan-info {
      box-shadow: none!important;
    }
  }
  .progress-item {
    margin-bottom: 47px;
    font-size: 14px;
  }
  @media only screen and (max-width: 1510px){
    .mallki-text{
      display: none;
    }
  }
}
</style>
