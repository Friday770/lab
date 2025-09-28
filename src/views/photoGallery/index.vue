<template>
  <div>
    <!-- 下载进度条 -->
    <el-dialog
      title="加载/下载进度"
      :visible.sync="downloadProgressDialogVisible"
    >
      <el-alert
        v-if="downloadProgress < 100"
        show-icon
        title="正在加载/下载中，请耐心等待..."
        type="info"
      />
      <el-progress v-if="downloadProgress < 100" :percentage="downloadProgress" color="#409eff" />
      <el-alert
        v-if="downloadProgress === 100"
        show-icon
        title="下载完成，正在处理文件，请勿关闭此窗口..."
        type="success"
      />
      <el-progress v-if="downloadProgress === 100" :percentage="downloadProgress" color="#9ACD32" />
    </el-dialog>
    <!-- 上传进度条 -->
    <el-dialog
      title="上传进度"
      :visible.sync="uploadProgressDialogVisible"
    >
      <el-alert
        v-if="uploadProgress < 100"
        show-icon
        title="正在上传中，请耐心等待..."
        type="info"
      />
      <el-progress v-if="uploadProgress < 100" :percentage="uploadProgress" color="#409eff" />
      <el-alert
        v-if="uploadProgress === 100"
        show-icon
        title="上传完成，正在处理文件，请勿关闭此窗口..."
        type="success"
      />
      <el-progress v-if="uploadProgress === 100" :percentage="uploadProgress" color="#9ACD32" />
    </el-dialog>
    <!-- 创建相册弹窗 -->
    <el-dialog :visible.sync="createAlbumDialogVisible" title="创建相册">
      <el-form label-position="right" label-width="55px">
        <el-form-item label="名称" :rules="[{ required: true }]">
          <el-input v-model="albumInfo.name" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="albumInfo.note" type="textarea" :rows="5" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button type="plain" @click="createAlbumDialogVisible=false">取 消</el-button>
        <el-button type="primary" @click="createNewAlbum">确 定</el-button>
      </span>
    </el-dialog>
    <!-- 修改相册名弹窗 -->
    <el-dialog :visible.sync="editAlbumInfoDialogVisible" title="修改相册信息">
      <el-form label-position="right" label-width="55px">
        <el-form-item label="标题" :rules="[{ required: true}]">
          <el-input v-model="albumInfo.name" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="albumInfo.note" type="textarea" :rows="5" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button type="plain" @click="editAlbumInfoDialogVisible=false">取 消</el-button>
        <el-button type="primary" @click="changeAlbumInfo">确 定</el-button>
      </span>
    </el-dialog>
    <div v-loading.fullscreen.lock="loading">
      <!-- 相册全览页面 -->
      <div v-show="showGallery" class="gallery-layout">
        <div style="line-height: 25px; font-size: large;">
          <span>
            <i class="el-icon-menu" />
          </span>
          所有相册
        </div>
        <el-divider />
        <el-row :gutter="20">
          <el-col v-for="(album, index) in allAlbums" :key="album.id" :span="25">
            <el-card v-if="album.id !== 1 || $store.state.user.roles.includes('admin')" :body-style="{ padding: '0px' }" style="line-height: 0px;">
              <el-button type="text" class="button-view-album" @click="viewAlbum(album)">
                <el-image v-if="album.pidsArray.length > 0" style="width: 230px; height: 230px" :src="allAlbumsCover[index]?allAlbumsCover[index]:''" fit="cover" />
                <el-empty v-else description="此相册为空" :image-size="115" />
              </el-button>
              <div style="padding: 12px; width: 230px; height: 40px">
                <el-popover placement="right" width="230" trigger="click" :title="album.name" :content="album.note">
                  <el-button slot="reference" type="text" class="button-info-album">
                    {{ album.name }}
                  </el-button>
                </el-popover>
                <el-button type="text" class="button-edit-info-album" @click="showChangeAlbumInfoDialog(album)">
                  <i class="el-icon-edit" style="color: rgba(0, 0, 0, 0.6)" />
                </el-button>
                <el-button v-if="album.id !== 1 && album.pidsArray.length === 0" type="text" class="button-del-album" @click="deleteAlbum(album.id)">
                  <i class="el-icon-delete" style="color: rgba(255, 0, 0, 0.8)" />
                </el-button>
                <el-button v-else type="text" class="button-num-photos" @click="viewAlbum(album)">
                  共 {{ album.pidsArray.length }} 张
                </el-button>
              </div>
            </el-card>
          </el-col>
          <el-col :span="7200/screenWidth">
            <el-card :body-style="{ padding: '0px' }" style="line-height: 0px;">
              <el-button v-if="uploading" type="text" class="button-add-album">
                <i class="el-icon-loading add-photo-icon" />
              </el-button>
              <el-button v-else type="text" class="button-add-album" @click="showCreateAlbumDialog">
                <i class="el-icon-plus add-album-icon" />
              </el-button>
            </el-card>
          </el-col>
        </el-row>
      </div>
      <!-- 相册细览页面 -->
      <div v-show="showAlbum" class="album-layout">
        <el-image-viewer v-if="viewerVisible" :url-list="currentAlbumPhotosImgURLsBlob" :initial-index="indexPreview" :on-switch="handlePreviewSwitch" :on-close="handlePreviewClose" />
        <el-page-header style="line-height: 25px;" :content="currentAlbum.name" @back="goBackGallery" />
        <el-divider />
        <el-row :gutter="20">
          <el-col v-for="(photo, index) in currentAlbumPhotos" :key="index" :span="25">
            <el-card :body-style="{ padding: '0px' }" style="line-height: 0;">
              <!--              <el-image style="width: 200px; height: 160px;" :src="currentAlbumPhotosCover[index]" :preview-src-list="currentAlbumPhotosImgURLs" :initial-index="index" fit="cover" @switch.native="handlePreviewSwitch" @click.native="handlePreview(index)" />-->
              <el-image style="width: 200px; height: 160px;" :src="currentAlbumPhotosCover[index]" fit="cover" @click.native="handlePreview(index)" />
              <div style="padding: 12px; height: 40px">
                <el-button type="text" class="button-photo-date">
                  {{ photo.uploadTime.split(' ')[0] }}
                </el-button>
                <el-button v-if="$store.state.user.id===photo.uid || $store.state.user.roles[0].includes('admin')" type="text" class="button-del-photo" @click="deletePhoto(photo.id)">
                  <i class="el-icon-delete" style="color: rgba(255, 0, 0, 0.8)" />
                </el-button>
                <el-button v-else type="text" class="button-uploader">
                  由 <span style="color: gray; font-weight: bold">{{ uidToName[photo.uid] }}</span> 上传
                </el-button>
              </div>
            </el-card>
          </el-col>
          <el-col :span="8280/screenWidth">
            <el-card :body-style="{ padding: '0px' }" style="line-height: 0;">
              <el-button v-if="uploading" type="text" class="button-add-photo">
                <i class="el-icon-loading add-photo-icon" />
              </el-button>
              <el-button v-else type="text" class="button-add-photo" @click="showOpenFileDialog">
                <i class="el-icon-plus add-photo-icon" />
                <!-- eslint-disable-next-line -->
                <input ref="fileInput" type="file" style="display: none" accept=".png,.jpg,.jpeg,.gif,.bmp,.webp" @change="onFilePicked" />
              </el-button>
            </el-card>
          </el-col>
        </el-row>
      </div>
    </div>
  </div>
