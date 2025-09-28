<template>
  <div class="user-column" style="cursor: pointer" @click="sendMessage(user)">
    <div class="image-div">
      <el-image :src="userBlobUrl" />
    </div>
    <div class="description-div">
      <div>
        <span class="text-span"> {{ user.name }} </span>
      </div>
      <div v-if="!user.roleszh.includes('教师')">
        <span class="text-span" style="color: red;font-family:DFKai-SB"> {{ user.admissionYear }}级</span>
        <br>
        <span class="text-span" style="color: red;font-family:DFKai-SB"> {{ user.roleszh.join(',') }}</span>
      </div>
      <div v-if="user.roleszh.includes('教师')">
        <span class="text-span" style="color: red;font-family:DFKai-SB">{{ user.rank }}</span>
      </div>
    </div>
  </div>

</template>

<script>
import { fetchImage } from '@/api/image'

export default {
  name: 'UserColumn',
  props: {
    user: {
      type: Object,
      default: (value) => {
        return Object
      }
    },
    fatherFunction: {
      type: Function,
      default: (value) => {
        return Function
      }
    }
  },
  data() {
    return {
      userBlobUrl: ''
    }
  },
  mounted() {
    console.log('this.user.avatar', this.user.avatar)
    this.loadImage(this.user.avatar)
  },
  methods: {
    sendMessage(user) {
      this.$emit('func', user)
      this.fatherFunction()
    },
    async loadImage(url) {
      if (url.includes('null')) {
        this.userBlobUrl = ''
        return
      }
      try {
        await fetchImage(url).then((res) => {
          this.userBlobUrl = URL.createObjectURL(res.data)
        })
      } catch (error) {
        console.error('There has been a problem with your fetch operation:', error)
      }
    }
  }
}
</script>

<style scoped>

.user-column{
  width: 175px;
  height: 200px;
}
.image-div{
  text-align: center;
}
.description-div{
  margin-top: 20px;
  text-align: center;
}
.text-span{
  font-size: 20px;
  font-family:serif;
}
</style>
