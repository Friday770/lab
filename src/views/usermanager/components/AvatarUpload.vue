<template>
  <div class="avatar">
    <!--    <aside>This is based on-->
    <!--      <a class="link-type" href="//github.com/dai-siki/vue-image-crop-upload"> vue-image-crop-upload</a>.-->
    <!--      Since I was using only the vue@1 version, and it is not compatible with mockjs at the moment, I modified it myself, and if you are going to use it, it is better to use official version.-->
    <!--    </aside>-->

    <pan-thumb :image="imageUrl" />
    <image-cropper
      v-show="imagecropperShow"
      :key="imagecropperKey"
      :width="300"
      :height="300"
      :uid="uid"
      url="/user/avatar"
      lang-type="zh"
      :get-user="getUser"
      @close="close"
      @crop-upload-success="cropSuccess"
    />
    <div>
      <el-button type="warning" icon="el-icon-upload" style="align: center; width: 100%;" @click="imagecropperShow=true">
        头像上传
      </el-button>
    </div>

  </div>
</template>

<script>
import ImageCropper from '@/components/ImageCropper'
import PanThumb from '@/components/PanThumb'

export default {
  name: 'AvatarUpload',
  components: { ImageCropper, PanThumb },
  props: {
    image: {
      type: String,
      require: true,
      default: () => {
        return ''
      }
    },
    uid: {
      type: Number,
      require: true,
      default: () => {
        return -1
      }
    },
    getUser: {
      type: Function,
      default: () => {
        return Function
      }
    }
  },
  data() {
    return {
      imageUrl: '',
      fullscreenLoading: false,
      imagecropperShow: false,
      imagecropperKey: 0
    }
  },
  watch: {
    image(newValue, oldValue) {
      this.getImg()
    }
  },
  mounted() {
    this.getImg()
  },
  methods: {
    getImg() {
      this.imageUrl = this.image
      if (this.imageUrl === undefined || this.imageUrl === '' || this.imageUrl === null) {
        this.imageUrl = 'https://i.postimg.cc/rm1kNmLz/avator.gif'
      }
    },
    cropSuccess(resData) {
      this.imagecropperShow = false
      this.imagecropperKey = this.imagecropperKey + 1
      this.imageUrl = resData
    },
    close() {
      this.imagecropperShow = false
    }
  }
}
</script>

<style scoped>
  .avatar{
    width: 100%;
    height: 100%;
    border-radius: 50%;
    margin: 50px auto;
  }
</style>