</template>

<script>
import {
  addPhotoByAlbumID,
  createAlbum,
  deleteAlbumByID,
  deletePhotoByAlbumID,
  getAlbumByID,
  getAllAlbums,
  getPhotosByAlbumID,
  updateAlbum
} from '@/api/photoAlbum'
import ElImageViewer from 'element-ui/packages/image/src/image-viewer'
import { fetchImage, fetchImagePreview } from '@/api/image'

export default {
  components: {
    'el-image-viewer': ElImageViewer
  },
  data() {
    return {
      downloadProgress: 0,
      downloadProgressDialogVisible: false,
      uploadProgress: 0,
      uploadProgressDialogVisible: false,
      viewerVisible: false,
      indexPreview: 0,
      blobTempUrl: '',
      coverImageUrl: [],
      tImageUrl: [],
      uidToName: {},
      screenWidth: 0,
      showGallery: true,
      showAlbum: false,
      editAlbumInfoDialogVisible: false,
      createAlbumDialogVisible: false,
      allAlbums: [],
      allAlbumsCover: [],
      albumInfo: {
        name: '',
        note: ''
      },
      currentAlbum: {
        id: -1,
        name: '',
        note: '',
        fids: '',
        pidsArray: []
      },
      currentAlbumPhotos: [],
      currentAlbumPhotosCover: [],
      currentAlbumPhotosImgURLs: [],
      currentAlbumPhotosImgURLsBlob: [],
      loading: false,
      uploading: false
    }
  },
  watch: {
    // allAlbums: {
    //   handler() {
    //     this.$nextTick(() => {
    //       // this.allAlbumsCover = []
    //       for (let i = 0; i < this.allAlbums.length; i++) {
    //         this.loadImage(this.allAlbums[i].coverURL).then(() => {
    //           this.$set(this.allAlbumsCover, i, this.blobTempUrl)
    //         })
    //       }
    //     })
    //   },
    //   deep: true
    // },
    // currentAlbumPhotos: {
    //   handler() {
    //     this.$nextTick(() => {
    //       // this.currentAlbumPhotosCover = []
    //       for (let i = 0; i < this.currentAlbumPhotos.length; i++) {
    //         this.loadImage(this.currentAlbumPhotos[i].timgURL).then(() => {
    //           this.$set(this.currentAlbumPhotosCover, i, this.blobTempUrl)
    //         })
    //       }
    //     })
    //   },
    //   deep: true
    // }
  },
  mounted() {
    this.loading = true
    window.addEventListener('resize', this.handleResize)
    this.handleResize()
    getAllAlbums().then(response => {
      this.allAlbums = response.data
      for (let i = 0; i < this.allAlbums.length; i++) {
        this.loadImage(this.allAlbums[i].coverURL).then(() => {
          this.$set(this.allAlbumsCover, i, this.blobTempUrl)
        })
      }
      console.log('this.allAlbumsCover', this.allAlbumsCover)
    }).catch(() => {})
    if (!this.$store.getters.alluserflag) {
      this.$store.dispatch('users/getAllUsersNoPages').then(() => {
        for (const user of this.$store.state.users.selectUsersInfo) {
          this.uidToName[user.id] = user.name
        }
        this.loading = false
      }).catch(() => {})
    } else {
      for (const user of this.$store.state.users.selectUsersInfo) {
        this.uidToName[user.id] = user.name
      }
      this.loading = false
    }
    this.$forceUpdate()
  },
  methods: {
    handleResize() {
      this.screenWidth = window.innerWidth
    },
    handlePreview(index) {
      this.viewerVisible = true
      this.indexPreview = index
      console.log('this.viewerVisible[index]', this.viewerVisible)
      console.log('图片预览：', this.viewerVisible, index)
      if (!this.currentAlbumPhotosImgURLs[index].includes('blob')) {
        // this.loading = true
        this.loadImagePreview(this.currentAlbumPhotosImgURLs[index]).then(() => {
          this.currentAlbumPhotosImgURLs[index] = this.blobTempUrl
          this.$set(this.currentAlbumPhotosImgURLsBlob, index, this.blobTempUrl)
          // this.loading = false
        })
      }
    },
    handlePreviewClose() {
      this.viewerVisible = false
    },
    handlePreviewSwitch(index) {
      console.log('图片切换到索引：', index)
      if (!this.currentAlbumPhotosImgURLs[index].includes('blob')) {
        // this.loading = true
        this.loadImagePreview(this.currentAlbumPhotosImgURLs[index]).then(() => {
          this.currentAlbumPhotosImgURLs[index] = this.blobTempUrl
          this.$set(this.currentAlbumPhotosImgURLsBlob, index, this.blobTempUrl)
          // this.loading = false
        })
      }
    },
    showCreateAlbumDialog() {
      this.albumInfo.name = ''
      this.albumInfo.note = ''
      this.createAlbumDialogVisible = true
    },
    createNewAlbum() {
      if (this.albumInfo.name !== '') {
        this.createAlbumDialogVisible = false
        this.uploading = true
        const albumToCreate = {}
        albumToCreate.name = this.albumInfo.name
        albumToCreate.note = this.albumInfo.note
        createAlbum(albumToCreate).then(response => {
          this.allAlbums.push(response.data)
          this.uploading = false
        }).catch(() => {})
      } else {
        this.$message({ message: '缺少相册名称', type: 'warning' })
      }
    },
    async loadImage(url) {
      if (!url) {
        console.error('Attempted to load image from undefined URL.')
        return
      }
      try {
        await fetchImage(url).then((res) => {
          this.blobTempUrl = URL.createObjectURL(res.data)
        })
      } catch (error) {
        console.error('There has been a problem with your fetch operation:', error)
      }
    },
    async loadImagePreview(url) {
      if (!url) {
        console.error('Attempted to load image from undefined URL.')
        return
      }
      try {
        this.downloadProgressDialogVisible = true
        await fetchImagePreview(url, (e) => {
          this.downloadProgress = Math.round(e.loaded / e.total * 100)
        }).then((res) => {
          this.blobTempUrl = URL.createObjectURL(res.data)
          setTimeout(() => {
            this.downloadProgressDialogVisible = false
            this.downloadProgress = 0
          }, 1000)
        })
      } catch (error) {
        console.error('There has been a problem with your fetch operation:', error)
      }
    },
    showChangeAlbumInfoDialog(album) {
      this.currentAlbum = album
      this.albumInfo.name = album.name
      this.albumInfo.note = album.note
      this.editAlbumInfoDialogVisible = true
    },
    changeAlbumInfo() {
      if (this.albumInfo.name !== '') {
        const albumToModify = {}
        albumToModify.id = this.currentAlbum.id
        albumToModify.name = this.albumInfo.name
        albumToModify.note = this.albumInfo.note
        updateAlbum(albumToModify).then(response => {
          getAlbumByID(this.currentAlbum.id).then(response => {
            this.currentAlbum.name = response.data.name
            this.currentAlbum.note = response.data.note
            this.editAlbumInfoDialogVisible = false
          }).catch(() => {})
        }).catch(() => {})
      } else {
        this.$message({ message: '缺少相册名称', type: 'warning' })
      }
    },
    deleteAlbum(aid) {
      deleteAlbumByID([aid]).then(response => {
        if (response.code === 20031) {
          this.allAlbums.map((album, i) => {
            if (album.id === aid) {
              this.allAlbums.splice(i, 1)
            }
          })
        }
      }).catch(() => {})
    },
    viewAlbum(album) {
      console.log(this.uidToName)
      this.loading = true
      this.currentAlbum = album
      getPhotosByAlbumID(album.id).then(response => {
        this.currentAlbumPhotos = response.data
        for (let i = 0; i < this.currentAlbumPhotos.length; i++) {
          this.loadImage(this.currentAlbumPhotos[i].timgURL).then(() => {
            this.$set(this.currentAlbumPhotosCover, i, this.blobTempUrl)
          })
        }
        this.currentAlbumPhotosImgURLs = []
        for (const photo of this.currentAlbumPhotos) {
          this.currentAlbumPhotosImgURLs.push(photo.imgURL)
          this.currentAlbumPhotosImgURLsBlob.push('')
        }
        this.loading = false
        this.showGallery = false
        this.showAlbum = true
        console.log('this.currentAlbumPhotosCover', this.currentAlbumPhotosCover)
        this.$nextTick(() => {
          this.$forceUpdate()
        }, 1000)
      }).catch(() => {})
    },
    goBackGallery() {
      this.showAlbum = false
      this.showGallery = true
    },
    showOpenFileDialog() {
      this.$refs.fileInput.click()
    },
    onFilePicked(event) {
      this.uploading = true
      const image = event.target.files[0]
      const fileData = new FormData()
      fileData.append('uploadFile', image)
      fileData.append('fileName', image.name)
      fileData.append('type', '相册照片')
      fileData.append('uid', this.$store.state.user.id)
      fileData.append('uidzh', this.$store.state.user.name)
      fileData.append('uploadTime', this.getMyTime(new Date()))
      fileData.append('fileSize', image.size)
      this.uploadProgressDialogVisible = true
      addPhotoByAlbumID(this.currentAlbum.id, fileData, (e) => {
        this.uploadProgress = Math.round(e.loaded / e.total * 100)
      }).then(response => {
        setTimeout(() => {
          this.uploadProgressDialogVisible = false
          this.uploadProgress = 0
        }, 1000)
        const album = { id: this.currentAlbum.id }
        this.viewAlbum(album)
        // this.currentAlbumPhotos.push(response.data)
        // this.currentAlbumPhotosImgURLs.push(response.data.imgURL)
        // getAlbumByID(this.currentAlbum.id).then(response => {
        //   this.currentAlbum.pidsArray = response.data.pidsArray
        //   this.currentAlbum.coverURL = response.data.coverURL
        //   this.uploading = false
        // }).catch(() => {})
      }).catch(() => {}).finally(() => {
        this.uploading = false
      })
    },
    deletePhoto(pid) {
      deletePhotoByAlbumID(this.currentAlbum.id, [pid]).then(response => {
        if (response.code === 20031) {
          const album = { id: this.currentAlbum.id }
          this.viewAlbum(album)
          // this.currentAlbumPhotos.map((photo, i) => {
          //   if (photo.id === pid) {
          //     this.currentAlbumPhotos.splice(i, 1)
          //     this.currentAlbumPhotosImgURLs.splice(i, 1)
          //   }
          // })
          // getAlbumByID(this.currentAlbum.id).then(response => {
          //   this.currentAlbum.pidsArray = response.data.pidsArray
          //   this.currentAlbum.coverURL = response.data.coverURL
          // }).catch(() => {})
        }
      }).catch(() => {})
    },
    getMyTime(timestamp) {
      const date = new Date(timestamp)
      const Y = date.getFullYear() + '-'
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ' '
      const h = (date.getHours() < 10 ? '0' + date.getHours() : date.getHours()) + ':'
      const m = (date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()) + ':'
      const s = date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds()
      return Y + M + D + h + m + s
    }
  }
}
</script>

