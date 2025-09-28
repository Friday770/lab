import request from '@/utils/request'

export function getSeminar(data) {
  return request({
    url: '/seminar/query',
    method: 'post',
    data: data.seminarCondition
  })
}

export function getSeminarGroup(data) {
  return request({
    url: '/seminarGroup/query',
    method: 'post',
    data: data
  })
}

export function saveSeminar(data) {
  return request({
    url: '/seminar/save',
    method: 'post',
    data: data
  })
}

export function updateSeminarWithFile(data, onProgress) {
  return request({
    url: '/seminar/updateWithFile',
    method: 'put',
    data: data,
    timeout: 0,
    onUploadProgress: (e) => {
      if (e.lengthComputable) {
        onProgress(e)
      }
    }
  })
}

export function updateSeminar(data) {
  return request({
    url: '/seminar/update',
    method: 'put',
    data: data
  })
}

export function updateSeminarAttendance(data) {
  return request({
    url: '/seminar/updateAttendance',
    method: 'put',
    data: data
  })
}

export function updateSeminarDate(data) {
  return request({
    url: '/seminar/updateDate',
    method: 'put',
    data: data
  })
}

export function deleteSeminar(deleteIDs) {
  return request({
    url: '/seminar/delete/' + deleteIDs,
    method: 'delete'
  })
}

export function deleteAttachment(deleteAtchID) {
  return request({
    url: '/seminar/deleteAttachment/' + deleteAtchID,
    method: 'delete'
  })
}

export function sendSeminarMail(data) {
  return request({
    url: '/seminar/sendSeminarMail',
    method: 'post',
    data: data
  })
}
