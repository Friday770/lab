<template>
  <div class="dashboard-container">
    <component :is="currentRole" />
  </div>
</template>

<script>
import { mapGetters } from 'vuex'

import NormalIndex from './normal/normalIndex'
import GuestIndex from './guest/guestIndex'
export default {
  name: 'Index',
  components: { NormalIndex, GuestIndex },
  data() {
    return {
      currentRole: 'NormalIndex'
    }
  },
  computed: {
    ...mapGetters([
      'roles'
    ])
  },
  created() {
    if (this.roles.includes('guest')) {
      this.currentRole = 'GuestIndex'
    } else {
      this.currentRole = 'NormalIndex'
    }
  }
}
</script>

