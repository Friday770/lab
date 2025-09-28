<template>
  <div style="position:relative;">
    <mallki class-name="mallki-text" text="考勤排行结果统计" />
    <div style="padding-bottom:20px" />
    <div v-for="(item, index) in attendanceData" :key="index" class="progress-item" style="margin-top: 1.8%">
      <span style="color: gray"> {{ item.name }}</span>
      <el-progress :percentage="(item.totalData / attendanceData[0].totalData * 100)" status="success" />
      <!--      <el-progress v-if="item.totalData >= 210" :percentage="(item.totalData / attendanceData[0].totalData * 100)" status="success" />-->
      <!--      <el-progress v-if="item.totalData >= 190 && item.totalData < 210" :percentage="(item.totalData / attendanceData[0].totalData * 100)" status="warning" />-->
      <!--      <el-progress v-if="item.totalData < 190" :percentage="(item.totalData / attendanceData[0].totalData * 100)" status="exception" />-->
    </div>
    <div style="padding-bottom:20px" />
  </div>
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
      type: Array,
      default: function() {
        return []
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
