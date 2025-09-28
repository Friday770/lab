<template>
  <div>
    <!-- 添加文献弹窗 -->
    <edit-literature
      ref="addLiterDialog"
      dialog-title="添加文献"
      :handle-literature-added="handleLiteratureAdded"
    />
    <!-- 检索界面 -->
    <div v-show="showSearchCondition" class="condition-layout">
      <el-card class="condition-container">
        <div slot="header">
          <span style="font-size: 20px; font-weight: bold;">文献检索</span>
          <el-button style="float: right; padding: 3px 0" type="text" @click="handleAdd">添加文献</el-button>
        </div>
        <el-form>
          <el-form-item label="标题">
            <el-input v-model="condition.title" clearable style="width: 580px" />
          </el-form-item>
          <el-form-item label="作者">
            <el-select v-model="selectedAIds" multiple filterable style="width: 500px">
              <el-option
                v-for="item in allAuthors"
                :key="item.id"
                :label="item.namezh || item.name"
                :value="item.id"
              />
            </el-select>
            <el-select v-model="condition.alogic" style="width: 80px">
              <el-option key="1" label="OR" value="1" />
              <el-option key="2" label="AND" value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="标签">
            <el-select v-model="selectedTIds" multiple filterable style="width: 500px">
              <el-option
                v-for="item in allTags"
                :key="item.id"
                :label="item.namezh"
                :value="item.id"
              >
                <span style="float: left">{{ item.namezh }}</span>
                <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
              </el-option>
            </el-select>
            <el-select v-model="condition.tlogic" style="width: 80px">
              <el-option key="1" label="OR" value="1" />
              <el-option key="2" label="AND" value="2" />
            </el-select>
          </el-form-item>
        </el-form>
        <el-form :inline="true">
          <el-form-item label="年份">
            <el-date-picker
              v-model="condition.year"
              type="year"
              placeholder="开始"
              style="width: 180px"
            />
            至
            <el-date-picker
              v-model="condition.year2"
              type="year"
              placeholder="结束"
              style="width: 180px"
            />
          </el-form-item>
          <el-form-item>
            <el-button plain type="primary" icon="el-icon-close" @click="clearCondition">清除</el-button>
          </el-form-item>
          <el-form-item>
            <el-button v-loading.fullscreen.lock="fullscreenLoading" type="primary" icon="el-icon-search" @click="searchByCondition">检索</el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
    <!-- 检索结果 -->
    <literature-table
      ref="literatureTable"
      table-title="检索结果"
      go-back-title="返回检索"
      :show-table="showSearchResult"
      :literatures="literaturesFiltered"
      :enable-go-back="true"
      class="result-layout"
      @selectByPage="searchByCondition"
      @goBack="goBackSearch"
    />
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import editLiterature from './components/editLiterature'
import literatureTable from './components/literatureTable'
export default {
  components: {
    editLiterature,
    literatureTable
  },
  data() {
    return {
      fullscreenLoading: false,
      showSearchCondition: true,
      showSearchResult: false,
      literaturesFiltered: [],
      selectedAIds: [],
      selectedTIds: [],
      condition: {
        type: '文献资料',
        year: '',
        year2: '',
        title: '',
        aids: [],
        alogic: '1',
        tids: [],
        tlogic: '1'
      }
    }
  },
  computed: {
    ...mapGetters({
      allAuthors: 'allDocAuthors',
      allTags: 'allDocTags'
    })
  },
  mounted() {
    this.updateAllTags()
    this.updateAllAuthors()
  },
  methods: {
    goBackSearch() {
      this.showSearchResult = false
      this.showSearchCondition = true
    },
    updateAllTags() {
      this.$store.dispatch('document/getAllTags')
    },
    updateAllAuthors() {
      this.$store.dispatch('document/getAllAuthors').then(() => {
        for (const author of this.allAuthors) {
          const nameparts = author.name.split(' ')
          author.lastname = nameparts.pop()
          author.restofname = nameparts.join(' ')
        }
        this.allAuthors.sort((a, b) => {
          const nameA = a.lastname.toUpperCase()
          const nameB = b.lastname.toUpperCase()
          if (nameA < nameB) {
            return -1
          }
          if (nameA > nameB) {
            return 1
          }
          return 0
        })
      }).catch(() => {})
    },
    clearCondition() {
      this.condition.year = ''
      this.condition.year2 = ''
      this.condition.title = ''
      this.selectedAIds = []
      this.condition.aids = []
      this.condition.alogic = '1'
      this.selectedTIds = []
      this.condition.tids = []
      this.condition.tlogic = '1'
    },
    searchByCondition() {
      this.condition.aids = this.selectedAIds
      this.condition.tids = this.selectedTIds
      const conditionData = {
        condition: this.condition,
        currentPage: this.$refs.literatureTable.$refs.childPagination.currentPage,
        pageSize: this.$refs.literatureTable.$refs.childPagination.pageSize
      }
      this.fullscreenLoading = true
      setTimeout(() => {
        this.$store.dispatch('document/getDocumentByPageCondition', conditionData).then((response) => {
          this.fullscreenLoading = false
          this.literaturesFiltered = response.rows
          this.$refs.literatureTable.$refs.childPagination.totalCount = response.totalCount
          this.showSearchCondition = false
          this.showSearchResult = true
        }).catch(() => {
        })
      }, 500)
    },
    handleAdd() {
      this.$refs.addLiterDialog.dialogVisible = true
    },
    handleLiteratureAdded() {
      this.updateAllAuthors()
      this.updateAllTags()
      this.$refs.literatureTable.updateAllAuthors()
      this.$refs.literatureTable.updateAllTags()
    }
  }
}
</script>

<style scoped>
  .condition-layout {
    background: url(~@/assets/other_images/literature_background.png);
    background-size: cover;
    height: 100%;
    width: 100%;
    position: absolute;
  }
  .condition-container {
    width: 720px;
    padding: 20px 20px 10px 20px;
    margin-top: 8%;
    margin-left: auto;
    margin-right: auto;
    border-radius: 30px;
  }
  .result-layout {
    margin-top: 20px;
    margin-left: 20px;
    margin-right: 20px;
  }
</style>
