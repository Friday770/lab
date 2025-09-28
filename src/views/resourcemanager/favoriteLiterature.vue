<template>
  <div>
    <div v-show="folderOwner === true" class="main-padding">
      <el-button
        v-show="appMainWidth <= 1100"
        class="el-icon-s-unfold"
        type="text"
        style="font-size: x-large; color: rgba(0, 0, 0, 0.8)"
        @click="folderListDrawer = true"
      />
      <span style="font-size: x-large; font-weight: bolder; margin-bottom: 15px">
        我的文献收藏夹
      </span>
    </div>
    <el-divider v-if="folderOwner === true" class="main-divider" />
    <el-drawer
      v-show="folderOwner"
      size="300px"
      :visible.sync="folderListDrawer"
      direction="ltr"
      style="position: absolute"
      :modal="false"
      :with-header="false"
    >
      <div class="main-padding">
        <el-button
          class="el-icon-s-fold"
          type="text"
          style="font-size: x-large; color: rgba(0, 0, 0, 0.8)"
          @click="folderListDrawer = false"
        />
        <span style="font-size: x-large; font-weight: bolder; margin-bottom: 15px">
          我的文献收藏夹
        </span>
      </div>
      <el-divider class="main-divider" />
      <div class="main-padding">
        <favorite-literature-list
          ref="favoriteLiteratureList2"
          :folders="userFolders"
          :enable-update="folderOwner"
          :enable-delete="folderOwner"
          :enable-create="folderOwner"
          :select-folder="openFolder"
          :handle-folder-updated="handleFolderUpdated"
          :handle-folder-deleted="handleFolderDeleted"
        />
      </div>
    </el-drawer>
    <el-container :style="{ height: appMainHeight - 238 + 'px' }">
      <el-aside
        v-show="folderOwner === true && appMainWidth > 1100"
        width="300px"
        style="padding: 20px"
      >
        <favorite-literature-list
          ref="favoriteLiteratureList"
          :folders="userFolders"
          :enable-update="folderOwner"
          :enable-delete="folderOwner"
          :enable-create="folderOwner"
          :select-folder="openFolder"
          :handle-folder-updated="handleFolderUpdated"
          :handle-folder-deleted="handleFolderDeleted"
        />
      </el-aside>
      <el-main style="border-left: 1px solid rgba(128, 128, 128, 0.5)">
        <el-empty v-show="openedFolderInvalid" />
        <literature-table
          v-if="folderOwner === true"
          ref="literatureTable"
          :enable-remove="true"
          :enable-delete="false"
          :table-title="openedFolder.name"
          :opened-folder="openedFolder"
          :show-table="!openedFolderInvalid"
          :literatures="literaturesInOpenedFolder"
          @selectByPage="showDocumentsByPage"
        />
        <literature-table
          v-else
          ref="literatureTable"
          :enable-remove="false"
          :enable-delete="false"
          :opened-folder="openedFolder"
          :table-title="'来自' + folderOwnerName + '的收藏夹分享：' + openedFolder.name"
          go-back-title="返回个人收藏夹"
          :enable-go-back="true"
          :show-table="!openedFolderInvalid"
          :literatures="literaturesInOpenedFolder"
          @selectByPage="showDocumentsByPage"
          @goBack="goBack"
        />
      </el-main>
    </el-container>
  </div>
</template>

<script>
import { getFavoriteLiteraturesByUID, getFavoriteLiteratureByID } from "@/api/document";
import favoriteLiteratureList from "./components/favoriteLiteratureList";
import literatureTable from "./components/literatureTable";
import { getUserById } from "@/api/user";
import { mapGetters } from "vuex";

export default {
  components: {
    favoriteLiteratureList,
    literatureTable,
  },
  data() {
    return {
      folderListDrawer: true,
      folderOwner: false,
      folderOwnerName: "",
      uidToUser: {},
      userFolders: [],
      literaturesInOpenedFolder: [],
      openedFolder: {},
      openedFolderInvalid: true,
    };
  },
  computed: {
    ...mapGetters(["appMainWidth", "appMainHeight"]),
  },
  mounted() {
    if (this.$route.query.index !== undefined) {
      getFavoriteLiteratureByID(this.$route.query.index)
        .then((res) => {
          const folder = {
            id: this.$route.query.index,
          };
          this.openFolder(folder);
          this.getFolderOwner(res.data.uid);
          this.userFolders.push(res.data);
          // if (res.data.uid === this.$store.getters.id) {
          //   getFavoriteLiteraturesByUID(this.$store.state.user.id).then(response => {
          //     this.$router.push({
          //       path: '/document/favoriteLiterature'
          //     })
          //     this.userFolders = response.data
          //     this.folderOwner = true
          //   })
          // } else {
          //   this.getFolderOwner(res.data.uid)
          //   this.userFolders.push(res.data)
          // }
        })
        .catch(() => {
          this.$router.push({
            path: "/document/favoriteLiterature",
          });
        });
    } else {
      this.folderOwner = true;
      getFavoriteLiteraturesByUID(this.$store.state.user.id)
        .then((response) => {
          this.userFolders = response.data;
          if (response.data.length > 0) {
            this.openFolder(response.data[0]);
          }
          // if (response.data.length > 0) {
          //   this.$router.push({
          //     path: '/document/favoriteLiterature?index=' + response.data[0].id
          //   })
          // }
        })
        .catch(() => {});
    }
    this.folderListDrawer = false;
  },
  methods: {
    goBack() {
      this.$router.push({
        path: "/document/favoriteLiterature",
      });
    },
    handleFolderDeleted(folder) {
      if (folder.id === this.openedFolder.id) {
        this.openedFolderInvalid = true;
        this.openedFolder = {};
      }
    },
    handleFolderUpdated(folder) {
      if (this.openedFolder.id === folder.id) {
        this.openedFolder = folder;
      }
    },
    openFolder(folder) {
      // if (folder.id !== this.openedFolder.id) {
      //   this.$router.push({
      //     path: '/document/favoriteLiterature?index=' + folder.id
      //   })
      // }
      getFavoriteLiteratureByID(folder.id)
        .then((response) => {
          this.openedFolder = response.data;
          this.openedFolderInvalid = false;
          this.showDocumentsByPage();
          this.$refs.favoriteLiteratureList.emphasizedFolderID = this.openedFolder.id;
          this.$refs.favoriteLiteratureList2.emphasizedFolderID = this.openedFolder.id;
        })
        .catch(() => {});
    },
    showDocumentsByPage() {
      const data = {
        currentPage: this.$refs.literatureTable.$refs.childPagination.currentPage,
        pageSize: this.$refs.literatureTable.$refs.childPagination.pageSize,
        favoriteLiterature: this.openedFolder,
      };
      this.$store
        .dispatch("document/getDocumentByPageFavoriteLiterature", data)
        .then((response) => {
          this.literaturesInOpenedFolder = response.rows;
          this.$refs.literatureTable.$refs.childPagination.totalCount =
            response.totalCount;
        })
        .catch(() => {});
    },
    getFolderOwner(id) {
      getUserById(id).then((res) => {
        this.folderOwnerName = res.data.name;
      });
    },
  },
};
</script>

<style scoped>
.main-divider.el-divider--horizontal {
  margin-top: 20px;
  margin-bottom: 0px;
}

.main-padding {
  padding: 22px 22px 0;
  .el-button {
    padding-top: 0;
    padding-bottom: 0;
  }
}
</style>
