<template>
  <div class="main-layout">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="作者管理" name="author">
        <el-checkbox-group v-model="checkedAIDs">
          <el-tabs type="border-card" tab-position="left" style="height: calc(100vh - 250px);">
            <el-tab-pane v-for="cap in authorCaps" :key="cap" :label="cap">
              <el-checkbox
                v-for="author in authorsByCap[cap]"
                :key="author.id"
                :label="author.id"
                style="margin-bottom: 10px;"
              >
                {{ displayName(author) }}
              </el-checkbox>
            </el-tab-pane>
          </el-tabs>
        </el-checkbox-group>
        <div style="text-align: right; margin-top: 20px;">
          <el-button icon="el-icon-delete" type="danger" @click="deleteCheckedAuthors">删 除</el-button>
        </div>
      </el-tab-pane>
      <el-tab-pane label="标签管理" name="tag">
        <el-checkbox-group v-model="checkedTIDs" style="margin-right: 100px">
          <el-checkbox
            v-for="tag in allTags"
            :key="tag.id"
            :label="tag.id"
            style="margin-bottom: 10px;"
          >
            {{ tag.namezh }}
          </el-checkbox>
        </el-checkbox-group>
        <div style="text-align: right; margin-top: 20px;">
          <el-button icon="el-icon-delete" type="danger" @click="deleteCheckedTags">删 除</el-button>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { deleteAuthorsByIds, deleteTagsByIds, getAllTags } from '@/api/document'
export default {
  data() {
    return {
      activeTab: 'author',
      allTags: [],
      allAuthors: [],
      authorsByCap: {},
      authorCaps: [],
      checkedAIDs: [],
      checkedTIDs: []
    }
  },
  mounted() {
    this.getAllTags()
    this.updateAllAuthors()
  },
  methods: {
    getAllTags() {
      getAllTags().then((res) => {
        this.allTags = res.data
      })
    },
    deleteCheckedTags() {
      if (this.checkedTIDs.length > 0) {
        this.$confirm('确定删除该标签?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          deleteTagsByIds(this.checkedTIDs).then((response) => {
            this.getAllTags()
            this.checkedTIDs = []
          }).catch(() => {
            this.getAllTags()
            this.checkedTIDs = []
          })
        }).catch(() => {})
      }
    },
    updateAllAuthors() {
      this.$store.dispatch('document/getAllAuthors').then(() => {
        this.allAuthors = this.$store.getters.allDocAuthors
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
        this.authorsByCap = {}
        this.authorCaps = []
        for (const author of this.allAuthors) {
          const cap = author.lastname[0]
          if (!(cap in this.authorsByCap)) {
            this.authorsByCap[cap] = [author]
            this.authorCaps.push(cap)
          } else {
            this.authorsByCap[cap].push(author)
          }
        }
      }).catch(() => {})
    },
    deleteCheckedAuthors() {
      if (this.checkedAIDs.length > 0) {
        this.$confirm('确定删除作者?', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          deleteAuthorsByIds(this.checkedAIDs).then((response) => {
            this.updateAllAuthors()
            this.checkedAIDs = []
          }).catch(() => {
            this.updateAllAuthors()
            this.checkedAIDs = []
          })
        }).catch(() => {})
      }
    },
    displayName(author) {
      if (author.namezh) {
        return author.namezh
      } else {
        return author.name
      }
    }
  }
}
</script>

<style scoped>
  .main-layout {
    margin-top: 20px;
    margin-left: 20px;
    margin-right: 20px;
  }
  /* .el-tabs {
    height: calc(50vh - 40px);
  }
  .el-tabs--card {
    height: calc(100vh - 110px);
  }
  .el-tab-pane {
    height: calc(100vh - 110px);
    overflow-y: auto;
  } */
</style>
