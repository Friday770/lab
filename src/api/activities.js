import request from '@/utils/request'

export function getActivities(token, data) {
  return request({
    url: '/activity/query',
    method: 'post',
    data: data
  })
}

export function getActivityType() {
  return request({
    url: '/activity/allType',
    method: 'get'
  })
}

export function saveActivities(token, data) {
  return request({
    url: '/activity/add',
    method: 'post',
    data: data
  })
}

export function updateActivities(token, data) {
  return request({
    url: '/activity/update',
    method: 'put',
    data: data
  })
}

export function deleteActivities(id) {
  return request({
    url: '/activity/delete/' + id,
    method: 'delete'
  })
}

