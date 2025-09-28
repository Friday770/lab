import request from '@/utils/request'

export function getTrainsNoPages(data) {
  return request({
    url: '/train/getTrainByCondition',
    method: 'post',
    data: data,
    timeout: 0
  })
}

export function getTrains(data) {
  return request({
    url: '/train/getTrainByConditionAndPage?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data
  })
}

export function getSelfPublished(data) {
  return request({
    url: '/train/getSelfPublished',
    method: 'post',
    data: data
  })
}

export function getAllVersions(data) {
  return request({
    url: '/train/getAllVersions',
    method: 'post',
    data: data
  })
}

export function updateTrain(data) {
  return request({
    url: '/train/updateTrain',
    method: 'put',
    data: data,
    timeout: 0
  })
}

export function getTrainTypes() {
  return request({
    url: '/train/getTrainTypes',
    method: 'get'
  })
}

export function setTrain(data) {
  return request({
    url: '/train/setTrain',
    method: 'post',
    data: data
  })
}

export function deleteTrain(id) {
  return request({
    url: '/train/delete/' + id,
    method: 'delete'
  })
}

export function getUnhandledTasks(data) {
  return request({
    url: '/train/getUnhandledTasks?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data
  })
}

export function getHandledTasks(data) {
  return request({
    url: '/train/getHandledTasks?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data
  })
}
export function getTeamTrains(data) {
  return request({
    url: '/train/getTeamTrains?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data
  })
}

export function getTags() {
  return request({
    url: '/train/getTags',
    method: 'get'
  })
}

export function getAllRoleTypes() {
  return request({
    url: '/train/getAllRoleTypes',
    method: 'get'
  })
}

export function sendTrainSubmitMail(data) {
  return request({
    url: '/train/sendTrainSubmitMail',
    method: 'post',
    data: data
  })
}

export function sendTrainReviewMail(data) {
  return request({
    url: '/train/sendTrainReviewMail',
    method: 'post',
    data: data
  })
}

export function getSemesterTrains() {
  return request({
    url: '/train/getSemesterDetail',
    method: 'get'
  })
}

export function getSelfTrains() {
  return request({
    url: '/train/getLoginTrains',
    method: 'get'
  })
}

export function saveTrainVersion(data) {
  return request({
    url: '/train/saveTrainVersion',
    method: 'post',
    data: data,
    timeout: 0
  })
}

export function deleteTrainVersion(data) {
  return request({
    url: '/train/deleteTrainVersion?' + 'id=' + data.id + '&fileExit=' + data.fileExit,
    method: 'delete',
    data: data
  })
}

export function saveTrainProcess(data) {
  return request({
    url: '/train/saveTrainProcess',
    method: 'post',
    data: data
  })
}

export function deleteTrainProcess(id) {
  return request({
    url: '/train/deleteTrainProcess?' + 'id=' + id,
    method: 'delete'
  })
}

export function getTrainProcess(data) {
  return request({
    url: '/train/getTrainProcess',
    method: 'post',
    data: data
  })
}

export function updateTrainProcess(data) {
  return request({
    url: '/train/updateTrainProcess',
    method: 'put',
    data: data
  })
}
