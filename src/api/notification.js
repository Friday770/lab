import request from '@/utils/request'

export function saveNotification(data) {
  return request({
    url: '/notification/save',
    method: 'post',
    data: data
  })
}

export function getSelfAdd(data) {
  return request({
    url: '/notification/getSelfAdd?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data.condition
  })
}

export function getSelfAddTitle(data) {
  return request({
    url: '/notification/getSelfAddTitle?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data.condition
  })
}

export function getPublished(data) {
  return request({
    url: '/notification/getPublished?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data.condition
  })
}

export function getPublishedTitle(data) {
  return request({
    url: '/notification/getPublishedTitle?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data.condition
  })
}

export function getNotificationById(id) {
  return request({
    url: '/notification/getById/' + id,
    method: 'get'
  })
}

export function updateClicks(id) {
  return request({
    url: '/notification/clicks/' + id,
    method: 'put'
  })
}

export function updateNotification(data) {
  return request({
    url: '/notification/update',
    method: 'put',
    data: data
  })
}

export function deleteByIds(data) {
  return request({
    url: '/notification/deleteByIds/' + data,
    method: 'delete'
  })
}

