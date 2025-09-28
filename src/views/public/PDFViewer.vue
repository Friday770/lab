<template>
  <div class="pdf-container">
    <iframe :src="path" width="100%" height="100%" />
  </div>
</template>

<script>
export default {
  data() {
    return {
      viewer: 'pdfjs/web/viewer.html'
    }
  },
  name: 'PDFViewer',
  props: {
    url: String('')
  },
  computed: {
    path: function() {
      return this.viewer + '?file=' + this.url
    }
  }
}
</script>

<style>
  .pdf-container {
    height: calc(100vh - 84px - 40px);
  }
</style>
