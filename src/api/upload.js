import request from '@/utils/request'

export function uploadFile(data, onProgress) {
  return request({
    url: '/files/upload',
    method: 'post',
    data: data,
    timeout: 0,
    onUploadProgress: (e) => {
      if (e.lengthComputable) {
        onProgress(e)
      }
    }
  })
}

export function updateFile(data, onProgress) {
  return request({
    url: '/files/update',
    method: 'put',
    data: data,
    onUploadProgress: (e) => {
      console.log('111')
      if (e.lengthComputable) {
        onProgress(e)
      }
    }
  })
}

export function getFiles(token, data) {
  return request({
    url: '/files/query?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data.fileCondition
  })
}

export function getFilesByIds(data) {
  return request({
    url: '/files/query/' + data,
    method: 'get'
  })
}

export function getSelectFiles(token, data) {
  return request({
    url: '/files/query?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data.selectFileCondition
  })
}

export function downloadFileCheck(fileUrl) {
  return request({
    url: '/files/downloadCheck',
    method: 'get',
    params: {
      url: fileUrl
    }
  })
}

export function downloadFile(fileUrl,did,onProgress) {
  return request({
    url: '/files/download',
    method: 'get',
    responseType: 'blob',
    params: {
      url: fileUrl
    },
    timeout: 0,
    params: {
      did: did,
    },
    onDownloadProgress: (e) => {
      if (e.lengthComputable) {
        onProgress(e)
      }
    },
  })
}

export function downloadFileCheckByIDs(ids) {
  return request({
    url: '/files/downloadCheck/' + ids,
    method: 'get'
  })
}

// 批量下载
export function downloadFileByIDs(ids, onProgress) {
  return request({
    url: '/files/download/' + ids,
    method: 'get',
    responseType: 'blob',
    timeout: 0,
    onDownloadProgress: (e) => {
      if (e.lengthComputable) {
        onProgress(e)
      }
    }
  })
}
export function UploadToBackend(did) {
  return request({
    url: '/files/receiveFromFront/'+did ,
    method: 'get',
  })
}

export function deleteFile(deleteIDs) {
  return request({
    url: '/files/delete/' + deleteIDs,
    method: 'delete'
  })
}

export function setUploadTask(data) {
  return request({
    url: '/weekSummary/setTask',
    method: 'post',
    data: data
  })
}

export function updateUploadTask(data) {
  return request({
    url: '/weekSummary/updateTask',
    method: 'put',
    data: data
  })
}

export function getUploadTask(number) {
  return request({
    url: '/weekSummary/getTask/' + number,
    method: 'get'
  })
}

export function getUploadTaskByPage(data) {
  return request({
    url: '/weekSummary/getTask?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'get'
  })
}

export function deleteTasks(deleteIDs) {
  return request({
    url: '/weekSummary/deleteTasks/' + deleteIDs,
    method: 'delete'
  })
}

export function sendWeekSummaryReviewMail(data) {
  return request({
    url: '/weekSummary/sendWeekSummaryReviewMail',
    method: 'post',
    data: data
  })
}

export function sendWeekSummaryReturnMail(data) {
  return request({
    url: '/weekSummary/sendWeekSummaryReturnMail',
    method: 'post',
    data: data
  })
}

export function getStatistics(data) {
  return request({
    url: '/weekSummary/getStatistics',
    method: 'post',
    data: data
  })
}
