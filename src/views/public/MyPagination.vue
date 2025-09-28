<template>
    <div class="block">
      <span class="demonstration"></span>
      <el-pagination
        :current-page="currentPage"
        :page-sizes="[5, 10, 20, 30, 50]"
        :page-size="pageSize"
        :background="true"
        layout="total, sizes, prev, pager, next, jumper"
        :total="totalCount"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
</template>

<script>

    export default {
      props: {
        topCurrentPage: {
          default : 1
        },
        topPageSize: {
          default : 10
        },
        topTotalCount: {
          default : 0
        }
      },
      data() {
        return {
          currentPage: this.topCurrentPage,
          pageSize: this.topPageSize,
          totalCount: this.topTotalCount
        }
      },
      watch: {
        topCurrentPage(newValue, oldValue) {
           this.currentPage = newValue
        },
        topPageSize(newValue, oldValue) {
           this.pageSize = newValue
        },
        topTotalCount(newValue, oldValue) {
           this.totalCount = newValue
        }
      },
      methods: {
        handleSizeChange(val) {
          this.pageSize = val
          this.currentPage = 1
          this.$emit('selectByPage')
        },
        handleCurrentChange(val) {
          this.currentPage = val
          this.$emit('selectByPage')
        },
      },
      mounted() {
        if(!this.$route.path==='/document/literature' || !this.$route.path==='/document/presentation') {
          this.handleCurrentChange(this.currentPage)
        }
      }
    };
  </script>

<style>

</style>
