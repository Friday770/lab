<template>
  <div>
    <el-row v-for="(folder, index) in folders" :key="index" :style="{ 'padding': '5px 10px', 'background-color': folder.id === emphasizedFolderID ? 'rgba(0, 0, 0, 0.08)' : '' }">
      <el-button class="select-folder-btn" icon="el-icon-folder" type="text" @click="selectFolder(folder, extraData)">
        {{ folder.name }}
      </el-button>
      <el-button v-show="enableUpdate" class="edit-folder-btn" icon="el-icon-edit" type="text" @click="updateFolder(folder)" />
      <el-tooltip v-show="enableShare" content="分享">
        <el-button
          v-clipboard:copy="baseAPI + '/#/document/favoriteLiterature?index=' + folder.id"
          v-clipboard:success="folderShared"
          class="delete-folder-btn"
          icon="el-icon-share"
          type="text"
        />
      </el-tooltip>
      <el-button v-show="enableDelete" class="delete-folder-btn" icon="el-icon-delete" type="text" @click="deleteFolder(folder)" />
    </el-row>
    <el-row v-if="enableCreate" style="padding: 5px 10px;">
      <el-button class="add-folder-btn" icon="el-icon-plus" type="text" @click="createFolder">
        新建收藏夹
      </el-button>
    </el-row>
  </div>
</template>

<script>
import { createFavoriteLiterature, updateFavoriteLiterature, deleteFavoriteLiteratureByID } from '@/api/document'

export default {
  props: {
    folders: {
      type: Array,
      required: true
    },
    enableShare: {
      type: Boolean,
      default: true
    },
    enableUpdate: {
      type: Boolean,
      default: true
    },
    enableDelete: {
      type: Boolean,
      default: true
    },
    enableCreate: {
      type: Boolean,
      default: true
    },
    selectFolder: {
      type: Function,
      default: (folder, extraData) => {}
    },
    handleFolderUpdated: {
      type: Function,
      default: (folder) => {}
    },
    handleFolderDeleted: {
      type: Function,
      default: (folder) => {}
    },
    extraData: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      emphasizedFolderID: -1,
      baseAPI: ''
    }
  },
  watch: {
    folders(newValue) {
      this.folders = newValue
    }
  },
  mounted() {
    this.baseAPI = window.location.host
  },
  methods: {
    createFolder() {
      this.$prompt('请输入收藏夹名称：', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /^.+$/,
        inputErrorMessage: '请输入内容'
      }).then(({ value }) => {
        const folderToCreate = {
          name: value,
          uid: this.$store.state.user.id
        }
        createFavoriteLiterature(folderToCreate).then(response => {
          this.folders.push(response.data)
          this.selectFolder(response.data, this.extraData)
        }).catch(() => {})
      }).catch(() => {})
    },
    updateFolder(folder) {
      this.$prompt('请输入收藏夹名称：', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputValue: folder.name,
        inputPattern: /^.+$/,
        inputErrorMessage: '请输入内容'
      }).then(({ value }) => {
        const folderToUpdate = {
          id: folder.id,
          name: value
        }
        updateFavoriteLiterature(folderToUpdate).then(response => {
          this.folders.map((eachFolder, i) => {
            if (eachFolder.id === response.data.id) {
              this.folders.splice(i, 1, response.data)
            }
          })
          this.handleFolderUpdated(response.data)
        }).catch(() => {})
      }).catch(() => {})
    },
    folderShared(folder) {
      this.$message({ message: '复制成功', type: 'success' })
    },
    deleteFolder(folder) {
      this.$confirm('是否删除收藏夹“' + folder.name + '”?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteFavoriteLiteratureByID(folder.id).then(() => {
          this.folders.map((eachFolder, i) => {
            if (eachFolder.id === folder.id) {
              this.folders.splice(i, 1)
            }
          })
          this.handleFolderDeleted(folder)
        }).catch(() => {})
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
  .add-folder-btn {
    padding: 0px 5px 0px 5px;
    font-size: small;
  }
  .select-folder-btn {
    line-height: 25px;
    padding: 0px 5px 0px 5px;
    font-size: small;
    color: rgba(0, 0, 0, 0.8);
  }
  .select-folder-btn:hover {
    color: rgba(0, 0, 0, 0.6);
  }
  .select-folder-btn:active {
    color: rgba(0, 0, 0, 1.0);
  }
  .edit-folder-btn {
    line-height: 25px;
    padding: 0 5px 0 5px;
    font-size: small;
    color: rgba(0, 0, 0, 0.2);
    margin-left: 0;
  }
  .edit-folder-btn:hover {
    color: rgba(0, 0, 0, 0.8);
  }
  .edit-folder-btn:active {
    color: rgba(0, 0, 0, 0.6);
  }
  .delete-folder-btn {
    line-height: 25px;
    padding: 0 0 0 5px;
    margin-left: 0;
    font-size: small;
    color: rgba(0, 0, 0, 0.2);
    float: right;
  }
  .delete-folder-btn:hover {
    color: rgba(0, 0, 0, 0.8);
  }
  .delete-folder-btn:active {
    color: rgba(0, 0, 0, 0.6);
  }
</style>