<style scoped>
  .gallery-layout {
    margin-top: 20px;
    margin-left: 40px;
    margin-right: 40px;
  }
  .el-col {
    margin-bottom: 30px;
  }
  .button-view-album {
    width: 230px;
    height: 230px;
    padding: 0;
    margin: 0;
    border: 0;
  }
  .button-info-album {
    padding: 0;
    margin: 0;
    font-size: medium;
    color: rgba(0, 0, 0, 0.8);
    max-width: 105px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .button-edit-info-album {
    padding-left: 5px;
    padding-top: 0;
    padding-bottom: 0;
    margin: 0;
  }
  .button-del-album {
    padding: 0;
    float: right;
  }
  .button-num-photos {
    padding-top: 2px;
    float: right;
    font-size: small;
    color: rgba(0, 0, 0, 0.521);
  }
  .button-add-album {
    padding: 0;
    width: 230px;
    height: 270px;
  }
  .add-album-icon {
    font-size: 35px;
    color: #8c939d;
    line-height: 270px;
    text-align: center;
  }
  .album-layout {
    margin-top: 20px;
    margin-left: 40px;
    margin-right: 40px;
  }
  .button-add-photo {
    padding: 0;
    width: 200px;
    height: 200px;
  }
  .add-photo-icon {
    font-size: 35px;
    color: #8c939d;
    line-height: 200px;
    text-align: center;
  }
  .button-photo-date {
    padding: 0;
    color: gray;
  }
  .button-uploader {
    padding: 0;
    float: right;
    font-size: small;
    color: rgba(0, 0, 0, 0.5);
  }
  .button-del-photo {
    padding: 0;
    float: right;
    color: red;
  }
  ::v-deep .el-upload--picture-card {
    width: 300px;
    height: 200px;
    line-height: 200px;
  }
  ::v-deep .el-upload-list--picture-card .el-upload-list__item {
    width: 300px;
    height: 200px;
    line-height: 200px;
  }
</style>
