import request from '@/utils/request'

export function saveStudyManual(name, typeName, studyManual) {
  return request({
    url: '/studyManual/saveStudyManual?name=' + name + '&typeName=' + typeName,
    method: 'post',
    data: studyManual
  })
}

export function getStudyManual(studyManual) {
  return request({
    url: '/studyManual/getStudyManual',
    method: 'post',
    data: studyManual
  })
}

export function updateStudyManual(id, name, data) {
  return request({
    url: '/studyManual/updateStudyManual/' + id + '?name=' + name,
    method: 'put',
    data: data
  })
}

export function getAttachment(ids) {
  return request({
    url: '/files/query/' + ids,
    method: 'get'
  })
}

export function uploadAttachment(id, data) {
  return request({
    url: '/studyManual/addAttachment/' + id,
    method: 'put',
    data: data
  })
}

export function deleteStudyManual(id) {
  return request({
    url: '/studyManual/deleteStudyManualById/' + id,
    method: 'delete'
  })
}

export function deleteAttachments(id, aids) {
  return request({
    url: '/studyManual/deleteAttachments/' + id + '/' + aids,
    method: 'delete'
  })
}

