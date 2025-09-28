import request from '@/utils/request'

export function fetchImage(url) {
  return request({
    url: '/image/fetchImage',
    method: 'get',
    responseType: 'blob',
    params: {
      url: url
    },
    timeout: 0
  })
}

export function fetchImagePreview(url, onProgress) {
  return request({
    url: '/image/fetchImage',
    method: 'get',
    responseType: 'blob',
    params: {
      url: url
    },
    timeout: 0,
    onDownloadProgress: (e) => {
      if (e.lengthComputable) {
        onProgress(e)
      }
    }
  })
}
